'use strict';

const zlib = require('zlib');
const PdfCore = require('./remediation_pdf_core.cjs');

// ── Pure-Node zero-dependency OOXML (.xlsx/.xlsm) → semantic multi-table HTML extractor ──────
// Avoids Markdown-lossy flattening for merged cells, multi-sheet headings, captions, currency/%
// formatting, and complex header id+headers associations. Bounds-checked against zip bombs & XXE.
function extractXlsxWorkbookToSemanticHtml(input, opts) {
  const o = opts || {};
  const maxArchiveBytes = Number.isFinite(o.maxArchiveBytes) ? o.maxArchiveBytes : 50 * 1024 * 1024;
  const maxEntries = Number.isFinite(o.maxEntries) ? o.maxEntries : 512;
  const maxEntryBytes = Number.isFinite(o.maxEntryBytes) ? o.maxEntryBytes : 25 * 1024 * 1024;
  const maxTotalExpandedBytes = Number.isFinite(o.maxTotalExpandedBytes) ? o.maxTotalExpandedBytes : 64 * 1024 * 1024;
  const maxRowsPerSheet = Number.isFinite(o.maxRowsPerSheet) ? o.maxRowsPerSheet : 500;
  const maxColsPerSheet = Number.isFinite(o.maxColsPerSheet) ? o.maxColsPerSheet : 100;

  let buf;
  if (Buffer.isBuffer(input)) buf = input;
  else if (input instanceof Uint8Array) buf = Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  else if (typeof input === 'string') buf = Buffer.from(input, 'base64');
  else throw new Error('xlsx_invalid_input');
  if (buf.length < 22 || buf.length > maxArchiveBytes) throw new Error('xlsx_archive_size_out_of_bounds');

  // Locate ZIP End of Central Directory record (0x06054b50)
  const minEocd = Math.max(0, buf.length - 65557);
  let eocdOff = -1;
  for (let i = buf.length - 22; i >= minEocd; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      const commentLen = buf.readUInt16LE(i + 20);
      if (i + 22 + commentLen === buf.length) { eocdOff = i; break; }
    }
  }
  if (eocdOff < 0) throw new Error('xlsx_not_a_zip_archive');
  const totalEntries = buf.readUInt16LE(eocdOff + 10);
  const cdSize = buf.readUInt32LE(eocdOff + 12);
  const cdOffset = buf.readUInt32LE(eocdOff + 16);
  if (totalEntries === 0 || totalEntries > maxEntries || cdOffset + cdSize > buf.length) {
    throw new Error('xlsx_zip_directory_bounds_exceeded');
  }

  const entries = new Map();
  let ptr = cdOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (ptr + 46 > buf.length || buf.readUInt32LE(ptr) !== 0x02014b50) {
      throw new Error('xlsx_corrupt_central_directory');
    }
    const method = buf.readUInt16LE(ptr + 10);
    const compSize = buf.readUInt32LE(ptr + 20);
    const uncompSize = buf.readUInt32LE(ptr + 24);
    const nameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const localOff = buf.readUInt32LE(ptr + 42);
    if (ptr + 46 + nameLen > buf.length) throw new Error('xlsx_corrupt_entry_name');
    const rawName = buf.slice(ptr + 46, ptr + 46 + nameLen).toString('utf8').replace(/\\/g, '/');
    ptr += 46 + nameLen + extraLen + commentLen;
    if (!rawName || rawName.startsWith('/') || rawName.includes('..') || rawName.includes('\0')) continue;
    entries.set(rawName, { name: rawName, method, compSize, uncompSize, localOff });
  }

  let totalExpanded = 0;
  const readEntryUtf8 = (name) => {
    const e = entries.get(name);
    if (!e) return null;
    if (e.uncompSize > maxEntryBytes) throw new Error('xlsx_entry_too_large');
    if (e.localOff + 30 > buf.length || buf.readUInt32LE(e.localOff) !== 0x04034b50) {
      throw new Error('xlsx_corrupt_local_header');
    }
    const lfNameLen = buf.readUInt16LE(e.localOff + 26);
    const lfExtraLen = buf.readUInt16LE(e.localOff + 28);
    const dataStart = e.localOff + 30 + lfNameLen + lfExtraLen;
    const dataEnd = dataStart + e.compSize;
    if (dataEnd > buf.length) throw new Error('xlsx_truncated_entry_data');
    const slice = buf.slice(dataStart, dataEnd);
    let out;
    if (e.method === 0) {
      out = slice;
    } else if (e.method === 8) {
      out = zlib.inflateRawSync(slice, { maxOutputLength: maxEntryBytes });
    } else {
      throw new Error('xlsx_unsupported_compression_method');
    }
    totalExpanded += out.length;
    if (totalExpanded > maxTotalExpandedBytes) throw new Error('xlsx_total_expanded_size_exceeded');
    const text = out.toString('utf8');
    if (/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(text)) throw new Error('xlsx_forbidden_xml_dtd_or_entity');
    return text;
  };

  const xmlDecode = (s) => String(s || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => {
      const cp = parseInt(h, 16);
      if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return '';
      return cp >= 0x20 || cp === 0x09 || cp === 0x0a || cp === 0x0d ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#(\d+);/g, (_, d) => {
      const cp = parseInt(d, 10);
      if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return '';
      return cp >= 0x20 || cp === 0x09 || cp === 0x0a || cp === 0x0d ? String.fromCodePoint(cp) : '';
    })
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');

  const escHtml = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const parseAttrs = (attrText) => {
    const attrs = {};
    const s = String(attrText || '');
    let i = 0;
    while (i < s.length) {
      while (i < s.length && /\s/.test(s[i])) i++;
      const kStart = i;
      while (i < s.length && s[i] !== '=' && !/\s/.test(s[i])) i++;
      const key = s.slice(kStart, i);
      if (!key) break;
      while (i < s.length && /\s/.test(s[i])) i++;
      if (s[i] !== '=') continue;
      i++;
      while (i < s.length && /\s/.test(s[i])) i++;
      const quote = s[i];
      if (quote !== '"' && quote !== "'") continue;
      i++;
      const vStart = i;
      while (i < s.length && s[i] !== quote) i++;
      attrs[key] = xmlDecode(s.slice(vStart, i));
      i++;
    }
    return attrs;
  };

  const parseCellRef = (ref) => {
    const m = /^([A-Za-z]+)(\d+)$/.exec(String(ref || '').trim());
    if (!m) return null;
    let col = 0;
    const letters = m[1].toUpperCase();
    for (let i = 0; i < letters.length; i++) col = col * 26 + (letters.charCodeAt(i) - 64);
    return { r: parseInt(m[2], 10) - 1, c: col - 1 };
  };

  const extractConcatT = (inner) => {
    let out = '';
    const re = /<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g;
    let m;
    while ((m = re.exec(inner)) !== null) out += xmlDecode(m[1]);
    return out;
  };

  const workbookXml = readEntryUtf8('xl/workbook.xml');
  if (!workbookXml) throw new Error('xlsx_missing_workbook_xml');
  const wbPrMatch = /<(?:\w+:)?workbookPr\s([^>]*?)\/?>/.exec(workbookXml);
  const wbPrAttrs = wbPrMatch ? parseAttrs(wbPrMatch[1]) : {};
  const isDate1904 = wbPrAttrs.date1904 === '1' || String(wbPrAttrs.date1904 || '').toLowerCase() === 'true';

  // Parse relationships (xl/_rels/workbook.xml.rels)
  const relsMap = new Map();
  const relsXml = readEntryUtf8('xl/_rels/workbook.xml.rels');
  if (relsXml) {
    const relRe = /<(?:\w+:)?Relationship\s([^>]*?)\/?>/g;
    let rm;
    while ((rm = relRe.exec(relsXml)) !== null) {
      const a = parseAttrs(rm[1]);
      if (a.Id && a.Target) {
        let target = a.Target.replace(/\\/g, '/').replace(/^\/+/, '');
        if (!target.startsWith('xl/')) target = 'xl/' + target;
        if (!target.includes('..')) relsMap.set(a.Id, target);
      }
    }
  }

  // Parse sharedStrings.xml
  const sharedStrings = [];
  const ssXml = readEntryUtf8('xl/sharedStrings.xml');
  if (ssXml) {
    const siRe = /<(?:\w+:)?si(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?si>/g;
    let sm;
    while ((sm = siRe.exec(ssXml)) !== null) sharedStrings.push(extractConcatT(sm[1]));
  }

  // Parse styles.xml for currency & percentage formatting
  const customNumFmts = new Map();
  const xfNumFmtIds = [];
  const stylesXml = readEntryUtf8('xl/styles.xml');
  if (stylesXml) {
    const nfRe = /<(?:\w+:)?numFmt\s([^>]*?)\/?>/g;
    let nfm;
    while ((nfm = nfRe.exec(stylesXml)) !== null) {
      const a = parseAttrs(nfm[1]);
      if (a.numFmtId !== undefined && a.formatCode !== undefined) {
        customNumFmts.set(parseInt(a.numFmtId, 10), a.formatCode);
      }
    }
    const cellXfsMatch = /<(?:\w+:)?cellXfs(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?cellXfs>/.exec(stylesXml);
    if (cellXfsMatch) {
      const xfRe = /<(?:\w+:)?xf\s([^>]*?)(?:\/>|>[\s\S]*?<\/(?:\w+:)?xf>)/g;
      let xfm;
      while ((xfm = xfRe.exec(cellXfsMatch[1])) !== null) {
        const a = parseAttrs(xfm[1]);
        xfNumFmtIds.push(parseInt(a.numFmtId || '0', 10));
      }
    }
  }

  const BUILTIN_PCT = new Set([9, 10]);
  const BUILTIN_CURRENCY = new Set([5, 6, 7, 8, 37, 38, 39, 40, 41, 42, 43, 44]);
  const BUILTIN_DATE = new Set([14, 15, 16, 17]);
  const BUILTIN_TIME = new Set([18, 19, 20, 21, 45, 46, 47]);
  const BUILTIN_DATETIME = new Set([22]);
  const detectNumFormat = (styleIdx) => {
    if (!Number.isInteger(styleIdx) || styleIdx < 0 || styleIdx >= xfNumFmtIds.length) return null;
    const nfId = xfNumFmtIds[styleIdx];
    const rawCode = customNumFmts.get(nfId) || '';
    const code = rawCode.replace(/"[^"]*"/g, '').replace(/\\./g, '').replace(/\[[^\]]*\]/g, '');
    const posSection = code.split(';')[0] || '';
    if (BUILTIN_DATETIME.has(nfId)) return { kind: 'datetime' };
    if (BUILTIN_DATE.has(nfId)) return { kind: 'date' };
    if (BUILTIN_TIME.has(nfId)) return { kind: 'time', includeSeconds: nfId === 19 || nfId === 21 || nfId === 45 || nfId === 47 };
    const decMatch = /\.([0#]+)/.exec(posSection);
    const decimals = decMatch ? Math.min(6, decMatch[1].length) : null;
    if (BUILTIN_PCT.has(nfId) || posSection.includes('%')) {
      return { kind: 'percent', decimals: decimals !== null ? decimals : (nfId === 9 ? 0 : 2) };
    }
    let currencySym = null;
    if (rawCode.includes('€')) currencySym = '€';
    else if (rawCode.includes('£')) currencySym = '£';
    else if (rawCode.includes('¥')) currencySym = '¥';
    else if (rawCode.includes('$') || BUILTIN_CURRENCY.has(nfId)) currencySym = '$';
    if (currencySym) {
      return { kind: 'currency', symbol: currencySym, decimals: decimals !== null ? decimals : (nfId === 5 || nfId === 6 || nfId === 37 || nfId === 38 ? 0 : 2) };
    }
    // Custom Excel date/time format codes (e.g., yyyy-mm-dd, m/d/yy, mm/dd/yyyy hh:mm)
    if (posSection && !/[#0?]/.test(posSection)) {
      const hasDateTok = /(?:yy|dd|mm[/-]|[/-]mm|\bd{1,4}\b)/i.test(posSection);
      const hasTimeTok = /(?:h{1,2}:m{1,2}|m{1,2}:s{1,2}|am\/pm)/i.test(posSection);
      if (hasDateTok && hasTimeTok) return { kind: 'datetime', includeSeconds: /:s/i.test(posSection) };
      if (hasDateTok) return { kind: 'date' };
      if (hasTimeTok) return { kind: 'time', includeSeconds: /:s/i.test(posSection) };
    }
    if (decimals !== null && /[0#],[0#]/.test(posSection)) {
      return { kind: 'number', decimals };
    }
    return null;
  };

  const formatExcelSerialDateTime = (serial, kind, includeSeconds = false) => {
    if (!Number.isFinite(serial) || serial < 0 || serial > 2958466) return String(serial);
    const pad2 = (x) => String(x).padStart(2, '0');
    if (kind === 'time') {
      const frac = serial - Math.floor(serial);
      const totalSec = Math.round(frac * 86400) % 86400;
      const hh = Math.floor(totalSec / 3600);
      const mm = Math.floor((totalSec % 3600) / 60);
      const ss = totalSec % 60;
      return includeSeconds ? `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}` : `${pad2(hh)}:${pad2(mm)}`;
    }
    // Excel 1900 date system includes fictitious 1900-02-29 (serial 60), so serial >= 60 anchors on 1899-12-30 UTC.
    const wholeDays = Math.floor(serial);
    const fracDay = serial - wholeDays;
    const baseMs = isDate1904
      ? Date.UTC(1904, 0, 1)
      : (wholeDays >= 60 ? Date.UTC(1899, 11, 30) : Date.UTC(1899, 11, 31));
    const totalMs = baseMs + wholeDays * 86400000 + Math.round(fracDay * 86400) * 1000;
    const dt = new Date(totalMs);
    if (Number.isNaN(dt.getTime())) return String(serial);
    const datePart = `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
    if (kind === 'date') return datePart;
    const hh = pad2(dt.getUTCHours());
    const mm = pad2(dt.getUTCMinutes());
    const ss = pad2(dt.getUTCSeconds());
    return includeSeconds ? `${datePart} ${hh}:${mm}:${ss}` : `${datePart} ${hh}:${mm}`;
  };

  const formatNumberWithStyle = (rawVal, styleIdx) => {
    const n = Number(rawVal);
    if (!Number.isFinite(n)) return { text: String(rawVal), isTemporal: false };
    const fmt = detectNumFormat(styleIdx);
    if (!fmt) return { text: String(rawVal), isTemporal: false };
    if (fmt.kind === 'date' || fmt.kind === 'time' || fmt.kind === 'datetime') {
      return { text: formatExcelSerialDateTime(n, fmt.kind, Boolean(fmt.includeSeconds)), isTemporal: true };
    }
    if (fmt.kind === 'percent') {
      return { text: `${(n * 100).toFixed(fmt.decimals)}%`, isTemporal: false };
    }
    const absFormatted = Math.abs(n).toLocaleString('en-US', {
      minimumFractionDigits: fmt.decimals,
      maximumFractionDigits: fmt.decimals,
    });
    if (fmt.kind === 'currency') {
      return { text: n < 0 ? `-${fmt.symbol}${absFormatted}` : `${fmt.symbol}${absFormatted}`, isTemporal: false };
    }
    return { text: n < 0 ? `-${absFormatted}` : absFormatted, isTemporal: false };
  };

  // Parse sheets list
  const sheetSpecs = [];
  const sheetRe = /<(?:\w+:)?sheet\s([^>]*?)\/?>/g;
  let shm;
  while ((shm = sheetRe.exec(workbookXml)) !== null) {
    const a = parseAttrs(shm[1]);
    if (!a.name) continue;
    const rid = a['r:id'] || a.id || '';
    const target = relsMap.get(rid) || `xl/worksheets/sheet${sheetSpecs.length + 1}.xml`;
    if (entries.has(target)) sheetSpecs.push({ name: a.name, target });
  }
  if (!sheetSpecs.length) throw new Error('xlsx_no_worksheets_found');

  const baseTitle = String(o.fileName || 'Workbook').replace(/\.(xlsx|xlsm)$/i, '');
  const sectionHtmlParts = [];
  const plainTextParts = [`# ${baseTitle}`];
  let totalRows = 0;
  let totalMergedCells = 0;
  let totalTruncatedRows = 0;
  let tableCount = 0;

  for (let sIdx = 0; sIdx < sheetSpecs.length; sIdx++) {
    const spec = sheetSpecs[sIdx];
    const sheetXml = readEntryUtf8(spec.target);
    if (!sheetXml) continue;

    // Merged cell ranges
    const merges = [];
    const mergeRe = /<(?:\w+:)?mergeCell\s([^>]*?)\/?>/g;
    let mm;
    while ((mm = mergeRe.exec(sheetXml)) !== null) {
      const a = parseAttrs(mm[1]);
      if (!a.ref || !a.ref.includes(':')) continue;
      const [startRef, endRef] = a.ref.split(':');
      const p1 = parseCellRef(startRef);
      const p2 = parseCellRef(endRef);
      if (!p1 || !p2) continue;
      const r1 = Math.min(p1.r, p2.r);
      const c1 = Math.min(p1.c, p2.c);
      const r2 = Math.max(p1.r, p2.r);
      const c2 = Math.max(p1.c, p2.c);
      if (r1 >= maxRowsPerSheet || c1 >= maxColsPerSheet) continue;
      merges.push({ r1, c1, r2: Math.min(r2, maxRowsPerSheet - 1), c2: Math.min(c2, maxColsPerSheet - 1) });
    }
    totalMergedCells += merges.length;
    const mergeAnchor = new Map();
    const covered = new Set();
    for (const m of merges) {
      mergeAnchor.set(`${m.r1}:${m.c1}`, { rowspan: m.r2 - m.r1 + 1, colspan: m.c2 - m.c1 + 1 });
      for (let rr = m.r1; rr <= m.r2; rr++) {
        for (let cc = m.c1; cc <= m.c2; cc++) {
          if (rr !== m.r1 || cc !== m.c1) covered.add(`${rr}:${cc}`);
        }
      }
    }

    // Sheet rows & cells
    const grid = new Map();
    let maxR = -1;
    let maxC = -1;
    let rawRowCount = 0;
    const rowRe = /<(?:\w+:)?row\s([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g;
    let rm;
    while ((rm = rowRe.exec(sheetXml)) !== null) {
      rawRowCount++;
      const rAttrs = parseAttrs(rm[1]);
      const rNum = rAttrs.r ? parseInt(rAttrs.r, 10) - 1 : rawRowCount - 1;
      if (rNum < 0 || rNum >= maxRowsPerSheet) {
        if (rNum >= maxRowsPerSheet) totalTruncatedRows++;
        continue;
      }
      const rowBody = rm[2] || '';
      const cellRe = /<(?:\w+:)?c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g;
      let cm;
      while ((cm = cellRe.exec(rowBody)) !== null) {
        const cAttrs = parseAttrs(cm[1]);
        const pos = parseCellRef(cAttrs.r);
        if (!pos || pos.c >= maxColsPerSheet) continue;
        const cellBody = cm[2] || '';
        const type = cAttrs.t || '';
        const styleIdx = cAttrs.s !== undefined ? parseInt(cAttrs.s, 10) : -1;
        let value = '';
        let isNumeric = false;
        if (type === 's') {
          const vm = /<(?:\w+:)?v[^>]*>([\s\S]*?)<\/(?:\w+:)?v>/.exec(cellBody);
          const idx = vm ? parseInt(vm[1].trim(), 10) : -1;
          value = idx >= 0 && idx < sharedStrings.length ? sharedStrings[idx] : '';
        } else if (type === 'inlineStr') {
          value = extractConcatT(cellBody);
        } else if (type === 'b') {
          const vm = /<(?:\w+:)?v[^>]*>([\s\S]*?)<\/(?:\w+:)?v>/.exec(cellBody);
          value = vm && vm[1].trim() === '1' ? 'TRUE' : 'FALSE';
        } else if (type === 'str' || type === 'e') {
          const vm = /<(?:\w+:)?v[^>]*>([\s\S]*?)<\/(?:\w+:)?v>/.exec(cellBody);
          value = vm ? xmlDecode(vm[1]) : '';
        } else {
          const vm = /<(?:\w+:)?v[^>]*>([\s\S]*?)<\/(?:\w+:)?v>/.exec(cellBody);
          if (vm) {
            const rawV = vm[1].trim();
            if (rawV && !Number.isNaN(Number(rawV))) {
              const formatted = formatNumberWithStyle(rawV, styleIdx);
              value = formatted.text;
              isNumeric = !formatted.isTemporal;
            } else {
              value = xmlDecode(rawV);
            }
          }
        }
        if (!grid.has(pos.r)) grid.set(pos.r, new Map());
        grid.get(pos.r).set(pos.c, { text: String(value || '').trim(), isNumeric });
        if (pos.r > maxR) maxR = pos.r;
        if (pos.c > maxC) maxC = pos.c;
      }
    }
    if (maxR < 0 || maxC < 0) continue;

    const rowCount = maxR + 1;
    const colCount = maxC + 1;
    totalRows += rowCount;
    tableCount++;

    // Determine header rows: if row 0 contains a horizontal or vertical merge in the top block,
    // include spanned header rows in <thead> so grouped columns preserve semantic hierarchy.
    let theadRowCount = 1;
    for (const m of merges) {
      if (m.r1 === 0 && m.r2 > 0 && m.r2 < Math.min(3, rowCount)) {
        theadRowCount = Math.max(theadRowCount, m.r2 + 1);
      } else if (m.r1 === 0 && m.c2 > m.c1 && rowCount >= 2) {
        theadRowCount = Math.max(theadRowCount, Math.min(2, rowCount));
      }
    }
    if (theadRowCount >= rowCount) theadRowCount = 1;

    const hasMerges = merges.length > 0;
    const headingId = `xlsx-sheet-${sIdx + 1}-heading`;
    const mergeNote = hasMerges ? `, ${merges.length} merged region${merges.length === 1 ? '' : 's'}` : '';
    const theadRowsHtml = [];
    const tbodyRowsHtml = [];
    const plainRows = [`## ${spec.name}`];

    for (let rr = 0; rr < rowCount; rr++) {
      const rowMap = grid.get(rr) || new Map();
      const isHeadRow = rr < theadRowCount;
      const cellHtmls = [];
      const plainCells = [];
      for (let cc = 0; cc < colCount; cc++) {
        if (covered.has(`${rr}:${cc}`)) continue;
        const cell = rowMap.get(cc) || { text: '', isNumeric: false };
        const span = mergeAnchor.get(`${rr}:${cc}`);
        const attrs = [];
        if (span && span.colspan > 1) attrs.push(`colspan="${span.colspan}"`);
        if (span && span.rowspan > 1) attrs.push(`rowspan="${span.rowspan}"`);
        if (isHeadRow) {
          const scopeVal = span && span.colspan > 1 ? 'colgroup' : 'col';
          attrs.push(`scope="${scopeVal}"`);
          cellHtmls.push(`<th ${attrs.join(' ')}>${escHtml(cell.text)}</th>`);
        } else if (cc === 0 && colCount >= 2 && cell.text && !cell.isNumeric) {
          const scopeVal = span && span.rowspan > 1 ? 'rowgroup' : 'row';
          attrs.push(`scope="${scopeVal}"`);
          cellHtmls.push(`<th ${attrs.join(' ')}>${escHtml(cell.text)}</th>`);
        } else {
          cellHtmls.push(`<td${attrs.length ? ' ' + attrs.join(' ') : ''}>${escHtml(cell.text)}</td>`);
        }
        const spanNote = span && (span.colspan > 1 || span.rowspan > 1)
          ? ` [${span.colspan > 1 ? `colspan=${span.colspan}` : ''}${span.colspan > 1 && span.rowspan > 1 ? ' ' : ''}${span.rowspan > 1 ? `rowspan=${span.rowspan}` : ''}]`
          : '';
        plainCells.push(`${cell.text}${spanNote}`);
      }
      if (cellHtmls.length) {
        const trHtml = `<tr>${cellHtmls.join('')}</tr>`;
        if (isHeadRow) theadRowsHtml.push(trHtml);
        else tbodyRowsHtml.push(trHtml);
        plainRows.push(plainCells.join(' | '));
      }
    }

    let tableHtml = `<table class="xlsx-table">\n<caption>${escHtml(spec.name)} (${rowCount} rows &times; ${colCount} columns${mergeNote})</caption>\n<thead>\n${theadRowsHtml.join('\n')}\n</thead>\n${tbodyRowsHtml.length ? `<tbody>\n${tbodyRowsHtml.join('\n')}\n</tbody>\n` : ''}</table>`;
    if (hasMerges && typeof PdfCore.enrichComplexTableHeadersInHtml === 'function') {
      tableHtml = PdfCore.enrichComplexTableHeadersInHtml(tableHtml);
    }
    sectionHtmlParts.push(`<section class="xlsx-sheet" aria-labelledby="${headingId}">\n<h2 id="${headingId}">${escHtml(spec.name)}</h2>\n${tableHtml}\n</section>`);
    plainTextParts.push(plainRows.join('\n'));
  }

  if (!sectionHtmlParts.length) {
    return {
      ok: true,
      hasData: false,
      method: 'ooxml-semantic-html',
      html: '',
      plainText: '',
      sheetCount: 0,
      tableCount: 0,
      rowCount: 0,
      mergedCellCount: 0,
      truncatedRows: totalTruncatedRows,
    };
  }

  const html = `<main>\n<h1>${escHtml(baseTitle)}</h1>\n${sectionHtmlParts.join('\n\n')}\n</main>`;
  const plainText = plainTextParts.join('\n\n')
    + (totalTruncatedRows ? `\n\n*Note: ${totalTruncatedRows} row(s) beyond ${maxRowsPerSheet} per sheet were omitted.*` : '');
  return {
    ok: true,
    hasData: true,
    method: 'ooxml-semantic-html',
    html,
    plainText,
    sheetCount: sectionHtmlParts.length,
    tableCount,
    rowCount: totalRows,
    mergedCellCount: totalMergedCells,
    truncatedRows: totalTruncatedRows,
  };
}

module.exports = {
  extractXlsxWorkbookToSemanticHtml,
};
