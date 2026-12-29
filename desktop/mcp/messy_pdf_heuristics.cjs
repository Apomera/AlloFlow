'use strict';

/**
 * AlloFlow Messy-PDF Heuristics — Zero-Dependency Deterministic Utilities (Wave 23).
 *
 * Extracted from verified Waves 1–22 real-world remediation catches across
 * PPS (990 docs), USM (358 docs), FPPS (51 docs), Iris (24 docs), MECDHH (70 docs),
 * and Federal/Multilingual Corpus (13 docs).
 *
 * Honesty & Scope: Heuristics assist extraction, pre-print normalization, and triage;
 * they NEVER fabricate missing text/alt descriptions or certify conformance.
 */

const CALENDAR_WEEKDAY_RE = /^(?:(?:S|M|T|W|Th|F)\s+){4,}(?:S|M|T|W|Th|F)$/i;
const SNELLEN_EXACT_SET = new Set([
  'E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P', 'F E L O P Z D', 'D E F P O T E C',
]);
const SPACED_RUN_RE = /\b(?:[A-Za-z][ \t]){3,}[A-Za-z]\b/g;
const FAUX_BOLD_RUN_RE = /\b([A-Za-z])\1{3,}\b/g;
const FAUX_BOLD_TOKEN_RE = /([A-Za-z])\1{3,}/g;
const PDF_UA_FIGURE_CSS_MARKER = 'data-allo-figure-print-css="1"';
const PDF_UA_FIGURE_CSS =
  `<style ${PDF_UA_FIGURE_CSS_MARKER}>@media print{` +
  'figure{break-inside:avoid;page-break-inside:avoid}' +
  'figure img{max-height:7.2in;width:auto;max-width:100%;display:block;margin:0 auto}' +
  'thead{display:table-row-group}' +
  '}</style>';

function isCalendarWeekdayRun(phrase) {
  const norm = String(phrase || '').trim().replace(/\s+/g, ' ');
  return norm === 'M T W T F' || norm === 'S M T W T F S' || CALENDAR_WEEKDAY_RE.test(norm);
}

function isSnellenEyeChartLine(phrase) {
  const norm = String(phrase || '').trim().replace(/\s+/g, ' ').toUpperCase();
  return SNELLEN_EXACT_SET.has(norm);
}

function collapseSpacedToken(run) {
  const letters = run.split(/\s+/);
  // Split "N S B A C o d e" -> "NSBA Code" (2+ uppercase single letters followed by Upper + lowercase tail)
  let upperPrefix = 0;
  while (upperPrefix < letters.length && /^[A-Z]$/.test(letters[upperPrefix])) {
    upperPrefix++;
  }
  if (upperPrefix >= 3 && upperPrefix < letters.length && /^[a-z]$/.test(letters[upperPrefix])) {
    return letters.slice(0, upperPrefix - 1).join('') + ' ' + letters.slice(upperPrefix - 1).join('');
  }
  return letters.join('');
}

/**
 * Repairs faux-bold stacked runs ("BBBB EEEE LLLL" -> "BELL") and spaced-letter kerning
 * ("D E E R I N G" -> "DEERING", "N S B A C o d e" -> "NSBA Code") while preserving
 * calendar weekday rows ("M T W T F"), Snellen eye-chart lines ("L P E D"), and dates/times.
 */
function repairKerningAndFauxBold(text, opts = {}) {
  const preserveEyeChart = opts.preserveEyeChart !== false;
  const input = String(text || '');
  if (!input) return '';

  return input
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      if (isCalendarWeekdayRun(trimmed)) return line;
      if (preserveEyeChart && (isSnellenEyeChartLine(trimmed) || opts.inEyeChart === true)) {
        return line;
      }

      // 1. Collapse faux-bold stacked tokens ("BBBB EEEE LLLL" -> "BELL")
      let out = line.replace(FAUX_BOLD_RUN_RE, (m, ch) => {
        // Guard against genuine Roman numerals or common acronyms (never 4+ same chars in real English)
        return ch;
      });
      // Also collapse stacked repeated letters inside mixed tokens like "BBBBELLLL" -> "BELL"
      // only when the token contains at least 2 distinct 4+-repeat blocks.
      out = out.replace(/\S+/g, (tok) => {
        const blocks = tok.match(FAUX_BOLD_TOKEN_RE);
        if (blocks && blocks.length >= 2) {
          return tok.replace(FAUX_BOLD_TOKEN_RE, '$1');
        }
        return tok;
      });

      // 2. Collapse spaced-letter words ("D E E R I N G" -> "DEERING", "N S B A C o d e" -> "NSBA Code")
      out = out.replace(SPACED_RUN_RE, (match) => {
        if (isCalendarWeekdayRun(match)) return match;
        if (preserveEyeChart && isSnellenEyeChartLine(match)) return match;
        return collapseSpacedToken(match);
      });

      // Normalize repeated horizontal spaces inside repaired prose while keeping leading indent trimmed
      return out.replace(/[ \t]{2,}/g, ' ').trim();
    })
    .join('\n');
}

/**
 * Identifies flattened Board policy headings and metadata lines without altering wording.
 */
function detectPolicyHeadings(linesInput) {
  const lines = Array.isArray(linesInput) ? linesInput : String(linesInput || '').split(/\r?\n/);
  const found = [];

  for (let i = 0; i < lines.length; i++) {
    const text = String(lines[i] || '').trim();
    if (!text || text.length < 3 || text.length > 140) continue;

    if (/^(?:Adopted|Revised|Reviewed(?:\s+by\s+Committee)?|Legal Reference|Cross Reference)\s*:/i.test(text)) {
      found.push({ lineIndex: i, text, level: null, kind: 'metadata', isMetadata: true });
      continue;
    }
    if (/^NEPN\/NSBA\s+CODE\s*:/i.test(text)) {
      found.push({ lineIndex: i, text, level: 2, kind: 'code', isMetadata: false });
      continue;
    }
    if (/^(?:I|II|III|IV|V|VI|VII|VIII|IX|X)\.\s+[A-Z]/.test(text) && text.length <= 96 && !/[.!?]$/.test(text)) {
      found.push({ lineIndex: i, text, level: 2, kind: 'section_roman', isMetadata: false });
      continue;
    }
    if (/^[A-Z]\.\s+[A-Z]/.test(text) && text.length <= 96 && !/[.!?]$/.test(text)) {
      found.push({ lineIndex: i, text, level: 2, kind: 'section_letter', isMetadata: false });
      continue;
    }
    const alpha = text.replace(/[^A-Za-z]/g, '');
    if (
      text.length >= 4 &&
      text.length <= 90 &&
      alpha.length >= 4 &&
      alpha === alpha.toUpperCase() &&
      !/\.\s/.test(text) &&
      !/^\d/.test(text) &&
      !/^PAGE\s+\d+/i.test(text)
    ) {
      found.push({ lineIndex: i, text, level: 2, kind: 'all_caps_title', isMetadata: false });
    }
  }
  return found;
}

/**
 * Strips empty decorative border-only tables (like Iris raw pdfplumber hits) and fills
 * empty <td></td> cells with &#160; so Chromium never omits PDF /TD struct elements
 * (prevents ISO 14289-2 8.2.5.26 test 4 irregular table failures).
 */
function normalizeTableForPdfUa(html) {
  let removedEmptyTables = 0;
  let filledEmptyCells = 0;
  const src = String(html || '');

  // Depth-tracking balanced top-level <table> walker so nested tables are never truncated.
  const tokenRe = /<(\/?)table\b[^>]*>/gi;
  let out = '';
  let lastPos = 0;
  let depth = 0;
  let tableStart = -1;
  let m;
  while ((m = tokenRe.exec(src)) !== null) {
    const isClose = m[1] === '/';
    if (!isClose) {
      if (depth === 0) tableStart = m.index;
      depth += 1;
    } else if (depth > 0) {
      depth -= 1;
      if (depth === 0 && tableStart >= 0) {
        const tableEnd = tokenRe.lastIndex;
        const tableHtml = src.slice(tableStart, tableEnd);
        out += src.slice(lastPos, tableStart);
        const hasMediaOrControls = /<(?:img|svg|math|input|select|textarea|canvas)\b/i.test(tableHtml);
        const visible = tableHtml
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
          .replace(/\s+/g, '')
          .trim();
        if (!hasMediaOrControls && visible.length === 0) {
          removedEmptyTables++;
        } else {
          out += tableHtml;
        }
        lastPos = tableEnd;
        tableStart = -1;
      }
    }
  }
  out += src.slice(lastPos);

  // Replace empty <td>...</td> and <th>...</th> (whitespace or empty only) with &#160; preserving attributes
  out = out.replace(/<(td|th)(\b[^>]*)>([\s]*)<\/\1>/gi, (_m, tag, attrs) => {
    filledEmptyCells++;
    return `<${tag}${attrs}>&#160;</${tag}>`;
  });

  return { html: out, removedEmptyTables, filledEmptyCells };
}

/**
 * Idempotently injects print CSS keeping <figure> elements single-page (max-height:7.2in on img)
 * and preventing Chromium multi-page figure-border splits that trigger ISO 14289-2 8.2.5.28.2 test 1.
 */
function ensureFigureSinglePageCss(html) {
  const src = String(html || '');
  if (src.includes(PDF_UA_FIGURE_CSS_MARKER)) return src;
  if (/<\/head>/i.test(src)) {
    return src.replace(/<\/head>/i, () => `${PDF_UA_FIGURE_CSS}\n</head>`);
  }
  return `${PDF_UA_FIGURE_CSS}\n${src}`;
}

/**
 * Classifies a PDF from extracted sample text, image count, and page count to catch
 * broken /ToUnicode CMaps (CID/null-byte streams like Hebrew UDHR), pure-image scans,
 * and severe kerning-garbled text layers honestly before choosing an extraction route.
 */
function detectGarbledOrScannedPdf(sampleText, imageCount = 0, pageCount = 1) {
  const text = String(sampleText || '');
  const pages = Math.max(1, Number(pageCount) || 1);
  const images = Math.max(0, Number(imageCount) || 0);
  const totalLen = text.length;
  const nonWsLen = text.replace(/\s+/g, '').length;

  let controlCount = 0;
  let nullBytes = 0;
  let replacementChars = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 0) nullBytes++;
    if (code === 0xfffd) replacementChars++;
    if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
      controlCount++;
    }
  }
  const cidTokens = (text.match(/\(cid:\d+\)/g) || []).length;
  const puaGlyphCount = (text.match(/[\uF020-\uF0FF]/g) || []).length;
  const ocrGibberishMatches = text.match(/(?:([a-zA-Z])\1{7,}|[iIl1uvn]{14,})/g) || [];
  const ocrGibberishHits = ocrGibberishMatches.length;
  const controlRatio = totalLen > 0 ? +(controlCount / totalLen).toFixed(4) : 0;

  if (controlRatio > 0.05 || cidTokens >= 5 || (nullBytes >= 3 && totalLen > 0 && replacementChars + controlCount > 2)) {
    return {
      kind: 'broken_cmap_cid',
      needsOcr: true,
      needsDeKerning: false,
      recommendedRoute: 'ocr_or_vision',
      controlRatio,
      cidTokens,
      puaGlyphCount,
      ocrGibberishHits,
      nullBytes,
      nonWsChars: nonWsLen,
      pages,
      images,
      note: 'Broken /ToUnicode CMap or CID glyph stream detected. Route to OCR or vision transcription after confirming target script/language; do not trust raw text extraction.',
    };
  }

  if (images >= Math.max(1, Math.floor(pages * 0.5)) && nonWsLen < Math.max(80, pages * 40)) {
    return {
      kind: 'scanned_image_pdf',
      needsOcr: true,
      needsDeKerning: false,
      recommendedRoute: 'ocr_or_vision',
      controlRatio,
      cidTokens,
      puaGlyphCount,
      ocrGibberishHits,
      nullBytes,
      nonWsChars: nonWsLen,
      pages,
      images,
      note: 'Image-only or near-zero text layer detected. Route to OCR or vision transcription after confirming source language/script; never fabricate missing text.',
    };
  }

  if (nonWsLen === 0 && images === 0) {
    return {
      kind: 'outlined_vector_pdf',
      needsOcr: true,
      needsDeKerning: false,
      recommendedRoute: 'ocr_or_vision',
      controlRatio,
      cidTokens,
      puaGlyphCount,
      ocrGibberishHits,
      nullBytes,
      nonWsChars: nonWsLen,
      pages,
      images,
      note: 'Zero extractable text and zero embedded raster images detected (likely vector-outlined glyphs/paths). Route to rendered-page OCR or vision transcription; never treat as usable born-digital text.',
    };
  }

  const spacedMatches = (text.match(SPACED_RUN_RE) || []).filter(
    (s) => !isCalendarWeekdayRun(s) && !isSnellenEyeChartLine(s)
  );
  const spacedLetterCount = spacedMatches.reduce((sum, s) => sum + s.replace(/\s+/g, '').length, 0);
  if (spacedMatches.length >= 10 || spacedLetterCount >= 40) {
    return {
      kind: 'kerning_garbled_text_layer',
      needsOcr: false,
      needsDeKerning: true,
      recommendedRoute: 'de_kern_or_visual_verify',
      controlRatio,
      cidTokens,
      puaGlyphCount,
      ocrGibberishHits,
      nullBytes,
      nonWsChars: nonWsLen,
      spacedHits: spacedMatches.length,
      pages,
      images,
      note: 'Heavy spaced-letter kerning/faux-bold artifacts detected. Run repairKerningAndFauxBold() and verify visually against rendered source pages.',
    };
  }

  return {
    kind: 'born_digital_text',
    needsOcr: false,
    needsDeKerning: spacedMatches.length > 0,
    recommendedRoute: (puaGlyphCount >= 3 || ocrGibberishHits >= 2) ? 'visual_verify_glyphs' : 'semantic_extract',
    controlRatio,
    cidTokens,
    puaGlyphCount,
    ocrGibberishHits,
    nullBytes,
    nonWsChars: nonWsLen,
    spacedHits: spacedMatches.length,
    pages,
    images,
    note: (puaGlyphCount >= 3 || ocrGibberishHits >= 2)
      ? 'Text layer contains Private-Use-Area (Wingdings/Symbol) glyphs or repeated-character OCR gibberish; review and normalize before publishing.'
      : 'Usable embedded text layer detected. Advisory heuristic only; human QA remains required.',
  };
}

module.exports = {
  repairKerningAndFauxBold,
  detectPolicyHeadings,
  normalizeTableForPdfUa,
  ensureFigureSinglePageCss,
  detectGarbledOrScannedPdf,
  isCalendarWeekdayRun,
  isSnellenEyeChartLine,
};
