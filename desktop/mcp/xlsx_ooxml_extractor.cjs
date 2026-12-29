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
  const maxRowsPerSheet = Number.isSafeInteger(o.maxRowsPerSheet) && o.maxRowsPerSheet > 0 ? o.maxRowsPerSheet : 500;
  const maxColsPerSheet = Number.isSafeInteger(o.maxColsPerSheet) && o.maxColsPerSheet > 0 ? o.maxColsPerSheet : 100;
  const includeHiddenSheets = o.includeHiddenSheets === true;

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
    const attrs = Object.create(null);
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

  const encodeCellRef = (r, c) => {
    let n = c + 1;
    let letters = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      letters = String.fromCharCode(65 + rem) + letters;
      n = Math.floor((n - 1) / 26);
    }
    return `${letters}${r + 1}`;
  };

  const parseSheetRels = (sheetTarget) => {
    const map = new Map();
    const slash = sheetTarget.lastIndexOf('/');
    const dir = slash >= 0 ? sheetTarget.slice(0, slash) : '';
    const file = slash >= 0 ? sheetTarget.slice(slash + 1) : sheetTarget;
    const relsPath = dir ? `${dir}/_rels/${file}.rels` : `_rels/${file}.rels`;
    const xml = readEntryUtf8(relsPath);
    if (!xml) return map;
    const relRe = /<(?:\w+:)?Relationship\s([^>]*?)\/?>/g;
    let rm;
    while ((rm = relRe.exec(xml)) !== null) {
      const a = parseAttrs(rm[1]);
      if (a.Id && a.Target) map.set(a.Id, a.Target.trim());
    }
    return map;
  };

  const extractConcatT = (inner) => {
    // Strip CJK phonetic ruby runs (<rPh>...</rPh>) so furigana/phonetic guides are never concatenated into visible cell text.
    const withoutPhonetic = String(inner || '').replace(/<(?:\w+:)?rPh\b[^>]*>[\s\S]*?<\/(?:\w+:)?rPh>/gi, '');
    let out = '';
    const re = /<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g;
    let m;
    while ((m = re.exec(withoutPhonetic)) !== null) out += xmlDecode(m[1]);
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
  const BUILTIN_CURRENCY = new Set([5, 6, 7, 8, 42, 44]);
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
      return { kind: 'percent', decimals: decimals !== null ? decimals : (nfId === 10 ? 2 : 0) };
    }
    let currencySym = null;
    if (rawCode.includes('€')) currencySym = '€';
    else if (rawCode.includes('£')) currencySym = '£';
    else if (rawCode.includes('¥')) currencySym = '¥';
    else if (rawCode.replace(/\[\$-[\da-f]+\]/ig,'').includes('$') || BUILTIN_CURRENCY.has(nfId)) currencySym = '$';
    if (currencySym) {
      return { kind: 'currency', symbol: currencySym, decimals: decimals !== null ? decimals : (nfId === 5 || nfId === 6 || nfId === 42 || posSection.includes("0") ? 0 : 2) };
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
    // Never imply a less precise amount in an unlabelled number column.
    // Preserve literal precision when a numeric format would change the
    // source amount. Explicit currency and percent display rules still apply.
    if (fmt.kind==='number' && Number(absFormatted.replace(/,/g,''))!==Math.abs(n)) {
      return {text:String(rawVal),isTemporal:false};
    }
    if (fmt.kind === 'currency') {
      return { text: n < 0 ? `-${fmt.symbol}${absFormatted}` : `${fmt.symbol}${absFormatted}`, isTemporal: false };
    }
    return { text: n < 0 ? `-${absFormatted}` : absFormatted, isTemporal: false };
  };

  // Parse sheets list (skipping hidden / veryHidden worksheets unless opted in)
  const sheetSpecs = [];
  let skippedHiddenSheets = 0;
  const visibility = {skippedHiddenRows:0,skippedHiddenColumns:0,skippedHiddenCells:0,
    missingFormulaResults:0, formulaErrors:0, cachedFormulaResults:0};
  const isHidden=flag=>/^(?:1|true|on)$/i.test(String(flag||'').trim());
  let rawSheetIdx = 0;
  const sheetRe = /<(?:\w+:)?sheet\s([^>]*?)\/?>/g;
  let shm;
  while ((shm = sheetRe.exec(workbookXml)) !== null) {
    const a = parseAttrs(shm[1]);
    if (!a.name) continue;
    rawSheetIdx++;
    const state = String(a.state || '').trim().toLowerCase();
    if(state&&!['visible','hidden','veryhidden'].includes(state))throw Error('xlsx_unrecognized_sheet_visibility');
    if (!includeHiddenSheets && (state === 'hidden' || state === 'veryhidden')) {
      skippedHiddenSheets++;
      continue;
    }
    const rid = a['r:id'] || a.id || '';
    const target = relsMap.get(rid) || `xl/worksheets/sheet${rawSheetIdx}.xml`;
    if(!entries.has(target))throw Error('xlsx_missing_visible_sheet');
    sheetSpecs.push({ name: a.name, target });
  }
  if (!sheetSpecs.length && !skippedHiddenSheets) throw new Error('xlsx_no_worksheets_found');

  const baseTitle = String(o.fileName || 'Workbook').replace(/\.(xlsx|xlsm)$/i, '');
  const sectionHtmlParts = [];
  const plainTextParts = [];
  const documentParts = [];
  const tableGrids = [];
  let totalRows = 0;
  let totalMergedCells = 0;
  let totalTruncatedRows = 0;
  let totalTruncatedColumns = 0;
  let totalTruncatedLinks = 0;
  let tableCount = 0;

  for (let sIdx = 0; sIdx < sheetSpecs.length; sIdx++) {
    const spec = sheetSpecs[sIdx];
    const sheetXml = readEntryUtf8(spec.target);
    if (!sheetXml) continue;

    // Parse worksheet hyperlinks & their relationship targets
    // Apply visibility before extracting values or links. Retain blank
    // positions between visible columns so later cells keep their addresses.
    const hiddenCols=new Set(),hiddenRows=new Set();
    const defaultHidden=isHidden(parseAttrs(/<(?:\w+:)?sheetFormatPr\s([^>]*)>/.exec(sheetXml)?.[1]).zeroHeight);
    const colLimits=new Int32Array(16385);
    for(const match of sheetXml.matchAll(/<(?:\w+:)?col\s([^>]*?)\/?>/g)) {
      const a=parseAttrs(match[1]);
      if(!isHidden(a.hidden)&&!(a.width!=null&&Number(a.width)===0))continue;
      const lo=Number(a.min),hi=Number(a.max);
      if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<1||hi<lo||hi>16384)throw Error('xlsx_invalid_hidden_column');
      colLimits[lo-1]++;colLimits[hi]--;
    }
    let depth=0;
    for(let i=0;i<16384;i++){
      depth+=colLimits[i];
      if(depth>0)hiddenCols.add(i);
    }
    visibility.skippedHiddenColumns+=hiddenCols.size;
    const sheetRels = parseSheetRels(spec.target);
    const cellRawLinks = new Map();
    const hlRe = /<(?:\w+:)?hyperlink\s([^>]*?)\/?>/g;
    let hlm;
    while ((hlm = hlRe.exec(sheetXml)) !== null) {
      const a = parseAttrs(hlm[1]);
      const rid = a['r:id'] || a.id || '';
      const target = (rid ? sheetRels.get(rid) : '') || '';
      if (!target || !a.ref) continue;
      const parts = a.ref.split(':');
      const p1 = parseCellRef(parts[0]);
      const p2 = parts[1] ? parseCellRef(parts[1]) : p1;
      if (!p1 || !p2) continue;
      const r1 = Math.min(p1.r, p2.r), r2 = Math.max(p1.r, p2.r);
      const c1 = Math.min(p1.c, p2.c), c2 = Math.max(p1.c, p2.c);
      if ((r2 - r1 + 1) * (c2 - c1 + 1) > 5000) continue;
      for (let rr = r1; rr <= r2; rr++) {
        for (let cc = c1; cc <= c2; cc++) cellRawLinks.set(`${rr}:${cc}`, target);
      }
    }

    // Parse optional <dimension ref="..."/> for rangeStartCol (matches SheetJS !ref behavior)
    let rangeStartCol = 0;
    const dimMatch = /<(?:\w+:)?dimension\s([^>]*?)\/?>/.exec(sheetXml);
    if (dimMatch) {
      const dimAttrs = parseAttrs(dimMatch[1]);
      if (dimAttrs.ref) {
        const dimStart = parseCellRef(dimAttrs.ref.split(':')[0]);
        if (dimStart && dimStart.c >= 0) rangeStartCol = dimStart.c;
      }
    }

    // Parse raw merged cell ranges (compacted after populated-row selection)
    const rawMerges = [];
    const mergeRe = /<(?:\w+:)?mergeCell\s([^>]*?)\/?>/g;
    let mm;
    while ((mm = mergeRe.exec(sheetXml)) !== null) {
      const a = parseAttrs(mm[1]);
      if (!a.ref || !a.ref.includes(':')) continue;
      const [startRef, endRef] = a.ref.split(':');
      const p1 = parseCellRef(startRef);
      const p2 = parseCellRef(endRef);
      if (!p1 || !p2) continue;
      rawMerges.push({
        r1: Math.min(p1.r, p2.r),
        c1: Math.min(p1.c, p2.c),
        r2: Math.max(p1.r, p2.r),
        c2: Math.max(p1.c, p2.c),
      });
    }

    // Parse populated rows & cells (collect all real cells first so stale <dimension ref> never drops
    // cells to its left and ECMA-376 optional `r` cell attributes infer sequential column coordinates).
    const rawRowsByOrig = new Map();
    const visitedLinkKeys = new Set();
    let minObservedCol = Infinity;
    let rawRowCount = 0;
    const rowRe = /<(?:\w+:)?row(?:\s([^>]*?))?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g;
    let rm;
    while ((rm = rowRe.exec(sheetXml)) !== null) {
      rawRowCount++;
      const rAttrs = parseAttrs(rm[1] || '');
      const rNum = rAttrs.r ? parseInt(rAttrs.r, 10) - 1 : rawRowCount - 1;
      if(!Number.isSafeInteger(rNum)||rNum<0||rNum>=1048576)throw Error('xlsx_invalid_row_index');
      if(isHidden(rAttrs.hidden)||(rAttrs.ht!=null&&Number(rAttrs.ht)===0)||
         (defaultHidden&&rAttrs.hidden==null&&rAttrs.ht==null)){
        hiddenRows.add(rNum);visibility.skippedHiddenRows++;
      }
      const rowBody = rm[2] || '';
      const cellRe = /<(?:\w+:)?c(?:\s([^>]*?))?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g;
      let cm;
      let inferredCol = 0;
      while ((cm = cellRe.exec(rowBody)) !== null) {
        const cAttrs = parseAttrs(cm[1] || '');
        const pos = cAttrs.r ? parseCellRef(cAttrs.r) : { r: rNum, c: inferredCol };
        if (!pos||pos.c<0||pos.c>=16384||pos.r!==rNum)throw Error('xlsx_invalid_cell_reference');
        inferredCol = pos.c + 1;
        const cellBody = cm[2] || '';
        if(hiddenRows.has(rNum)||hiddenCols.has(pos.c)){
          if(/<(?:\w+:)?(?:v|f|t)\b/.test(cellBody))visibility.skippedHiddenCells++;
          continue;
        }
        const type = cAttrs.t || '';
        if(/<(?:\w+:)?f\b/.test(cellBody)){
          if(type==='e')visibility.formulaErrors++;
          else if(!/<(?:\w+:)?v(?:\s[^>]*)?>\s*[^<\s]/.test(cellBody)){
            visibility.missingFormulaResults++;
            continue; // no inference from formula text or blanks
          }else visibility.cachedFormulaResults++;
        }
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
        const trimmed = String(value || '').trim();
        const linkKey = `${pos.r}:${pos.c}`;
        const rawHref = cellRawLinks.get(linkKey) || '';
        if (rawHref) visitedLinkKeys.add(linkKey);
        if (!trimmed && !rawHref) continue;
        if (pos.c < minObservedCol) minObservedCol = pos.c;
        if (!rawRowsByOrig.has(pos.r)) rawRowsByOrig.set(pos.r, new Map());
        rawRowsByOrig.get(pos.r).set(pos.c, {
          text: trimmed || encodeCellRef(pos.r, pos.c),
          isNumeric,
          rawHref,
        });
      }
    }

    // Account for any hyperlinks anchored on cells omitted from <sheetData>
    for (const [linkKey, rawHref] of cellRawLinks.entries()) {
      if (visitedLinkKeys.has(linkKey)) continue;
      const [rrStr, ccStr] = linkKey.split(':');
      const rr = parseInt(rrStr, 10);
      const cc = parseInt(ccStr, 10);
      if(hiddenRows.has(rr)||hiddenCols.has(cc))continue;
      if (cc < minObservedCol) minObservedCol = cc;
      if (!rawRowsByOrig.has(rr)) rawRowsByOrig.set(rr, new Map());
      rawRowsByOrig.get(rr).set(cc, { text: encodeCellRef(rr, cc), isNumeric: false, rawHref });
    }

    // Use the leftmost real cell if a stale <dimension ref> started further right, and enforce
    // maxColsPerSheet relative to effectiveStartCol rather than absolute column A.
    const effectiveStartCol = Number.isFinite(minObservedCol) ? Math.min(rangeStartCol, minObservedCol) : rangeStartCol;
    rangeStartCol = effectiveStartCol;
    const colUpperExclusive = rangeStartCol + maxColsPerSheet;
    const rowsByOrig = new Map();
    const omittedCols = new Set();
    for (const [origRow, colMap] of rawRowsByOrig.entries()) {
      for (const [absCol, cellVal] of colMap.entries()) {
        if (absCol >= colUpperExclusive) {
          omittedCols.add(absCol);
          if (cellVal.rawHref) totalTruncatedLinks++;
          continue;
        }
        if (!rowsByOrig.has(origRow)) rowsByOrig.set(origRow, new Map());
        rowsByOrig.get(origRow).set(absCol, cellVal);
      }
    }

    totalTruncatedColumns += omittedCols.size;
    const indexedNonEmpty = Array.from(rowsByOrig.entries())
      .map(([origRow, colMap]) => ({ origRow, colMap }))
      .sort((a, b) => a.origRow - b.origRow);
    if (!indexedNonEmpty.length) continue;

    let sheetOmitted = 0;
    if (indexedNonEmpty.length > maxRowsPerSheet) {
      sheetOmitted = indexedNonEmpty.length - maxRowsPerSheet;
      totalTruncatedRows += sheetOmitted;
      for (const item of indexedNonEmpty.slice(maxRowsPerSheet)) {
        for (const cell of item.colMap.values()) {
          if (cell.rawHref) totalTruncatedLinks++;
        }
      }
    }

    const useIndexed = indexedNonEmpty.slice(0, maxRowsPerSheet);
    let maxIncludedCol = rangeStartCol;
    for (const item of useIndexed) {
      for (const absCol of item.colMap.keys()) {
        if (absCol > maxIncludedCol) maxIncludedCol = absCol;
      }
    }
    const rowCount = useIndexed.length;
    const colCount = maxIncludedCol - rangeStartCol + 1;
    totalRows += rowCount;
    tableCount++;

    // Compact merge ranges into the retained row/column coordinate space
    const rowPosByOrig = new Map();
    useIndexed.forEach((item, idx) => rowPosByOrig.set(item.origRow, idx));
    const merges = [];
    const mergeAnchor = new Map();
    const covered = new Set();
    for (const m of rawMerges) {
      if(hiddenRows.has(m.r1)||hiddenCols.has(m.c1))continue;
      const c0 = m.c1 - rangeStartCol;
      const c1 = m.c2 - rangeStartCol;
      if (c1 < 0 || c0 >= colCount) continue;
      const clampedC0 = Math.max(0, c0);
      const clampedC1 = Math.min(colCount - 1, c1);
      let r0 = rowPosByOrig.get(m.r1);
      let compactedRows = 0;
      for (const [origR, pos] of rowPosByOrig.entries()) {
        if (origR < m.r1 || origR > m.r2) continue;
        if (r0 === undefined) r0 = pos;
        compactedRows++;
      }
      if (r0 === undefined || compactedRows === 0) continue;
      const rSpan = Math.min(Math.max(1, compactedRows), rowCount - r0);
      const cSpan = Math.max(1, clampedC1 - clampedC0 + 1);
      if (rSpan === 1 && cSpan === 1) continue;
      const clampedR2 = r0 + rSpan - 1;
      merges.push({ r1: r0, c1: clampedC0, r2: clampedR2, c2: clampedC1 });
      mergeAnchor.set(`${r0}:${clampedC0}`, { rowspan: rSpan, colspan: cSpan });
      for (let rr = r0; rr <= clampedR2; rr++) {
        for (let cc = clampedC0; cc <= clampedC1; cc++) {
          if (rr !== r0 || cc !== clampedC0) covered.add(`${rr}:${cc}`);
        }
      }
    }
    totalMergedCells += merges.length;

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
    const visibleSheetNum = sectionHtmlParts.length + 1;
    const headingId = `xlsx-sheet-${visibleSheetNum}-heading`;
    const mergeNote = hasMerges ? `, ${merges.length} merged region${merges.length === 1 ? '' : 's'}` : '';
    const theadRowsHtml = [];
    const tbodyRowsHtml = [];
    const gridRows = [];
    const sheetLinks = [];
    const mdLines = [];
    const mdEsc = (s) => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();

    for (let rr = 0; rr < rowCount; rr++) {
      const { origRow, colMap } = useIndexed[rr];
      const isHeadRow = rr < theadRowCount;
      const cellHtmls = [];
      const gridCells = [];
      const mdCells = [];
      for (let ci = 0; ci < colCount; ci++) {
        const absCol = rangeStartCol + ci;
        const cell = colMap.get(absCol) || { text: '', isNumeric: false, rawHref: '' };
        mdCells.push(mdEsc(cell.text));
        if (covered.has(`${rr}:${ci}`)) continue;
        const span = mergeAnchor.get(`${rr}:${ci}`);
        const address = encodeCellRef(origRow, absCol);
        let validHref = '';
        if (cell.rawHref) {
          if (/^(?:https?:\/\/|mailto:)/i.test(cell.rawHref) && !/[\u0000-\u0020<>]/.test(cell.rawHref)) {
            if (sheetLinks.length < 100) {
              validHref = cell.rawHref;
              sheetLinks.push(`[${cell.text.replace(/\]/g, '\\]')}](${validHref})`);
            } else {
              totalTruncatedLinks++;
            }
          } else {
            totalTruncatedLinks++;
          }
        }
        gridCells.push({
          text: String(cell.text || '').replace(/\r?\n/g, ' ').trim(),
          address,
          ...(validHref ? { href: validHref } : {}),
          isHeader: isHeadRow,
          ...(span && span.colspan > 1 ? { colspan: span.colspan } : {}),
          ...(span && span.rowspan > 1 ? { rowspan: span.rowspan } : {}),
        });
        const attrs = [];
        if(o.includeCoordinates===true)attrs.push('data-source-cell="'+address+'"');
        if (span && span.colspan > 1) attrs.push(`colspan="${span.colspan}"`);
        if (span && span.rowspan > 1) attrs.push(`rowspan="${span.rowspan}"`);
        const innerHtml = validHref
          ? `<a href="${escHtml(validHref)}">${escHtml(cell.text)}</a>`
          : (cell.text ? escHtml(cell.text) : '&#160;');
        if (isHeadRow) {
          const scopeVal = span && span.colspan > 1 ? 'colgroup' : 'col';
          attrs.push(`scope="${scopeVal}"`);
          cellHtmls.push(`<th ${attrs.join(' ')}>${innerHtml}</th>`);
        } else if (ci === 0 && colCount >= 2 && cell.text && !cell.isNumeric) {
          const scopeVal = span && span.rowspan > 1 ? 'rowgroup' : 'row';
          attrs.push(`scope="${scopeVal}"`);
          cellHtmls.push(`<th ${attrs.join(' ')}>${innerHtml}</th>`);
        } else {
          cellHtmls.push(`<td${attrs.length ? ' ' + attrs.join(' ') : ''}>${innerHtml}</td>`);
        }
      }
      gridRows.push({ cells: gridCells });
      mdLines.push(`| ${mdCells.join(' | ')} |` + (rr === 0 ? `\n|${mdCells.map(() => ' --- ').join('|')}|` : ''));
      if (cellHtmls.length) {
        const trHtml = `<tr>${cellHtmls.join('')}</tr>`;
        if (isHeadRow) theadRowsHtml.push(trHtml);
        else tbodyRowsHtml.push(trHtml);
      }
    }

    tableGrids.push({ caption: spec.name, rows: gridRows, notes: [] });
    let tableHtml = `<table class="xlsx-table">\n<caption>${escHtml(spec.name)} (${rowCount} rows &times; ${colCount} columns${mergeNote})</caption>\n<thead>\n${theadRowsHtml.join('\n')}\n</thead>\n${tbodyRowsHtml.length ? `<tbody>\n${tbodyRowsHtml.join('\n')}\n</tbody>\n` : ''}</table>`;
    if (hasMerges && typeof PdfCore.enrichComplexTableHeadersInHtml === 'function') {
      tableHtml = PdfCore.enrichComplexTableHeadersInHtml(tableHtml);
    }
    sectionHtmlParts.push(`<section class="xlsx-sheet" aria-labelledby="${headingId}">\n<h2 id="${headingId}">${escHtml(spec.name)}</h2>\n${tableHtml}\n</section>`);
    const extraMeta = sheetLinks.length ? `\n\nLinks: ${sheetLinks.join(', ')}` : '';
    const sheetText = `## ${spec.name}\n\n${mdLines.join('\n')}${extraMeta}`;
    const sheetNote = sheetOmitted > 0
      ? `\n\n> Note: Sheet "${String(spec.name).replace(/"/g, "'")}" has ${indexedNonEmpty.length.toLocaleString()} non-empty rows; showing first ${maxRowsPerSheet.toLocaleString()} (${sheetOmitted.toLocaleString()} omitted).`
      : '';
    documentParts.push(sheetText);
    plainTextParts.push(sheetText + sheetNote);
  }

  const partial = Boolean(totalTruncatedRows || totalTruncatedColumns || totalTruncatedLinks ||
    visibility.missingFormulaResults || visibility.formulaErrors);
  if (!sectionHtmlParts.length) {
    return {
      ok: true,
      hasData: false,
      method: 'ooxml-semantic-html',
      html: '',
      plainText: '',
      documentText: '',
      tableGrids: [],
      sheetCount: 0,
      sheets: 0,
      skippedHiddenSheets,...visibility,
      tableCount: 0,
      rowCount: 0,
      mergedCellCount: 0,
      truncated: partial,
      truncatedRows: totalTruncatedRows,
      truncatedColumns: totalTruncatedColumns,
      truncatedLinks: totalTruncatedLinks,
    };
  }

  const html = `<main>\n<h1>${escHtml(baseTitle)}</h1>\n${sectionHtmlParts.join('\n\n')}\n</main>`;
  const documentText = documentParts.join('\n\n');
  let plainText = plainTextParts.join('\n\n');
  if (skippedHiddenSheets) plainText += `\n\n> Note: Skipped ${skippedHiddenSheets} hidden worksheet(s).`;
  if(visibility.skippedHiddenRows||visibility.skippedHiddenColumns)
    plainText+='\n\n> Hidden rows and columns were excluded. Empty positions preserve source column alignment.';
  if(visibility.missingFormulaResults||visibility.formulaErrors)
    plainText+='\n\n> Some visible formulas have no saved result or contain errors. Recalculate and review the workbook.';
  if (totalTruncatedRows) {
    plainText += `\n\n> Note: ${totalTruncatedRows.toLocaleString()} additional data row(s) beyond the first ${maxRowsPerSheet} per sheet were not included in this conversion — open the original spreadsheet for the full data.`;
  }
  if (totalTruncatedColumns) plainText += `\n\n> Note: ${totalTruncatedColumns} column(s) beyond the column limit were omitted.`;
  if (totalTruncatedLinks) plainText += `\n\n> Note: ${totalTruncatedLinks} worksheet link(s) were omitted.`;
  if (partial) plainText += '\n\n> This workbook was only partially extracted. Review the missing content in the original before sharing.';
  return {
    ok: true,
    hasData: true,
    method: 'ooxml-semantic-html',
    html,
    plainText,
    documentText,
    tableGrids,
    sheetCount: sectionHtmlParts.length,
    sheets: sectionHtmlParts.length,
    skippedHiddenSheets,...visibility,
    tableCount,
    rowCount: totalRows,
    mergedCellCount: totalMergedCells,
    truncated: partial,
    truncatedRows: totalTruncatedRows,
    truncatedColumns: totalTruncatedColumns,
    truncatedLinks: totalTruncatedLinks,
  };
}

function visibleWorkbook(b64,fileName){
  if(!/\.(?:xlsx|xlsm)$/i.test(fileName||''))return null;
  const book=extractXlsxWorkbookToSemanticHtml(Buffer.from(b64,'base64'),{fileName});
  if(!book.hasData)throw Error('No readable cells in the visible worksheets. Hidden content was excluded.');
  const {html,plainText,documentText,tableGrids,...summary}=book;
  return {html,plainText,tableGrids,documentText:'# '+String(fileName).replace(/\.(?:xlsx|xlsm)$/i,'')+'\n\n'+documentText, ...summary};
}

// Pass only visible content through the audit/remediation page bridge.
// Never hand off raw OOXML on an error or silently switch to a parser
// with different hidden-row and hidden-column behavior.
function workbookIntake(b64,fileName) {
  const book=visibleWorkbook(b64,fileName);
  if(!book)return {b64,nativeSheet:null};
  const {documentText,tableGrids,sheets,skippedHiddenSheets,skippedHiddenRows,skippedHiddenColumns,
    skippedHiddenCells,cachedFormulaResults,missingFormulaResults,formulaErrors,truncated,truncatedRows,truncatedColumns,truncatedLinks}=book;
  return {b64:'',nativeSheet:{documentText,tableGrids,sheets,skippedHiddenSheets,truncated,truncatedRows,
    truncatedColumns,truncatedLinks,visibility:{skippedHiddenRows,skippedHiddenColumns,skippedHiddenCells,
      cachedFormulaResults,missingFormulaResults,formulaErrors}}};
}

module.exports = {
  workbookIntake,
  visibleWorkbook,
  extractXlsxWorkbookToSemanticHtml,
};
