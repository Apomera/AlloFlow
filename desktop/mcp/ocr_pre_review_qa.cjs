'use strict';

/**
 * AlloFlow Pre-Human OCR QA Suite (Zero-Egress, Deterministic, Strict-CSP Safe).
 *
 * Flags high-stakes OCR and extraction defects BEFORE human proofreading so reviewers
 * focus immediately on real risk rather than hunting needle-in-a-haystack errors:
 *   1. High-Stakes Entity & Zero-Tolerance Token Validator (phones, emails, URLs,
 *      currency, merged-number runs, and UTC-safe weekday-to-calendar-date mismatches).
 *   2. Table Geometry & Column-Shift Detector (colspan/rowspan-aware ragged row width
 *      and column data-type drift).
 *   3. Script-Purity & OCR Confusion-Pair Linter (stray Latin/mojibake inside non-Latin
 *      blocks, (cid:N), PUA/Arabic Presentation Forms, spaced kerning, 0/O & 1/l/I swaps).
 *   4. Dual-Engine Tesseract TSV Disagreement & Pure-Node Original-Scan Ink-Coverage /
 *      PNG Cropper (flags conf < 75, dropped high-conf words, and unmasked ink clusters,
 *      emitting cropped PNG data-URIs or sidecar crops).
 *   5. Accessible Strict-CSP Review Panel Renderer (`<section data-allo-ocr-qa="1">`)
 *      for Review Workbenches & Review Reports ONLY (never public reading pages).
 *
 * Security & Governance Invariants:
 * - Zero network egress, zero external npm dependencies, zero raw DOM sinks or inline on*=.
 * - Advisory pre-review aid only (`complianceClaim: false`); never replaces human proofreading.
 */

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const OCR_QA_SCHEMA = 'alloflow.ocr_pre_review_qa.v1';
const HONESTY_NOTICE = 'Automated pre-review flags to speed up human verification — not a substitute for human proofreading or legal accessibility certification.';

const WEEKDAY_MAP = Object.freeze({
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2, tues: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4, thur: 4, thurs: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
});
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const MONTH_MAP = Object.freeze({
  january: 0, jan: 0,
  february: 1, feb: 1,
  march: 2, mar: 2,
  april: 3, apr: 3,
  may: 4,
  june: 5, jun: 5,
  july: 6, jul: 6,
  august: 7, aug: 7,
  september: 8, sep: 8, sept: 8,
  october: 9, oct: 9,
  november: 10, nov: 10,
  december: 11, dec: 11,
});
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const NON_LATIN_LANGS = new Set(['ar', 'fa', 'ur', 'he', 'km', 'ru', 'uk', 'zh', 'ja', 'ko', 'hi', 'bn', 'ne', 'ps']);

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeEntities(text) {
  return String(text || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&#(\d+);/g, (_m, d) => {
      const cp = Number(d);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10FFFF ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => {
      const cp = parseInt(h, 16);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10FFFF ? String.fromCodePoint(cp) : '';
    });
}

function stripNonContentHtml(html) {
  const src = String(html || '');
  const mainM = /<main\b[^>]*>([\s\S]*?)<\/main\s*>/i.exec(src);
  const bodyM = !mainM ? /<body\b[^>]*>([\s\S]*?)<\/body\s*>/i.exec(src) : null;
  let scope = mainM ? mainM[1] : (bodyM ? bodyM[1] : src);
  scope = scope
    .replace(/<(script|style|noscript|template|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<(section|div|nav|aside)\b[^>]*data-allo-(?:ocr-qa|udl-bar|karaoke|recorded-audio|v10-speech|review-chrome|audio-bar|qa-workbench|v10-qa-workbench)[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
  return scope;
}

function htmlToPlainText(html) {
  const scope = stripNonContentHtml(html);
  const spaced = scope
    .replace(/<\/(?:p|div|li|h[1-6]|tr|td|th|blockquote|figcaption|dt|dd|br|hr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(spaced).replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

function detectHtmlLang(html, fallback = 'en') {
  const m = String(html || '').match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i);
  return String((m ? m[1] : fallback) || 'en').trim().toLowerCase();
}

function snippetAround(text, idx, len = 40) {
  const start = Math.max(0, idx - len);
  const end = Math.min(text.length, idx + len * 2);
  return text.slice(start, end).replace(/\s+/g, ' ').trim();
}

// ---------------------------------------------------------------------------
// 1. High-Stakes Entity & Zero-Tolerance Token Validator
// ---------------------------------------------------------------------------
function validateHighStakesEntities(text) {
  const findings = [];
  const seen = new Set();
  const push = (f) => {
    const key = `${f.code}::${f.token || f.detail}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ category: 'high_stakes_entities', ...f });
  };

  const s = String(text || '');

  // 1a. Weekday-to-calendar-date mismatch (Named month: "Tuesday, October 14, 2026")
  const namedDateRe = /\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sun|Mon|Tues|Tue|Wed|Thurs|Thur|Thu|Fri|Sat)\.?,?\s+(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,|\s)+(\d{4})\b/gi;
  let m;
  while ((m = namedDateRe.exec(s)) !== null) {
    const statedName = m[1];
    const statedDow = WEEKDAY_MAP[statedName.toLowerCase()];
    const monthIdx = MONTH_MAP[m[2].toLowerCase()];
    const day = parseInt(m[3], 10);
    const year = parseInt(m[4], 10);
    if (statedDow === undefined || monthIdx === undefined || year < 1900 || year > 2100) continue;
    const dt = new Date(Date.UTC(year, monthIdx, day));
    if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== monthIdx || dt.getUTCDate() !== day) {
      push({
        severity: 'high',
        code: 'invalid-calendar-date',
        token: m[0],
        detail: `Impossible calendar date "${m[0]}" (${MONTH_NAMES[monthIdx]} ${year} does not have day ${day}).`,
        context: snippetAround(s, m.index),
      });
      continue;
    }
    const actualDow = dt.getUTCDay();
    if (actualDow !== statedDow) {
      push({
        severity: 'high',
        code: 'weekday-date-mismatch',
        token: m[0],
        detail: `Weekday mismatch in "${m[0]}": ${MONTH_NAMES[monthIdx]} ${day}, ${year} is actually ${WEEKDAY_NAMES[actualDow]} (not ${WEEKDAY_NAMES[statedDow]}).`,
        context: snippetAround(s, m.index),
      });
    }
  }

  // 1b. Weekday-to-calendar-date mismatch (Numeric: "Tuesday, 10/14/2026")
  const numDateRe = /\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sun|Mon|Tues|Tue|Wed|Thurs|Thur|Thu|Fri|Sat)\.?,?\s+(\d{1,2})\/(\d{1,2})\/(\d{4})\b/gi;
  while ((m = numDateRe.exec(s)) !== null) {
    const statedDow = WEEKDAY_MAP[m[1].toLowerCase()];
    const month = parseInt(m[2], 10);
    const day = parseInt(m[3], 10);
    const year = parseInt(m[4], 10);
    if (statedDow === undefined || month < 1 || month > 12 || year < 1900 || year > 2100) continue;
    const dt = new Date(Date.UTC(year, month - 1, day));
    if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) {
      push({
        severity: 'high',
        code: 'invalid-calendar-date',
        token: m[0],
        detail: `Impossible numeric calendar date "${m[0]}".`,
        context: snippetAround(s, m.index),
      });
      continue;
    }
    const actualDow = dt.getUTCDay();
    if (actualDow !== statedDow) {
      push({
        severity: 'high',
        code: 'weekday-date-mismatch',
        token: m[0],
        detail: `Weekday mismatch in "${m[0]}": ${month}/${day}/${year} is actually ${WEEKDAY_NAMES[actualDow]} (not ${WEEKDAY_NAMES[statedDow]}).`,
        context: snippetAround(s, m.index),
      });
    }
  }

  // 1c. Phone numbers with OCR-flipped letters (O/l/I/S) or malformed digit count
  const ocrPhoneRe = /(?:\(\s*[0-9OlIS]{3}\s*\)|(?<![0-9A-Za-z])[0-9OlIS]{3})[ \t.-][0-9OlIS]{3}[ \t.-][0-9OlIS]{3,5}(?![0-9A-Za-z])/g;
  while ((m = ocrPhoneRe.exec(s)) !== null) {
    const raw = m[0];
    const hasPhonePunct = /[().-]/.test(raw);
    const beforeCtx = s.slice(Math.max(0, m.index - 32), m.index);
    const hasPhoneLabel = /\b(?:phone|tel|telephone|fax|call|tty|voice|cell|mobile|contact)\b/i.test(beforeCtx);
    if (!hasPhonePunct && !hasPhoneLabel) continue;
    const hasLetter = /[OlIS]/.test(raw);
    const digitish = raw.replace(/[^0-9OlIS]/g, '');
    const digitOnly = raw.replace(/\D/g, '');
    if (hasLetter && digitOnly.length >= 6) {
      push({
        severity: 'high',
        code: 'ocr-corrupted-phone',
        token: raw,
        detail: `Phone number "${raw}" contains OCR letter/digit confusion (O/l/I/S). Verify against original source.`,
        context: snippetAround(s, m.index),
      });
    } else if (!hasLetter && (digitish.length === 9 || digitish.length === 11) && /^\(\d{3}\)|\b(?:207|800|888|877|866|855|844|833|603|617|212|202)\b/.test(raw)) {
      push({
        severity: 'medium',
        code: 'malformed-phone-length',
        token: raw,
        detail: `Phone-like sequence "${raw}" has ${digitish.length} digits (expected 10 for US numbers).`,
        context: snippetAround(s, m.index),
      });
    }
  }

  // 1d. Emails with OCR corruption (commas in domain, double dots, missing TLD)
  const badEmailRe = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]*(?:,[A-Za-z0-9.-]+|\.\.[A-Za-z0-9.-]*)\b/g;
  while ((m = badEmailRe.exec(s)) !== null) {
    push({
      severity: 'high',
      code: 'malformed-email',
      token: m[0],
      detail: `Email address "${m[0]}" has malformed punctuation (comma or consecutive dots).`,
      context: snippetAround(s, m.index),
    });
  }
  const spaceEmailRe = /\b([A-Za-z0-9._%+-]+)[ \t]+@[ \t]*([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b|\b([A-Za-z0-9._%+-]+)@[ \t]+([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;
  while ((m = spaceEmailRe.exec(s)) !== null) {
    const local = (m[1] || m[3] || '').toLowerCase();
    const dom = (m[2] || m[4] || '').toLowerCase();
    // Skip English prose "website @ www.example.com" or "in @portlandschools.org"
    if (/^(?:in|at|on|or|to|by|for|of|from|with|website|web|site|visit|see|online|available|found|email|contact|us|our|the|and)$/.test(local)) continue;
    if (/^www\./.test(dom)) continue;
    push({
      severity: 'medium',
      code: 'spaced-email',
      token: m[0],
      detail: `Email address "${m[0]}" contains unexpected whitespace around "@".`,
      context: snippetAround(s, m.index),
    });
  }

  // 1e. URLs with OCR corruption (commas inside host, broken scheme spacing)
  const badUrlRe = /\b(?:https?:\/\/|www\.)[A-Za-z0-9.-]*,[A-Za-z0-9.-]+\b|\bhttps?\s*:\s*\/\s+\/[A-Za-z0-9.-]+/gi;
  while ((m = badUrlRe.exec(s)) !== null) {
    push({
      severity: 'high',
      code: 'malformed-url',
      token: m[0],
      detail: `URL "${m[0]}" contains OCR punctuation or spacing corruption.`,
      context: snippetAround(s, m.index),
    });
  }

  // 1f. Merged-number runs & malformed currency / comma grouping anomalies
  const mergedNumRe = /\$?\b\d{1,3}(?:,\d{3})*,\d{4,}(?:,\d{3})*\b|\$[ \t]*[0-9,]*[OlIS][0-9,.]*|\$[ \t]*\d{1,3}(?:,\d{1,2})(?:\.\d{2})?(?!\d)/g;
  while ((m = mergedNumRe.exec(s)) !== null) {
    const tok = m[0].trim();
    if (/^\$[ \t]*[0-9,]*[OlIS]/.test(tok)) {
      push({
        severity: 'high',
        code: 'ocr-corrupted-currency',
        token: tok,
        detail: `Currency amount "${tok}" contains OCR letter/digit confusion (O/l/I/S).`,
        context: snippetAround(s, m.index),
      });
    } else if (/,\d{4,}/.test(tok)) {
      push({
        severity: 'high',
        code: 'merged-number-run',
        token: tok,
        detail: `Merged or malformed comma-grouped number "${tok}" (likely two adjacent table cells concatenated without a space).`,
        context: snippetAround(s, m.index),
      });
    } else {
      push({
        severity: 'medium',
        code: 'malformed-currency-grouping',
        token: tok,
        detail: `Currency amount "${tok}" has irregular comma grouping (verify exact figure against original).`,
        context: snippetAround(s, m.index),
      });
    }
  }

  // Also catch adjacent multi-dollar concatenation like "$1,200$3,400"
  const jammedDollarRe = /\$\d[\d,]*(?:\.\d{2})?\$\d[\d,]*(?:\.\d{2})?/g;
  while ((m = jammedDollarRe.exec(s)) !== null) {
    push({
      severity: 'high',
      code: 'merged-currency-values',
      token: m[0],
      detail: `Adjacent currency values "${m[0]}" are concatenated without whitespace.`,
      context: snippetAround(s, m.index),
    });
  }

  return findings;
}

// ---------------------------------------------------------------------------
// 2. Table Geometry & Column-Shift Detector
// ---------------------------------------------------------------------------
function classifyCellType(rawText) {
  const t = String(rawText || '').replace(/\s+/g, ' ').replace(/[*†‡¹²³]+$/, '').trim();
  if (!t || /^[-–—n\/a.]+$/i.test(t)) return 'empty';
  if (/^\(?\$?\s*-?\$?\s*\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?\)?$/.test(t) && t.includes('$')) return 'currency';
  if (/^-?\d+(?:,\d{3})*(?:\.\d+)?%$/.test(t)) return 'percent';
  if (/^-?\$?\d+(?:,\d{3})*(?:\.\d+)?$/.test(t)) return 'number';
  if (/^(?:\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,?\s+\d{4})?|\d{4}-\d{2}-\d{2})$/i.test(t)) return 'date';
  return 'prose';
}

function parseAttrInt(attrs, name) {
  const m = new RegExp(`\\b${name}\\s*=\\s*(?:"(\\d+)"|'(\\d+)'|(\\d+))`, 'i').exec(attrs || '');
  const n = m ? parseInt(m[1] || m[2] || m[3], 10) : 1;
  return Number.isFinite(n) && n >= 1 && n <= 100 ? n : 1;
}

function analyzeTableGeometry(html) {
  const findings = [];
  const scope = stripNonContentHtml(html);
  const tableRe = /<table\b[^>]*>([\s\S]*?)<\/table\s*>/gi;
  let tm;
  let tableIdx = 0;

  while ((tm = tableRe.exec(scope)) !== null) {
    tableIdx++;
    const tblHtml = tm[1];
    const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi;
    const rows = [];
    let rm;
    while ((rm = trRe.exec(tblHtml)) !== null) {
      const cells = [];
      const cellRe = /<(t[hd])\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
      let cm;
      while ((cm = cellRe.exec(rm[1])) !== null) {
        const tag = cm[1].toLowerCase();
        const attrs = cm[2] || '';
        const text = decodeEntities(cm[3].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
        cells.push({
          tag,
          colspan: parseAttrInt(attrs, 'colspan'),
          rowspan: parseAttrInt(attrs, 'rowspan'),
          text,
        });
      }
      if (cells.length) rows.push(cells);
    }
    if (rows.length < 2) continue;

    // Build occupancy grid honoring colspan & rowspan
    const grid = [];
    const rowWidths = [];
    for (let r = 0; r < rows.length; r++) {
      if (!grid[r]) grid[r] = [];
      let col = 0;
      for (const cell of rows[r]) {
        while (grid[r][col]) col++;
        for (let dr = 0; dr < cell.rowspan; dr++) {
          if (!grid[r + dr]) grid[r + dr] = [];
          for (let dc = 0; dc < cell.colspan; dc++) {
            grid[r + dr][col + dc] = {
              text: cell.text,
              tag: cell.tag,
              origin: dr === 0 && dc === 0,
              colspan: cell.colspan,
            };
          }
        }
        col += cell.colspan;
      }
      rowWidths.push(grid[r].length);
    }

    // Modal column count
    const freq = new Map();
    for (const w of rowWidths) freq.set(w, (freq.get(w) || 0) + 1);
    let modalWidth = rowWidths[0];
    let bestCount = 0;
    for (const [w, c] of freq.entries()) {
      if (c > bestCount) { bestCount = c; modalWidth = w; }
    }

    const raggedRows = [];
    for (let r = 0; r < rowWidths.length; r++) {
      if (rowWidths[r] !== modalWidth) raggedRows.push({ row: r + 1, cols: rowWidths[r] });
    }
    if (raggedRows.length > 0) {
      findings.push({
        category: 'table_geometry',
        severity: 'high',
        code: 'table-ragged-columns',
        tableIndex: tableIdx,
        detail: `Table #${tableIdx} has ragged row widths: expected ${modalWidth} column(s), but ${raggedRows.length} row(s) differ (e.g., row ${raggedRows[0].row} has ${raggedRows[0].cols} cols).`,
        context: raggedRows.slice(0, 5).map((x) => `row ${x.row}=${x.cols} cols`).join(', '),
      });
    }

    // Column data-type drift (column-shift detector) across non-header data rows
    const dataRows = [];
    for (let r = 0; r < rows.length; r++) {
      const allTh = rows[r].every((c) => c.tag === 'th');
      const isSectionBanner = rows[r].length === 1 && rows[r][0].colspan >= Math.max(2, modalWidth - 1);
      if (!allTh && !isSectionBanner) dataRows.push({ rowNum: r + 1, cells: grid[r] });
    }

    if (dataRows.length >= 4 && modalWidth >= 2) {
      const shiftedHits = [];
      for (let c = 0; c < modalWidth; c++) {
        const types = [];
        for (const dr of dataRows) {
          const cell = dr.cells[c];
          if (!cell || cell.colspan > 1) continue;
          const tp = classifyCellType(cell.text);
          if (tp !== 'empty') types.push({ rowNum: dr.rowNum, type: tp, text: cell.text });
        }
        if (types.length < 4) continue;
        const counts = new Map();
        for (const t of types) counts.set(t.type, (counts.get(t.type) || 0) + 1);
        let domType = null;
        let domCount = 0;
        for (const [k, v] of counts.entries()) {
          if (v > domCount) { domCount = v; domType = k; }
        }
        const ratio = domCount / types.length;
        const numericLike = new Set(['currency', 'number', 'percent', 'date']);
        if (ratio >= 0.75 && numericLike.has(domType)) {
          const outliers = types.filter((t) => t.type === 'prose' && t.text.length >= 6 && !/^(?:total|subtotal|n\/a|none|tbd|pending|see note)/i.test(t.text));
          if (outliers.length >= 1 && outliers.length <= Math.max(2, Math.floor(types.length * 0.25))) {
            shiftedHits.push({
              col: c + 1,
              expectedType: domType,
              rowNum: outliers[0].rowNum,
              sample: outliers[0].text.slice(0, 60),
            });
          }
        }
      }
      if (shiftedHits.length > 0) {
        findings.push({
          category: 'table_geometry',
          severity: 'medium',
          code: 'table-column-shift',
          tableIndex: tableIdx,
          detail: `Table #${tableIdx} shows possible column-shift drift in ${shiftedHits.length} column(s) (e.g., col ${shiftedHits[0].col} is predominantly ${shiftedHits[0].expectedType}, but row ${shiftedHits[0].rowNum} has prose "${shiftedHits[0].sample}").`,
          context: shiftedHits.slice(0, 4).map((h) => `col ${h.col} row ${h.rowNum}: "${h.sample}"`).join(' | '),
        });
      }
    }
  }

  return findings;
}

// ---------------------------------------------------------------------------
// 3. Script-Purity & OCR Confusion-Pair Linter
// ---------------------------------------------------------------------------
const ALLOW_MIXED_TOKEN_RE = /^(?:[A-Z]{1,4}\d{1,4}[A-Z]?|K12|K-12|H2O|CO2|O2|3D|2D|4K|MP3|MP4|PDF\/UA-2|UA2|WCAG2\.?[012]|ISO14289|501c3|504|ADA|IEP|W2|1099|I-9|B12|A11y|COVID-?19|SY\d{2,4}|FY\d{2,4}|Q[1-4]|v\d+(?:\.\d+)*|p\d+|ch\d+|rsu\d+|msad\d+|sad\d+|bus\d+|rt\d+|room\d+|rm\d+|gr\d+|tier\d+|phase\d+|step\d+|part\d+|form\d+|sec\d+|no\d+|id\d+)$/i;

function lintScriptAndOcrTokens(html, opts = {}) {
  const findings = [];
  const seen = new Set();
  const push = (f) => {
    const key = `${f.code}::${f.token || f.detail}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ category: 'script_and_ocr_tokens', ...f });
  };

  const lang = String(opts.lang || detectHtmlLang(html, 'en')).toLowerCase();
  const baseLang = lang.split(/[-_]/)[0];
  const text = htmlToPlainText(html);
  let m;

  // 3a. (cid:N) PDF font-encoding leftovers
  const cidMatches = text.match(/\(cid:\s*\d+\)/gi) || [];
  if (cidMatches.length > 0) {
    push({
      severity: 'high',
      code: 'cid-glyph-leftover',
      token: cidMatches.slice(0, 4).join(', '),
      detail: `Detected ${cidMatches.length} unmapped PDF font glyph token(s) like "${cidMatches[0]}".`,
      context: cidMatches.slice(0, 5).join(', '),
    });
  }

  // 3b. PUA glyphs / replacement chars / Arabic Presentation Forms
  const puaMatches = text.match(/[\uE000-\uF8FF]/g) || [];
  if (puaMatches.length > 0) {
    push({
      severity: 'high',
      code: 'pua-glyph-leak',
      token: `${puaMatches.length} PUA char(s)`,
      detail: `Detected ${puaMatches.length} Private Use Area (U+E000–U+F8FF) icon/bullet glyph(s) that screen readers read as garbled boxes.`,
    });
  }
  const replMatches = text.match(/\uFFFD/g) || [];
  if (replMatches.length > 0) {
    push({
      severity: 'high',
      code: 'replacement-char-leak',
      token: `${replMatches.length} U+FFFD`,
      detail: `Detected ${replMatches.length} Unicode replacement character(s) (), indicating broken OCR/font decoding.`,
    });
  }
  const presMatches = text.match(/[\uFB50-\uFDFF\uFE70-\uFEFF]/g) || [];
  if (presMatches.length > 0) {
    push({
      severity: 'high',
      code: 'arabic-presentation-form-leak',
      token: `${presMatches.length} presentation form(s)`,
      detail: `Detected ${presMatches.length} legacy Arabic Presentation Form glyph(s) (U+FB50–U+FEFF) that break screen-reader speech & RTL shaping.`,
    });
  }

  // 3c. Spaced-kerning OCR artifacts ("P o r t l a n d" or "C A L E N D A R")
  const kerningRe = /\b(?:[A-Za-z]\s){4,}[A-Za-z]\b/g;
  const kerningHits = [];
  while ((m = kerningRe.exec(text)) !== null) {
    const sample = m[0].trim();
    // Skip intentional letter lists or weekday-initial calendar headers ("A B C D", "M T W F M T W")
    if (/^(?:a\s+b\s+c\s+d|a\s+e\s+i\s+o\s+u|(?:[mtwrfs]\s+){4,}[mtwrfs])$/i.test(sample)) continue;
    kerningHits.push(sample);
  }
  if (kerningHits.length > 0) {
    push({
      severity: 'medium',
      code: 'spaced-kerning-ocr',
      token: kerningHits[0],
      detail: `Detected ${kerningHits.length} spaced-kerning OCR run(s) (e.g., "${kerningHits[0]}"), which screen readers spell letter-by-letter.`,
      context: kerningHits.slice(0, 4).join(' | '),
    });
  }

  // 3d. High-confidence OCR confusion-pair tokens (0ctober, l0:00, 2O26, B00, 1O0%, sch00l)
  const ocrTimeRe = /\b(?:[lI][0-9]:[0-5][0-9]|[0-2][O]:[0-5][0-9]|[0-9]{1,2}:[O][0-9]|[0-9]{1,2}:[0-5][OlI])\b/g;
  while ((m = ocrTimeRe.exec(text)) !== null) {
    push({
      severity: 'high',
      code: 'ocr-confusion-time',
      token: m[0].trim(),
      detail: `Time-like token "${m[0].trim()}" contains OCR digit/letter confusion (0/O or 1/l/I).`,
      context: snippetAround(text, m.index),
    });
  }
  const ocrYearRe = /\b(?:19[0-9][OlIS]|2[O0][0-3][OlIS]|2O\d{2}|[lI]9\d{2})\b/g;
  while ((m = ocrYearRe.exec(text)) !== null) {
    if (/[OlIS]/.test(m[0])) {
      push({
        severity: 'high',
        code: 'ocr-confusion-year',
        token: m[0],
        detail: `Year-like token "${m[0]}" contains OCR letter/digit confusion (O/l/I/S).`,
        context: snippetAround(text, m.index),
      });
    }
  }
  const ocrWordRe = /\b(?=[A-Za-z0-9]*[01])(?=[A-Za-z0-9]*[A-Za-z]{2,})[A-Za-z0-9]{4,}\b/g;
  let mixedWordCount = 0;
  const mixedSamples = [];
  while ((m = ocrWordRe.exec(text)) !== null) {
    const tok = m[0];
    if (ALLOW_MIXED_TOKEN_RE.test(tok)) continue;
    // Skip URLs/emails/hex hashes/ordinals (1st, 2nd, 3rd, 4th, 20th, 100th)
    if (/^\d+(?:st|nd|rd|th|am|pm|px|pt|mb|kb|gb|ft|in|lb|lbs|oz|yr|yrs|hr|hrs|min|sec|mg|ml|cm|mm|km|mph|wpm)$/i.test(tok)) continue;
    if (/^[0-9a-f]{7,}$/i.test(tok)) continue;
    // High-confidence OCR confusion: digit 0 or 1 embedded inside lowercase word or leading 0 before lowercase letters (0ctober, sch00l, c1ass, B00)
    const looksOcr = /(?:^0[a-z]{3,}|[a-z]{2,}[01][a-z]{2,}|[a-z][01]{2}[a-z]|^[B][0]{2,}$)/.test(tok);
    if (looksOcr) {
      mixedWordCount++;
      if (mixedSamples.length < 6) mixedSamples.push(tok);
    }
  }
  if (mixedWordCount > 0) {
    push({
      severity: 'high',
      code: 'ocr-confusion-token',
      token: mixedSamples.join(', '),
      detail: `Detected ${mixedWordCount} high-confidence OCR letter/digit confusion token(s) (e.g., ${mixedSamples.slice(0, 4).map((x) => `"${x}"`).join(', ')}).`,
    });
  }

  // 3e. UTF-8 / Windows-1252 mojibake sequences (all languages)
  const mojibakeRe = /(?:Ã[\x80-\xBF]|â€[\x98-\x9F\xA2\xA6]|Â[\xA0-\xBF]|ï»¿)/g;
  const mojibakeHits = text.match(mojibakeRe) || [];
  if (mojibakeHits.length > 0) {
    push({
      severity: 'high',
      code: 'utf8-mojibake',
      token: mojibakeHits.slice(0, 4).join(' '),
      detail: `Detected ${mojibakeHits.length} UTF-8/Win-1252 mojibake sequence(s) (e.g., "${mojibakeHits[0]}").`,
    });
  }

  // 3f. Stray Latin garbage inside non-Latin document prose (excluding URLs, emails, acronyms)
  if (NON_LATIN_LANGS.has(baseLang)) {
    const cleaned = text
      .replace(/https?:\/\/\S+/gi, ' ')
      .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, ' ');
    const strayLatinTokens = (cleaned.match(/\b[a-z]{4,}\b/g) || [])
      .filter((w) => !/^(?:http|https|mailto|portland|maine|school|schools|public|email|phone|english|arabic|khmer|french|spanish|somali|portuguese|vietnamese|farsi|urdu|hebrew|page|note|link|form|menu|free|reduced|lunch|breakfast|center|office|district|street|avenue|road|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i.test(w));
    const nonLatinChars = (cleaned.match(/[\u0600-\u06FF\u0590-\u05FF\u1780-\u17FF\u0400-\u04FF\u4E00-\u9FFF\u0900-\u09FF\uAC00-\uD7AF]/g) || []).length;
    if (nonLatinChars >= 40 && strayLatinTokens.length >= 6) {
      push({
        severity: 'medium',
        code: 'stray-latin-in-non-latin',
        token: strayLatinTokens.slice(0, 5).join(', '),
        detail: `Declared "${lang}" non-Latin document contains ${strayLatinTokens.length} lowercase Latin word(s) outside URLs/emails (e.g., ${strayLatinTokens.slice(0, 4).join(', ')}); verify for untranslated or OCR-mangled fragments.`,
      });
    }
  }

  return findings;
}

// ---------------------------------------------------------------------------
// 4. Dual-Engine Tesseract TSV Disagreement & Pure-Node PNG Ink/Crop Engine
// ---------------------------------------------------------------------------
let _crcTable = null;
function crc32(buf) {
  if (!_crcTable) {
    _crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      _crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = _crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function decodePngRgba(pngBuf) {
  const buf = Buffer.isBuffer(pngBuf) ? pngBuf : Buffer.from(pngBuf);
  if (buf.length < 33 || buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) {
    return null;
  }
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatParts = [];
  let off = 8;
  while (off + 12 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const dataStart = off + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > buf.length) break;
    if (type === 'IHDR') {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
    } else if (type === 'IDAT') {
      idatParts.push(buf.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    off = dataEnd + 4;
  }
  if (!width || !height || bitDepth !== 8 || ![0, 2, 6].includes(colorType)) return null;
  if (width * height > 25_000_000) return null; // safety cap
  const bpp = colorType === 6 ? 4 : (colorType === 2 ? 3 : 1);
  const raw = zlib.inflateSync(Buffer.concat(idatParts));
  const stride = width * bpp;
  if (raw.length < height * (stride + 1)) return null;

  const unfilt = Buffer.alloc(height * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
  };
  for (let y = 0; y < height; y++) {
    const ftype = raw[y * (stride + 1)];
    const srcOff = y * (stride + 1) + 1;
    const dstOff = y * stride;
    for (let x = 0; x < stride; x++) {
      const v = raw[srcOff + x];
      const a = x >= bpp ? unfilt[dstOff + x - bpp] : 0;
      const b = y > 0 ? unfilt[dstOff - stride + x] : 0;
      const c = (x >= bpp && y > 0) ? unfilt[dstOff - stride + x - bpp] : 0;
      let val = v;
      if (ftype === 1) val = (v + a) & 0xff;
      else if (ftype === 2) val = (v + b) & 0xff;
      else if (ftype === 3) val = (v + ((a + b) >> 1)) & 0xff;
      else if (ftype === 4) val = (v + paeth(a, b, c)) & 0xff;
      unfilt[dstOff + x] = val;
    }
  }

  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sOff = y * stride + x * bpp;
      const dOff = (y * width + x) * 4;
      if (colorType === 6) {
        rgba[dOff] = unfilt[sOff];
        rgba[dOff + 1] = unfilt[sOff + 1];
        rgba[dOff + 2] = unfilt[sOff + 2];
        rgba[dOff + 3] = unfilt[sOff + 3];
      } else if (colorType === 2) {
        rgba[dOff] = unfilt[sOff];
        rgba[dOff + 1] = unfilt[sOff + 1];
        rgba[dOff + 2] = unfilt[sOff + 2];
        rgba[dOff + 3] = 255;
      } else {
        const g = unfilt[sOff];
        rgba[dOff] = g; rgba[dOff + 1] = g; rgba[dOff + 2] = g; rgba[dOff + 3] = 255;
      }
    }
  }
  return { width, height, rgba };
}

function encodePngRgba(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    const rowOff = y * (width * 4 + 1);
    raw[rowOff] = 0;
    rgba.copy(raw, rowOff + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

function cropDecodedPngToDataUri(decoded, box, pad = 12) {
  if (!decoded || !box) return null;
  const x0 = Math.max(0, Math.floor((box.left || 0) - pad));
  const y0 = Math.max(0, Math.floor((box.top || 0) - pad));
  const x1 = Math.min(decoded.width, Math.ceil((box.left || 0) + (box.width || 0) + pad));
  const y1 = Math.min(decoded.height, Math.ceil((box.top || 0) + (box.height || 0) + pad));
  const cw = x1 - x0;
  const ch = y1 - y0;
  if (cw <= 0 || ch <= 0 || cw * ch > 2_000_000) return null;
  const out = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    const srcStart = ((y0 + y) * decoded.width + x0) * 4;
    decoded.rgba.copy(out, y * cw * 4, srcStart, srcStart + cw * 4);
  }
  const png = encodePngRgba(cw, ch, out);
  return 'data:image/png;base64,' + png.toString('base64');
}

function parseTesseractTsv(tsvText) {
  const lines = String(tsvText || '').split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const header = lines[0].split('\t').map((h) => h.trim().toLowerCase());
  const idx = (name) => header.indexOf(name);
  const iPage = idx('page_num');
  const iLeft = idx('left');
  const iTop = idx('top');
  const iWidth = idx('width');
  const iHeight = idx('height');
  const iConf = idx('conf');
  const iText = idx('text');
  if (iLeft < 0 || iTop < 0 || iWidth < 0 || iHeight < 0 || iConf < 0 || iText < 0) return [];

  const words = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split('\t');
    const word = String(cols[iText] || '').trim();
    const conf = Number(cols[iConf]);
    if (!word || !Number.isFinite(conf) || conf < 0) continue;
    words.push({
      pageNum: iPage >= 0 ? (parseInt(cols[iPage], 10) || 1) : 1,
      left: parseInt(cols[iLeft], 10) || 0,
      top: parseInt(cols[iTop], 10) || 0,
      width: parseInt(cols[iWidth], 10) || 0,
      height: parseInt(cols[iHeight], 10) || 0,
      conf,
      text: word,
    });
  }
  return words;
}

function detectUnmaskedInkRegions(decoded, boxes, opts = {}) {
  if (!decoded) return [];
  const tile = Math.max(8, Number(opts.tileSize) || 24);
  const inkLumaMax = Number(opts.inkLumaMax) || 180;
  const minInkRatio = Number(opts.minInkRatio) || 0.04;
  const pad = Number(opts.maskPad) || 4;
  const cols = Math.ceil(decoded.width / tile);
  const rows = Math.ceil(decoded.height / tile);

  const isCovered = (x, y) => {
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (x >= b.left - pad && x <= b.left + b.width + pad && y >= b.top - pad && y <= b.top + b.height + pad) {
        return true;
      }
    }
    return false;
  };

  const hot = new Uint8Array(cols * rows);
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const x0 = gx * tile;
      const y0 = gy * tile;
      const x1 = Math.min(decoded.width, x0 + tile);
      const y1 = Math.min(decoded.height, y0 + tile);
      let ink = 0;
      let total = 0;
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          total++;
          if (isCovered(x, y)) continue;
          const off = (y * decoded.width + x) * 4;
          const a = decoded.rgba[off + 3];
          if (a < 128) continue;
          const luma = 0.299 * decoded.rgba[off] + 0.587 * decoded.rgba[off + 1] + 0.114 * decoded.rgba[off + 2];
          if (luma < inkLumaMax) ink++;
        }
      }
      if (total > 0 && (ink / total) >= minInkRatio) {
        hot[gy * cols + gx] = 1;
      }
    }
  }

  // Group adjacent hot tiles via BFS into bounding boxes
  const visited = new Uint8Array(cols * rows);
  const regions = [];
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const start = gy * cols + gx;
      if (!hot[start] || visited[start]) continue;
      const queue = [[gx, gy]];
      visited[start] = 1;
      let minX = gx; let maxX = gx; let minY = gy; let maxY = gy; let count = 0;
      while (queue.length) {
        const [cx, cy] = queue.shift();
        count++;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx; const ny = cy + dy;
          if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
          const ni = ny * cols + nx;
          if (hot[ni] && !visited[ni]) { visited[ni] = 1; queue.push([nx, ny]); }
        }
      }
      if (count >= (Number(opts.minHotTiles) || 1)) {
        const left = minX * tile;
        const top = minY * tile;
        const width = Math.min(decoded.width - left, (maxX - minX + 1) * tile);
        const height = Math.min(decoded.height - top, (maxY - minY + 1) * tile);
        regions.push({ left, top, width, height, tileCount: count });
      }
    }
  }
  return regions;
}

function analyzeTesseractTsvAndCrops(html, opts = {}) {
  const findings = [];
  const crops = [];
  const tsvText = typeof opts.tesseractTsv === 'string'
    ? opts.tesseractTsv
    : (typeof opts.tesseractTsvPath === 'string' && fs.existsSync(opts.tesseractTsvPath)
      ? fs.readFileSync(opts.tesseractTsvPath, 'utf8')
      : '');
  const words = parseTesseractTsv(tsvText);
  const minConf = Number.isFinite(Number(opts.minConf)) ? Number(opts.minConf) : 75;
  const maxCrops = Number.isFinite(Number(opts.maxCrops)) ? Number(opts.maxCrops) : 12;

  // Decode any supplied page PNGs
  const pageMap = new Map();
  const rawPages = Array.isArray(opts.pagePngs) ? opts.pagePngs : [];
  for (let i = 0; i < rawPages.length; i++) {
    const entry = rawPages[i];
    if (!entry) continue;
    const pageNum = Number(entry.pageNum) || (i + 1);
    let buf = null;
    if (Buffer.isBuffer(entry.buffer) || entry.buffer instanceof Uint8Array) buf = Buffer.from(entry.buffer);
    else if (typeof entry.path === 'string' && fs.existsSync(entry.path)) buf = fs.readFileSync(entry.path);
    if (buf) {
      const dec = decodePngRgba(buf);
      if (dec) pageMap.set(pageNum, dec);
    }
  }

  const addCrop = (pageNum, box, label, reason) => {
    if (crops.length >= maxCrops) return null;
    const dec = pageMap.get(pageNum);
    if (!dec) return null;
    const dataUri = cropDecodedPngToDataUri(dec, box, 10);
    if (!dataUri) return null;
    const crop = { pageNum, box, label, reason, dataUri };
    crops.push(crop);
    return dataUri;
  };

  if (words.length > 0) {
    const htmlPlainLower = htmlToPlainText(html).toLowerCase();
    const lowConf = words.filter((w) => w.conf < minConf && w.text.replace(/[^A-Za-z0-9]/g, '').length >= 2);
    for (const w of lowConf.slice(0, 15)) {
      const cropUri = addCrop(w.pageNum, w, w.text, `conf=${w.conf}`);
      findings.push({
        category: 'dual_engine_tsv',
        severity: w.conf < 55 ? 'high' : 'medium',
        code: 'tesseract-low-confidence',
        token: w.text,
        pageNum: w.pageNum,
        conf: w.conf,
        box: { left: w.left, top: w.top, width: w.width, height: w.height },
        ...(cropUri ? { cropDataUri: cropUri } : {}),
        detail: `Page ${w.pageNum}: Tesseract OCR word "${w.text}" has low confidence (${w.conf}% < ${minConf}%).`,
      });
    }

    const missingHighConf = [];
    for (const w of words) {
      if (w.conf < 80) continue;
      const norm = w.text.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
      if (norm.length < 4) continue;
      if (!htmlPlainLower.includes(norm)) missingHighConf.push(w);
    }
    for (const w of missingHighConf.slice(0, 12)) {
      const cropUri = addCrop(w.pageNum, w, w.text, 'missing-from-html');
      findings.push({
        category: 'dual_engine_tsv',
        severity: 'high',
        code: 'tesseract-word-missing-in-html',
        token: w.text,
        pageNum: w.pageNum,
        conf: w.conf,
        box: { left: w.left, top: w.top, width: w.width, height: w.height },
        ...(cropUri ? { cropDataUri: cropUri } : {}),
        detail: `Page ${w.pageNum}: High-confidence OCR word "${w.text}" (${w.conf}%) is missing from extracted HTML (possible dropped text).`,
      });
    }
  }

  // Unmasked-ink dropped-region detection across any supplied page PNGs
  for (const [pageNum, decoded] of pageMap.entries()) {
    const pageBoxes = words.filter((w) => w.pageNum === pageNum);
    const regions = detectUnmaskedInkRegions(decoded, pageBoxes, opts);
    for (const reg of regions.slice(0, 8)) {
      const cropUri = addCrop(pageNum, reg, `Page ${pageNum} unmasked ink`, 'unmasked-ink');
      findings.push({
        category: 'dual_engine_tsv',
        severity: 'high',
        code: 'unmasked-ink-dropped-region',
        pageNum,
        box: reg,
        ...(cropUri ? { cropDataUri: cropUri } : {}),
        detail: `Page ${pageNum}: High-contrast non-white ink cluster detected outside covered OCR boxes at (${reg.left}, ${reg.top}, ${reg.width}×${reg.height}px) — possible missed caption, margin note, or table block.`,
      });
    }
  }

  return { findings, crops, tsvWordCount: words.length, pagesAnalyzed: pageMap.size };
}

// ---------------------------------------------------------------------------
// 5. Unified Pre-Human OCR QA Runner & Strict-CSP Review Panel Renderer
// ---------------------------------------------------------------------------
function analyzeOcrPreReview(html, opts = {}) {
  const o = opts || {};
  const lang = String(o.lang || detectHtmlLang(html, 'en')).toLowerCase();
  const text = htmlToPlainText(html);

  const entityFindings = validateHighStakesEntities(text);
  const tableFindings = analyzeTableGeometry(html);
  const scriptFindings = lintScriptAndOcrTokens(html, { lang });
  const tsvRes = analyzeTesseractTsvAndCrops(html, o);

  const findings = [
    ...entityFindings,
    ...tableFindings,
    ...scriptFindings,
    ...tsvRes.findings,
  ];

  const highCount = findings.filter((f) => f.severity === 'high').length;
  const mediumCount = findings.filter((f) => f.severity === 'medium').length;
  const infoCount = findings.filter((f) => f.severity !== 'high' && f.severity !== 'medium').length;

  const countsByCategory = {
    high_stakes_entities: entityFindings.length,
    table_geometry: tableFindings.length,
    script_and_ocr_tokens: scriptFindings.length,
    dual_engine_tsv: tsvRes.findings.length,
  };

  const status = highCount > 0 ? 'high_priority_review' : (mediumCount > 0 ? 'spot_check_recommended' : 'no_automated_flags');

  return {
    schema: OCR_QA_SCHEMA,
    complianceClaim: false,
    lang,
    status,
    highCount,
    mediumCount,
    infoCount,
    totalFlags: findings.length,
    countsByCategory,
    tsvWordCount: tsvRes.tsvWordCount,
    pagesAnalyzed: tsvRes.pagesAnalyzed,
    crops: tsvRes.crops,
    findings,
    honestyNotice: HONESTY_NOTICE,
  };
}

const OCR_PANEL_CSS = `
[data-allo-ocr-qa="1"]{margin:18px 0;padding:14px 18px;border:1px solid #cbd5e1;border-inline-start:5px solid #b45309;border-radius:10px;background:#fffbeb;color:#0f172a;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:.9rem;line-height:1.45}
[data-allo-ocr-qa="1"][data-allo-review-chrome="1"]{margin:14px auto;max-width:1180px}
[data-allo-ocr-qa="1"].allo-ocr-clean{border-inline-start-color:#0f766e;background:#f0fdfa}
[data-allo-ocr-qa="1"] h2,[data-allo-ocr-qa="1"] h3,[data-allo-ocr-qa="1"] .allo-ocr-title{margin:0 0 6px;color:#0b2545;font-size:1.05rem;font-weight:800;border:0;padding:0}
[data-allo-ocr-qa="1"] .allo-ocr-notice{margin:0 0 10px;font-size:.84rem;color:#334155}
[data-allo-ocr-qa="1"] .allo-ocr-badges{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
[data-allo-ocr-qa="1"] .allo-ocr-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.76rem;font-weight:700;background:#e2e8f0;color:#0b2545}
[data-allo-ocr-qa="1"] .allo-ocr-badge.high{background:#fee2e2;color:#991b1b}
[data-allo-ocr-qa="1"] .allo-ocr-badge.med{background:#fef3c7;color:#78350f}
[data-allo-ocr-qa="1"] .allo-ocr-badge.ok{background:#dcfce7;color:#166534}
[data-allo-ocr-qa="1"] details{margin-top:8px;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:8px 12px}
[data-allo-ocr-qa="1"] summary{cursor:pointer;font-weight:700;color:#0b2545}
[data-allo-ocr-qa="1"] ul{margin:8px 0 2px;padding-inline-start:18px}
[data-allo-ocr-qa="1"] li{margin-bottom:6px}
[data-allo-ocr-qa="1"] code{background:#f1f5f9;padding:1px 4px;border-radius:3px;font-size:.86em}
[data-allo-ocr-qa="1"] .allo-ocr-crop{display:block;margin-top:6px;max-width:340px;max-height:140px;border:1px solid #94a3b8;border-radius:4px;background:#fff}
@media print{[data-allo-ocr-qa="1"] details{break-inside:avoid}[data-allo-ocr-qa="1"][data-allo-review-chrome="1"]{display:none!important}}
`;

function renderOcrPreReviewPanelHtml(report, opts = {}) {
  const rep = report && typeof report === 'object' ? report : analyzeOcrPreReview('', opts);
  const headingTag = opts.headingTag === 'h3' ? 'h3' : (opts.headingTag === 'p' ? 'p' : 'h2');
  const reviewChrome = Boolean(opts.reviewChrome);
  const chromeAttr = reviewChrome ? ' data-allo-review-chrome="1"' : '';
  const isClean = rep.totalFlags === 0;
  const openByDefault = rep.highCount > 0 ? ' open' : '';
  const includeStyle = opts.includeStyle !== false;

  const catMeta = [
    ['high_stakes_entities', 'High-Stakes Entities & Calendar Dates'],
    ['table_geometry', 'Table Geometry & Column Shifts'],
    ['script_and_ocr_tokens', 'Script Purity & OCR Confusion Tokens'],
    ['dual_engine_tsv', 'Dual-Engine OCR Confidence & Unmasked Scan Ink'],
  ];

  const groupsHtml = catMeta.map(([catKey, catTitle]) => {
    const list = (rep.findings || []).filter((f) => f.category === catKey);
    if (!list.length) return '';
    const itemsHtml = list.slice(0, 25).map((f) => {
      const sevLabel = f.severity === 'high' ? 'HIGH' : (f.severity === 'medium' ? 'MED' : 'INFO');
      const cropHtml = f.cropDataUri && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(f.cropDataUri)
        ? `<img class="allo-ocr-crop" src="${f.cropDataUri}" alt="${escHtml(`Original scan crop for ${f.code}${f.pageNum ? ` on page ${f.pageNum}` : ''}`)}">`
        : '';
      return `<li><strong>[${sevLabel}] <code>${escHtml(f.code)}</code>:</strong> ${escHtml(f.detail)}${cropHtml}</li>`;
    }).join('\n');
    return `<details${openByDefault}>
  <summary>${escHtml(catTitle)} (${list.length})</summary>
  <ul>${itemsHtml}</ul>
</details>`;
  }).filter(Boolean).join('\n');

  const titleHtml = headingTag === 'p'
    ? '<p class="allo-ocr-title">Pre-Human OCR QA Spot-Check Panel</p>'
    : `<${headingTag}>Pre-Human OCR QA Spot-Check Panel</${headingTag}>`;
  const styleBlock = includeStyle ? `<style data-allo-ocr-qa-css="1"${chromeAttr}>${OCR_PANEL_CSS}</style>\n` : '';
  return `${styleBlock}<section data-allo-ocr-qa="1"${chromeAttr} class="${isClean ? 'allo-ocr-clean' : 'allo-ocr-flagged'}" role="region" aria-label="Pre-Human OCR Quality Assurance Spot-Check Panel">
  ${titleHtml}
  <p class="allo-ocr-notice">${escHtml(rep.honestyNotice || HONESTY_NOTICE)}</p>
  <div class="allo-ocr-badges">
    <span class="allo-ocr-badge ${rep.highCount > 0 ? 'high' : 'ok'}">${rep.highCount} High-Priority</span>
    <span class="allo-ocr-badge ${rep.mediumCount > 0 ? 'med' : 'ok'}">${rep.mediumCount} Medium</span>
    <span class="allo-ocr-badge">${rep.totalFlags} Total Flag(s)</span>
    <span class="allo-ocr-badge">Lang: ${escHtml(rep.lang || 'en')}</span>
  </div>
  ${isClean ? '<p style="margin:0;font-size:.86rem;color:#134e4a">No automated high-stakes entity, weekday-date, table-shift, or OCR confusion flags detected. Standard human proofreading still applies.</p>' : groupsHtml}
</section>`;
}

function stripOcrPreReviewPanel(html) {
  return String(html || '')
    .replace(/\n?<style\b[^>]*data-allo-ocr-qa-css="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '')
    .replace(/\n?<section\b[^>]*data-allo-ocr-qa="1"[^>]*>[\s\S]*?<\/section>\n?/gi, '');
}

function injectOcrPreReviewPanel(html, report, opts = {}) {
  let out = stripOcrPreReviewPanel(html);
  const isReviewCopyChrome = /data-allo-review-chrome\s*=\s*["']1["']/i.test(out);
  const mainMatch = /<main\b[^>]*>/i.exec(out);

  if (isReviewCopyChrome && mainMatch) {
    // Keep review chrome outside <main> so SHA-256 content digests stay pure and
    // "Save reviewed copy" automatically strips [data-allo-review-chrome="1"].
    const panel = renderOcrPreReviewPanelHtml(report, { ...opts, headingTag: 'p', reviewChrome: true });
    const pos = mainMatch.index;
    return out.slice(0, pos).replace(/\n$/, '') + '\n' + panel + '\n' + out.slice(pos);
  }

  const panel = renderOcrPreReviewPanelHtml(report, opts);
  if (mainMatch) {
    const afterMain = mainMatch.index + mainMatch[0].length;
    const tail = out.slice(afterMain);
    // Preserve WCAG heading order (H1 before H2): insert after leading <header>...</header> or </h1> inside <main>.
    const headerMatch = /^\s*<header\b[^>]*>[\s\S]*?<\/header>/i.exec(tail);
    const h1Match = !headerMatch ? /^[\s\S]{0,600}?<\/h1>/i.exec(tail) : null;
    const offset = headerMatch ? headerMatch[0].length : (h1Match ? h1Match[0].length : 0);
    const pos = afterMain + offset;
    return out.slice(0, pos) + '\n' + panel + '\n' + out.slice(pos).replace(/^\n/, '');
  }
  const bodyMatch = /<body\b[^>]*>/i.exec(out);
  if (bodyMatch) {
    const pos = bodyMatch.index + bodyMatch[0].length;
    return out.slice(0, pos) + '\n' + panel + '\n' + out.slice(pos).replace(/^\n/, '');
  }
  return panel + '\n' + out;
}

module.exports = {
  OCR_QA_SCHEMA,
  HONESTY_NOTICE,
  OCR_PANEL_CSS,
  analyzeOcrPreReview,
  validateHighStakesEntities,
  analyzeTableGeometry,
  lintScriptAndOcrTokens,
  analyzeTesseractTsvAndCrops,
  parseTesseractTsv,
  decodePngRgba,
  encodePngRgba,
  cropDecodedPngToDataUri,
  detectUnmaskedInkRegions,
  renderOcrPreReviewPanelHtml,
  stripOcrPreReviewPanel,
  injectOcrPreReviewPanel,
  htmlToPlainText,
};
