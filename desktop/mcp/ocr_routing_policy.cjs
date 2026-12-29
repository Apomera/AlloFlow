'use strict';

/**
 * AlloFlow Messy-PDF Extraction & Non-Latin OCR Escalation Router (Wave 23).
 *
 * Zero external dependencies. Deterministic, fail-closed routing that pairs with
 * `desktop/mcp/messy_pdf_heuristics.cjs` to separate born-digital extraction,
 * kerning/faux-bold repair, table-preserving extraction, broken-CMap CID streams,
 * and pure-image scans before invoking any local OCR engine or asking a human
 * to approve external vision transcription.
 *
 * Honesty & Privacy Invariants:
 * - Never fabricates missing OCR text.
 * - Never claims WCAG 2.2 AA or PDF/UA conformance (`complianceClaim: false`).
 * - Never allows external vision when `containsStudentRecords === true` or
 *   `allowExternalVision !== true` (fail-closed by default).
 * - Honestly discloses languages with no upstream Tesseract traineddata pack
 *   (`so`, `ach`, `ln`, `rw`) instead of silently substituting English.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const {
  isCalendarWeekdayRun,
  isSnellenEyeChartLine,
} = require('./messy_pdf_heuristics.cjs');
const {
  resolveOcrTessdataPack,
  listAvailableOcrPacks,
} = require('./ocr_tessdata_manager.cjs');

const SPACED_RUN_RE = /\b(?:[A-Za-z][ \t]){3,}[A-Za-z]\b/g;
const FAUX_BOLD_RUN_RE = /\b([A-Za-z])\1{3,}\b/g;
const FAUX_BOLD_TOKEN_RE = /([A-Za-z])\1{3,}/g;
const CID_TOKEN_RE = /\(cid:\d+\)/g;
const BCP47_RE = /^([a-z]{2,3})(?:-[a-z0-9]{2,8})*$/;
const TESS_CODE_RE = /^[a-z]{3}(?:_[a-z]+)?$/;
const TRAINEDDATA_FILE_RE = /^([a-z]{3}(?:_[a-z]+)?)\.traineddata(?:\.gz)?$/i;

/**
 * Exact 10 Tesseract language packs installed in
 * `services/alloflow-remote-mcp/runner/Dockerfile` (node:24-bookworm-slim).
 * (Wave 26 added `fas` Persian, `khm` Khmer, and `vie` Vietnamese.)
 */
const CONTAINER_TESSERACT_LANGS = Object.freeze([
  'eng',
  'spa',
  'ara',
  'heb',
  'fas',
  'urd',
  'fra',
  'por',
  'khm',
  'vie',
]);

const CONTAINER_LANG_SET = new Set(CONTAINER_TESSERACT_LANGS);

/**
 * Canonical BCP-47 / ISO-639 -> Tesseract traineddata mapping.
 * Languages without an upstream Tesseract traineddata pack are explicitly
 * marked `NO_UPSTREAM_TESSERACT_PACK` with `tesseract: null`.
 */
const LANG_TO_TESSERACT = Object.freeze({
  en: Object.freeze({ tag: 'en', tesseract: 'eng', status: 'SUPPORTED', script: 'Latn', dir: 'ltr', label: 'English', containerPackInstalled: true }),
  es: Object.freeze({ tag: 'es', tesseract: 'spa', status: 'SUPPORTED', script: 'Latn', dir: 'ltr', label: 'Spanish', containerPackInstalled: true }),
  ar: Object.freeze({ tag: 'ar', tesseract: 'ara', status: 'SUPPORTED', script: 'Arab', dir: 'rtl', label: 'Arabic', containerPackInstalled: true }),
  he: Object.freeze({ tag: 'he', tesseract: 'heb', status: 'SUPPORTED', script: 'Hebr', dir: 'rtl', label: 'Hebrew', containerPackInstalled: true }),
  fa: Object.freeze({ tag: 'fa', tesseract: 'fas', status: 'SUPPORTED', script: 'Arab', dir: 'rtl', label: 'Persian (Farsi)', containerPackInstalled: true }),
  ur: Object.freeze({ tag: 'ur', tesseract: 'urd', status: 'SUPPORTED', script: 'Arab', dir: 'rtl', label: 'Urdu', containerPackInstalled: true }),
  fr: Object.freeze({ tag: 'fr', tesseract: 'fra', status: 'SUPPORTED', script: 'Latn', dir: 'ltr', label: 'French', containerPackInstalled: true }),
  pt: Object.freeze({ tag: 'pt', tesseract: 'por', status: 'SUPPORTED', script: 'Latn', dir: 'ltr', label: 'Portuguese', containerPackInstalled: true }),
  km: Object.freeze({ tag: 'km', tesseract: 'khm', status: 'SUPPORTED', script: 'Khmr', dir: 'ltr', label: 'Khmer', containerPackInstalled: true }),
  vi: Object.freeze({ tag: 'vi', tesseract: 'vie', status: 'SUPPORTED', script: 'Latn', dir: 'ltr', label: 'Vietnamese', containerPackInstalled: true }),
  so: Object.freeze({ tag: 'so', tesseract: null, status: 'NO_UPSTREAM_TESSERACT_PACK', script: 'Latn', dir: 'ltr', label: 'Somali', containerPackInstalled: false }),
  ach: Object.freeze({ tag: 'ach', tesseract: null, status: 'NO_UPSTREAM_TESSERACT_PACK', script: 'Latn', dir: 'ltr', label: 'Acholi', containerPackInstalled: false }),
  ln: Object.freeze({ tag: 'ln', tesseract: null, status: 'NO_UPSTREAM_TESSERACT_PACK', script: 'Latn', dir: 'ltr', label: 'Lingala', containerPackInstalled: false }),
  rw: Object.freeze({ tag: 'rw', tesseract: null, status: 'NO_UPSTREAM_TESSERACT_PACK', script: 'Latn', dir: 'ltr', label: 'Kinyarwanda', containerPackInstalled: false }),
});

/** Legacy ISO-639-1 aliases accepted without silently altering meaning. */
const LEGACY_LANG_ALIASES = Object.freeze({
  iw: 'he',
});

/** Unicode script block ranges used only as non-Latin CMap/scan diagnostics. */
const SCRIPT_UNICODE_RANGES = Object.freeze({
  Hebr: /[\u0590-\u05FF]/g,
  Arab: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g,
  Khmr: /[\u1780-\u17FF]/g,
});

const PAGE_CLASSIFICATIONS = Object.freeze([
  'BROKEN_CMAP_CID',
  'PURE_IMAGE_SCAN',
  'OUTLINED_VECTOR_GRAPHICS',
  'KERNING_FAUX_BOLD',
  'TABLE_HEAVY_DIGITAL',
  'BORN_DIGITAL_CLEAN',
]);

const PAGE_CLASSIFICATION_SET = new Set(PAGE_CLASSIFICATIONS);

function toNonNegInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n);
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/**
 * Resolves a BCP-47 / ISO-639 language tag to its canonical Tesseract pack record.
 * Never maps unknown or unsupported languages to English.
 */
function resolveTesseractLang(langTag) {
  if (typeof langTag !== 'string' || !langTag.trim()) {
    return {
      inputTag: langTag == null ? '' : String(langTag),
      normalizedTag: '',
      primarySubtag: '',
      tesseract: null,
      status: 'LANGUAGE_UNDETERMINED',
      script: null,
      dir: 'ltr',
      label: null,
      containerPackInstalled: false,
    };
  }

  const normalizedTag = langTag.trim().toLowerCase().replace(/_/g, '-');
  const match = normalizedTag.match(BCP47_RE);
  if (!match) {
    return {
      inputTag: langTag,
      normalizedTag,
      primarySubtag: '',
      tesseract: null,
      status: 'UNKNOWN_LANGUAGE',
      script: null,
      dir: 'ltr',
      label: null,
      containerPackInstalled: false,
    };
  }

  let primarySubtag = match[1];
  if (hasOwn(LEGACY_LANG_ALIASES, primarySubtag)) {
    primarySubtag = LEGACY_LANG_ALIASES[primarySubtag];
  }

  if (hasOwn(LANG_TO_TESSERACT, primarySubtag)) {
    const entry = LANG_TO_TESSERACT[primarySubtag];
    return {
      inputTag: langTag,
      normalizedTag,
      primarySubtag,
      ...entry,
    };
  }

  return {
    inputTag: langTag,
    normalizedTag,
    primarySubtag,
    tesseract: null,
    status: 'UNKNOWN_LANGUAGE',
    script: null,
    dir: 'ltr',
    label: null,
    containerPackInstalled: false,
  };
}

function normalizeScriptHint(scriptHint) {
  if (typeof scriptHint !== 'string' || !scriptHint.trim()) return null;
  const raw = scriptHint.trim();
  const key = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
  if (hasOwn(SCRIPT_UNICODE_RANGES, key)) return key;
  // Also accept BCP-47 hints such as 'he', 'fa', 'ur', 'ar', 'km'
  const lang = resolveTesseractLang(raw);
  if (lang.script && hasOwn(SCRIPT_UNICODE_RANGES, lang.script)) return lang.script;
  return raw;
}

function countTextMetrics(text, scriptHint) {
  const src = String(text || '');
  let controlCount = 0;
  let nullBytes = 0;
  let replacementCount = 0;

  for (let i = 0; i < src.length; i++) {
    const code = src.charCodeAt(i);
    if (code === 0) nullBytes++;
    if (code === 0xfffd) replacementCount++;
    if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
      controlCount++;
    }
  }

  const cidTokens = (src.match(CID_TOKEN_RE) || []).length;
  const nonWsChars = src.replace(/\s+/g, '').length;

  let spacedRunCount = 0;
  let spacedLetters = 0;
  let fauxBoldRuns = 0;
  let fauxBoldLetters = 0;
  for (const line of src.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || isCalendarWeekdayRun(trimmed) || isSnellenEyeChartLine(trimmed)) continue;

    const lineSpaced = (line.match(SPACED_RUN_RE) || []).filter(
      (s) => !isCalendarWeekdayRun(s) && !isSnellenEyeChartLine(s)
    );
    spacedRunCount += lineSpaced.length;
    spacedLetters += lineSpaced.reduce((sum, s) => sum + s.replace(/[ \t]+/g, '').length, 0);

    const standalone = trimmed.match(FAUX_BOLD_RUN_RE) || [];
    fauxBoldRuns += standalone.length;
    fauxBoldLetters += standalone.reduce((sum, s) => sum + s.length, 0);
    for (const tok of trimmed.split(/\s+/)) {
      if (/^[A-Za-z]{4,}$/.test(tok) && new Set(tok.toLowerCase()).size === 1) continue; // counted above
      const blocks = tok.match(FAUX_BOLD_TOKEN_RE);
      if (blocks && blocks.length >= 2) {
        fauxBoldRuns += blocks.length;
        fauxBoldLetters += blocks.reduce((sum, s) => sum + s.length, 0);
      }
    }
  }

  let expectedScriptChars = null;
  if (scriptHint && hasOwn(SCRIPT_UNICODE_RANGES, scriptHint)) {
    const matches = src.match(SCRIPT_UNICODE_RANGES[scriptHint]);
    expectedScriptChars = matches ? matches.length : 0;
  }

  return {
    textLength: src.length,
    nonWsChars,
    controlCount,
    nullBytes,
    replacementCount,
    cidTokens,
    spacedRunCount,
    spacedLetters,
    fauxBoldRuns,
    fauxBoldLetters,
    expectedScriptChars,
  };
}

/**
 * Detects structural Unicode glyph-order corruption commonly emitted by PDF
 * text extractors (`pdfplumber` / `pypdf`) on:
 *   - Reversed RTL Arabic streams (e.g., PPS #532: `ةكراشملا`, `ءيش يأ`, `تاودأ`,
 *     leading tanween/alef maqsura, `:لا`)
 *   - Corrupted legacy Khmer streams (e.g., PPS #535: `បង្ាាំង`, `វាដាំណ ើរការ`,
 *     whitespace before dependent vowel signs, orphan/vowel-followed coeng U+17D2)
 *
 * Pure structural Unicode rules — zero wordlist hacks, zero fabricated text.
 */
function detectNonLatinGlyphCorruption(text, scriptHint = null) {
  const src = String(text || '');
  if (!src.trim()) {
    return { issue: null, rescueRoute: null, evidence: {} };
  }

  const normalizedHint = normalizeScriptHint(scriptHint);
  const arabMatches = src.match(SCRIPT_UNICODE_RANGES.Arab) || [];
  const khmrMatches = src.match(SCRIPT_UNICODE_RANGES.Khmr) || [];

  // 1. Arabic reversed visual-order check (structural impossibilities in logical Arabic)
  if (arabMatches.length >= 4 || normalizedHint === 'Arab') {
    const taMarbutaStart = (src.match(/(?:^|[\s:.,!?؟()\[\]«»"'\-])ة[\u0621-\u064A]/g) || []).length;
    const alefMaqsuraStart = (src.match(/(?:^|[\s:.,!?؟()\[\]«»"'\-])ى[\u0621-\u064A]/g) || []).length;
    const leadingDiacritic = (src.match(/(?:^|[\s:.,!?؟()\[\]«»"'\-])[\u064B-\u0652][\u0621-\u064A]/g) || []).length;
    const isolatedHamzaStart = (src.match(/(?:^|[\s:.,!?؟()\[\]«»"'\-])ء[\u0621-\u064A]/g) || []).length;
    const colonLamAlef = (src.match(/:لا(?:\s|$)/g) || []).length;
    const totalArabSignals =
      taMarbutaStart + alefMaqsuraStart + leadingDiacritic + isolatedHamzaStart + colonLamAlef;

    if (
      taMarbutaStart >= 1 ||
      alefMaqsuraStart >= 1 ||
      leadingDiacritic >= 1 ||
      isolatedHamzaStart >= 2 ||
      (isolatedHamzaStart >= 1 && colonLamAlef >= 1) ||
      totalArabSignals >= 2
    ) {
      return {
        issue: 'REVERSED_RTL_GLYPH_ORDER',
        rescueRoute: 'raster_ocr_or_zero_retention_vision_rtl',
        evidence: {
          arabicChars: arabMatches.length,
          taMarbutaStart,
          alefMaqsuraStart,
          leadingDiacritic,
          isolatedHamzaStart,
          colonLamAlef,
        },
      };
    }
  }

  // 2. Khmer legacy glyph-order / broken shaping check (structural Khmer grammar violations)
  if (khmrMatches.length >= 4 || normalizedHint === 'Khmr') {
    const spaceBeforeDependent = (src.match(/[ \t][\u17B6-\u17D3]/g) || []).length;
    const coengBeforeVowel = (src.match(/\u17D2[\u17B6-\u17C5]/g) || []).length;
    const orphanCoeng = (src.match(/\u17D2(?:[ \t\r\n]|$|[^\u1780-\u17A2\u17B6-\u17C5])/g) || []).length;
    const doubledVowel = (src.match(/([\u17B6-\u17C5])\1/g) || []).length;
    const totalKhmrSignals =
      spaceBeforeDependent + coengBeforeVowel + orphanCoeng + doubledVowel;

    if (
      coengBeforeVowel >= 1 ||
      spaceBeforeDependent >= 1 ||
      orphanCoeng >= 1 ||
      doubledVowel >= 1 ||
      totalKhmrSignals >= 2
    ) {
      return {
        issue: 'CORRUPTED_KHMER_GLYPHS',
        rescueRoute: 'raster_ocr_or_zero_retention_vision_khm',
        evidence: {
          khmerChars: khmrMatches.length,
          spaceBeforeDependent,
          coengBeforeVowel,
          orphanCoeng,
          doubledVowel,
        },
      };
    }
  }

  return { issue: null, rescueRoute: null, evidence: {} };
}

const LEGACY_NON_UNICODE_FONT_RE = /(?:^|[\s+/\\])(?:Limon|Khmer[A-Za-z0-9_-]*S\d|ABC(?:[-_\s]?(?:Khmer|Zero|Serif|Sans|Text|Bold|Italic|\d+))?(?=$|[\s\-_+/\\]))/i;
const EMBEDDED_WORD_SUBSET_RE = /___WRD_EMBED_SUB_/i;

/**
 * Deterministic detector for:
 *   1) Corrupted non-Latin Unicode shaping (e.g. Microsoft Word/LeelawadeeUI PDFs
 *      such as PPS #535 emitting U+25CC dotted circles, stray spaces before Khmer/Indic
 *      dependent vowels or coeng U+17D2, orphan ZWJ/ZWNJ clusters, or ___WRD_EMBED_SUB_*
 *      subsets missing /ToUnicode alongside non-Latin text).
 *   2) Legacy non-Unicode font encodings (e.g. Limon / ABC / KhmerS1-S9 ASCII-mapped
 *      fonts, explicitly excluding Word's random 6-letter `ABCDEE+` subset prefix).
 *
 * Routes strictly to offline `local_tesseract_ocr` (or `legacy_font_transcode_or_local_ocr`)
 * with `mandatoryHumanProofread: true` and `externalEgressAllowed: false`.
 */
function detectCorruptedNonLatinShaping(text, fontDiagnostics = null) {
  const src = String(text || '');
  const khmrCount = (src.match(/[\u1780-\u17FF]/g) || []).length;
  const indicCount = (src.match(/[\u0900-\u0DFF]/g) || []).length;
  const arabCount = (src.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
  const nonLatinCount = khmrCount + indicCount + arabCount;

  const dottedCircleCount = (src.match(/\u25CC/g) || []).length;
  const spaceBeforeDependent = (src.match(/[ \t](?:[\u17B4-\u17D3]|[\u0900-\u0903\u093A-\u094F])/g) || []).length;
  const orphanJoinerCount = (src.match(/[\u200C\u200D]{2,}|(?:^|[\s])[\u200C\u200D]|[\u200C\u200D](?:[\s]|$)/g) || []).length;
  const coengBeforeVowel = (src.match(/\u17D2[\u17B6-\u17C5]/g) || []).length;
  const orphanCoeng = (src.match(/\u17D2(?:[ \t\r\n]|$|[^\u1780-\u17A2\u17B6-\u17C5])/g) || []).length;
  const doubledVowel = (src.match(/([\u17B6-\u17C5])\1/g) || []).length;

  const fonts = Array.isArray(fontDiagnostics) ? fontDiagnostics : [];
  const legacyNonUnicodeFonts = [];
  const embeddedSubsetNoToUnicode = [];
  for (const item of fonts) {
    const rawName = typeof item === 'string'
      ? item
      : String((item && (item.baseFont || item.name)) || '');
    const hasToUnicode = typeof item === 'object' && item !== null ? item.hasToUnicode : undefined;
    if (!rawName) continue;
    // Strip leading PDF slash and check Word random 6-letter prefix (`ABCDEE+`) carefully
    const cleanName = rawName.replace(/^\/+/, '');
    const withoutSubsetPrefix = cleanName.replace(/^[A-Z]{6}\+/, '');
    if (LEGACY_NON_UNICODE_FONT_RE.test(withoutSubsetPrefix)) {
      legacyNonUnicodeFonts.push(cleanName);
    }
    if (EMBEDDED_WORD_SUBSET_RE.test(cleanName) && hasToUnicode === false) {
      embeddedSubsetNoToUnicode.push(cleanName);
    }
  }

  const shapingSignalScore =
    (dottedCircleCount >= 2 || (dottedCircleCount >= 1 && nonLatinCount >= 4) ? 1 : 0)
    + (spaceBeforeDependent >= 1 ? 1 : 0)
    + (orphanJoinerCount >= 1 && (nonLatinCount >= 4 || orphanJoinerCount >= 2) ? 1 : 0)
    + (coengBeforeVowel >= 1 ? 1 : 0)
    + (orphanCoeng >= 1 ? 1 : 0)
    + (doubledVowel >= 1 ? 1 : 0)
    + (embeddedSubsetNoToUnicode.length > 0 && nonLatinCount >= 4 ? 1 : 0);

  const isLegacyFont = legacyNonUnicodeFonts.length > 0;
  const isShapingCorrupt = shapingSignalScore > 0;
  const corrupted = isShapingCorrupt || isLegacyFont;

  let issue = null;
  let rescueRoute = null;
  if (isShapingCorrupt) {
    issue = 'CORRUPTED_NON_LATIN_SHAPING';
    rescueRoute = 'local_tesseract_ocr';
  } else if (isLegacyFont) {
    issue = 'LEGACY_NON_UNICODE_FONT';
    rescueRoute = 'legacy_font_transcode_or_local_ocr';
  }

  return {
    corrupted,
    issue,
    legacyNonUnicodeFont: isLegacyFont,
    rescueRoute,
    mandatoryHumanProofread: corrupted,
    externalEgressAllowed: false,
    evidence: {
      nonLatinCount,
      khmerChars: khmrCount,
      indicChars: indicCount,
      arabicChars: arabCount,
      dottedCircleCount,
      spaceBeforeDependent,
      orphanJoinerCount,
      coengBeforeVowel,
      orphanCoeng,
      doubledVowel,
      legacyNonUnicodeFonts,
      embeddedSubsetNoToUnicode,
    },
  };
}

/**
 * Deterministically classifies a single PDF page's extraction signals into:
 *   - BROKEN_CMAP_CID
 *   - PURE_IMAGE_SCAN
 *   - KERNING_FAUX_BOLD
 *   - TABLE_HEAVY_DIGITAL
 *   - BORN_DIGITAL_CLEAN
 */
function classifyPdfPageSignals(signals = {}) {
  const input = signals && typeof signals === 'object' ? signals : {};
  const hasTextSample = typeof input.text === 'string' && input.text.length > 0;
  const scriptHint = normalizeScriptHint(input.scriptHint);
  const textStats = countTextMetrics(input.text, scriptHint);
  const glyphCheck = hasTextSample
    ? detectNonLatinGlyphCorruption(input.text, scriptHint)
    : { issue: null, rescueRoute: null, evidence: {} };
  const fontDiagnostics = Array.isArray(input.fontDiagnostics)
    ? input.fontDiagnostics
    : (Array.isArray(input.fonts) ? input.fonts : null);
  const shapingCheck = (hasTextSample || (fontDiagnostics && fontDiagnostics.length > 0))
    ? detectCorruptedNonLatinShaping(input.text, fontDiagnostics)
    : { corrupted: false, issue: null, legacyNonUnicodeFont: false, rescueRoute: null, mandatoryHumanProofread: false, externalEgressAllowed: false, evidence: {} };

  const charCount = Math.max(textStats.textLength, toNonNegInt(input.charCount));
  const controlCharCount = Math.max(textStats.controlCount, toNonNegInt(input.controlCharCount));
  const replacementCharCount = Math.max(textStats.replacementCount, toNonNegInt(input.replacementCharCount));
  const imageCount = toNonNegInt(input.imageCount);
  const tableCount = toNonNegInt(input.tableCount);
  const spacedKerningRuns = Math.max(textStats.spacedRunCount, toNonNegInt(input.spacedKerningRuns));
  const fauxBoldRuns = Math.max(textStats.fauxBoldRuns, toNonNegInt(input.fauxBoldRuns));
  const cidTokenCount = Math.max(textStats.cidTokens, toNonNegInt(input.cidTokenCount));

  // If caller passed metadata-only `charCount` without a `text` string, treat it as non-whitespace count.
  const effectiveNonWsChars = hasTextSample ? textStats.nonWsChars : toNonNegInt(input.charCount);
  const controlRatio = charCount > 0 ? +(controlCharCount / charCount).toFixed(4) : 0;
  const replacementRatio = charCount > 0 ? +(replacementCharCount / charCount).toFixed(4) : 0;
  const spacedCharRatio = effectiveNonWsChars > 0
    ? +((textStats.spacedLetters || spacedKerningRuns * 4) / effectiveNonWsChars).toFixed(4)
    : 0;
  const fauxBoldRatio = effectiveNonWsChars > 0
    ? +((textStats.fauxBoldLetters || fauxBoldRuns * 4) / effectiveNonWsChars).toFixed(4)
    : 0;

  const base = {
    pageNumber: input.pageNumber != null ? toNonNegInt(input.pageNumber) : null,
    charCount,
    nonWsCharCount: effectiveNonWsChars,
    controlCharCount,
    nullByteCount: textStats.nullBytes,
    replacementCharCount,
    cidTokenCount,
    controlRatio,
    replacementRatio,
    imageCount,
    tableCount,
    spacedKerningRuns,
    fauxBoldRuns,
    spacedCharRatio,
    fauxBoldRatio,
    scriptHint,
    expectedScriptChars: textStats.expectedScriptChars,
    glyphOrderIssue: glyphCheck.issue || shapingCheck.issue,
    glyphOrderRescueRoute: glyphCheck.rescueRoute || shapingCheck.rescueRoute,
    glyphOrderEvidence: glyphCheck.issue ? glyphCheck.evidence : (shapingCheck.corrupted ? shapingCheck.evidence : null),
    shapingCheck: shapingCheck.corrupted ? shapingCheck : null,
    mandatoryHumanProofread: Boolean(shapingCheck.mandatoryHumanProofread),
    emptyCellGuard: null,
    blankPage: false,
    advisory: true,
    complianceClaim: false,
    fabricatedText: false,
  };

  // 1. Broken /ToUnicode CMap, CID control/replacement garbage, or reversed/corrupted non-Latin glyph stream
  const missingExpectedScriptWithCorruption =
    textStats.expectedScriptChars === 0 &&
    effectiveNonWsChars >= 10 &&
    (controlCharCount + replacementCharCount) >= 2;

  if (
    glyphCheck.issue ||
    shapingCheck.corrupted ||
    (charCount > 0 && controlCharCount >= 1 && controlRatio > 0.05) ||
    (charCount > 0 && replacementCharCount >= 1 && replacementRatio > 0.05) ||
    replacementCharCount >= 5 ||
    cidTokenCount >= 5 ||
    (textStats.nullBytes >= 3 && charCount > 0 && controlCharCount + replacementCharCount > 2) ||
    missingExpectedScriptWithCorruption
  ) {
    const reason = glyphCheck.issue === 'REVERSED_RTL_GLYPH_ORDER'
      ? 'Reversed Arabic/RTL PDF glyph order detected (e.g., word-initial ta marbuta / alef maqsura / leading diacritic); discard text layer and route to raster OCR or approved zero-retention vision transcription with RTL review.'
      : glyphCheck.issue === 'CORRUPTED_KHMER_GLYPHS'
        ? 'Corrupted legacy Khmer PDF glyph ordering detected (e.g., whitespace before dependent vowel or invalid coeng sequence); discard text layer and route to raster OCR or approved zero-retention vision transcription with native Khmer review.'
        : shapingCheck.issue === 'LEGACY_NON_UNICODE_FONT'
          ? 'Legacy non-Unicode font encoding detected (e.g., Limon/ABC/KhmerS*); route to legacy font transcoding or local offline OCR with mandatory human proofreading.'
          : shapingCheck.issue === 'CORRUPTED_NON_LATIN_SHAPING'
            ? 'Corrupted non-Latin Unicode shaping detected (e.g., U+25CC dotted circles, stray spaces before combining marks, orphan ZWJ/ZWNJ, or embedded Word subset lacking /ToUnicode); route to local offline OCR with mandatory human proofreading.'
            : 'Broken /ToUnicode CMap, CID tokens, control/null bytes (>5%), or replacement characters detected; embedded text must not be trusted.';
    return {
      ...base,
      classification: 'BROKEN_CMAP_CID',
      needsOcr: true,
      needsDeKerning: false,
      needsTablePreservation: tableCount > 0,
      recommendedExtractor: 'ocr_escalation',
      reason,
    };
  }

  // 2. Pure-image or near-zero-text raster scan (including RTL scans with stray Latin headers)
  const nonLatinScriptMissingOnImagePage =
    imageCount > 0 &&
    textStats.expectedScriptChars === 0 &&
    effectiveNonWsChars < 80;

  if (imageCount > 0 && (effectiveNonWsChars < 40 || nonLatinScriptMissingOnImagePage)) {
    return {
      ...base,
      classification: 'PURE_IMAGE_SCAN',
      needsOcr: true,
      needsDeKerning: false,
      needsTablePreservation: tableCount > 0,
      recommendedExtractor: 'ocr_escalation',
      reason: 'Raster page image(s) with zero or near-zero usable embedded text detected; route to OCR escalation after confirming source language.',
    };
  }

  // 2b. Zero-word / near-zero-text outlined-vector print flyers (e.g., typography converted to vector paths
  // or QR-only print posters with imageCount === 0 and charCount === 0): never misclassify as a blank page!
  const vectorPathCount = toNonNegInt(input.vectorPathCount);
  const contentStreamBytes = toNonNegInt(input.contentStreamBytes);
  const hasQrCode = input.hasQrCode === true;
  const hasVectorArtwork = input.hasVectorGraphics === true
    || vectorPathCount >= 25
    || hasQrCode
    || contentStreamBytes >= 2048;
  if (imageCount === 0 && effectiveNonWsChars < 15 && hasVectorArtwork) {
    return {
      ...base,
      classification: 'OUTLINED_VECTOR_GRAPHICS',
      needsOcr: true,
      needsDeKerning: false,
      needsTablePreservation: tableCount > 0,
      recommendedExtractor: 'ocr_escalation',
      vectorFlyerSignals: {
        vectorPathCount,
        contentStreamBytes,
        hasQrCode,
        hasVectorGraphics: input.hasVectorGraphics === true,
      },
      reason: 'Zero-word outlined-vector print artwork' + (hasQrCode ? ' (with QR code)' : '') + ' detected; rasterize and route through the offline OCR confidence gate (>=75% draft / <75% human transcription hold) and verify any QR destination URLs visually.',
    };
  }

  // 3. Heavy non-calendar spaced-letter kerning or stacked faux-bold glyph runs
  if (
    spacedKerningRuns >= 3 ||
    fauxBoldRuns >= 2 ||
    (effectiveNonWsChars > 0 && spacedKerningRuns >= 1 && spacedCharRatio >= 0.08) ||
    (effectiveNonWsChars > 0 && fauxBoldRuns >= 1 && fauxBoldRatio >= 0.08)
  ) {
    return {
      ...base,
      classification: 'KERNING_FAUX_BOLD',
      needsOcr: false,
      needsDeKerning: true,
      needsTablePreservation: tableCount > 0,
      recommendedExtractor: 'semantic_extract_with_dekerning',
      reason: 'High non-calendar spaced-letter kerning or stacked faux-bold glyph ratio detected; apply repairKerningAndFauxBold() and verify visually.',
    };
  }

  // 4. Structured digital table grids requiring table-preservation + &#160; empty-cell guard
  if (tableCount >= 1) {
    return {
      ...base,
      classification: 'TABLE_HEAVY_DIGITAL',
      needsOcr: false,
      needsDeKerning: false,
      needsTablePreservation: true,
      recommendedExtractor: 'table_preserving_extract',
      emptyCellGuard: '&#160;',
      reason: 'Structured digital table(s) detected; use table-preserving extraction and normalize empty <td> cells to &#160; to avoid PDF/UA-2 8.2.5.26 test 4 failures.',
    };
  }

  // 5. Born-digital clean text (or blank page flagged honestly)
  const isBlank = charCount === 0 && imageCount === 0 && tableCount === 0;
  return {
    ...base,
    classification: 'BORN_DIGITAL_CLEAN',
    needsOcr: false,
    needsDeKerning: false,
    needsTablePreservation: false,
    recommendedExtractor: isBlank ? 'manual_verify_blank_page' : 'semantic_extract',
    blankPage: isBlank,
    reason: isBlank
      ? 'No text, images, or tables reported on page; verify whether the source page is intentionally blank.'
      : 'Usable embedded born-digital text layer detected. Advisory heuristic only; human QA remains required.',
  };
}

function normalizeAvailableLangs(list) {
  const out = new Set();
  const raw = Array.isArray(list) ? list : [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const code = item.trim().toLowerCase();
    if (TESS_CODE_RE.test(code)) out.add(code);
  }
  return out;
}

function coercePageClassification(entry, fallbackScriptHint) {
  if (
    entry &&
    typeof entry === 'object' &&
    PAGE_CLASSIFICATION_SET.has(entry.classification)
  ) {
    return entry;
  }
  const merged = entry && typeof entry === 'object'
    ? { scriptHint: entry.scriptHint != null ? entry.scriptHint : fallbackScriptHint, ...entry }
    : {};
  return classifyPdfPageSignals(merged);
}

/**
 * Plans OCR vs. local extraction escalation with fail-closed privacy and
 * missing-pack guarantees.
 *
 * External vision is NEVER permitted when `containsStudentRecords === true`
 * OR `allowExternalVision !== true`.
 */
function planOcrEscalation(docSignals = {}, options = {}) {
  const doc = docSignals && typeof docSignals === 'object' ? docSignals : {};
  const opts = options && typeof options === 'object' ? options : {};

  const availableLocalTesseractLangs = Array.isArray(opts.availableLocalTesseractLangs)
    ? opts.availableLocalTesseractLangs
    : ['eng'];
  const availableSet = normalizeAvailableLangs(availableLocalTesseractLangs);
  const allowExternalVision = opts.allowExternalVision === true;
  const optInZeroRetentionVision = opts.optInZeroRetentionVision === true;
  const containsStudentRecords =
    opts.containsStudentRecords === true || doc.containsStudentRecords === true;
  const studentRecordHardBlock = containsStudentRecords;
  const externalVisionPermitted = allowExternalVision && !containsStudentRecords;
  const zeroRetentionVisionPermitted = optInZeroRetentionVision && !containsStudentRecords;

  const langInput = doc.language != null
    ? doc.language
    : (doc.lang != null ? doc.lang : (doc.bcp47 != null ? doc.bcp47 : ''));
  const langInfo = resolveTesseractLang(langInput);
  const fallbackScriptHint = doc.scriptHint != null ? doc.scriptHint : langInfo.script;

  const rawPages = Array.isArray(doc.pages) && doc.pages.length > 0 ? doc.pages : [doc];
  const pageResults = rawPages.map((p) => coercePageClassification(p, fallbackScriptHint));

  const counts = {
    BROKEN_CMAP_CID: 0,
    PURE_IMAGE_SCAN: 0,
    OUTLINED_VECTOR_GRAPHICS: 0,
    KERNING_FAUX_BOLD: 0,
    TABLE_HEAVY_DIGITAL: 0,
    BORN_DIGITAL_CLEAN: 0,
  };
  let anyTables = false;
  let anyBrokenCmap = false;
  let anyOutlinedVector = false;
  let anyQrCode = doc.hasQrCode === true;
  let glyphOrderIssue = null;

  for (const p of pageResults) {
    counts[p.classification] = (counts[p.classification] || 0) + 1;
    if (p.needsTablePreservation || p.tableCount > 0) anyTables = true;
    if (p.classification === 'BROKEN_CMAP_CID') anyBrokenCmap = true;
    if (p.classification === 'OUTLINED_VECTOR_GRAPHICS') anyOutlinedVector = true;
    if (p.vectorFlyerSignals && p.vectorFlyerSignals.hasQrCode) anyQrCode = true;
    if (!glyphOrderIssue && p.glyphOrderIssue) glyphOrderIssue = p.glyphOrderIssue;
  }

  const ocrRequired =
    counts.BROKEN_CMAP_CID > 0 ||
    counts.PURE_IMAGE_SCAN > 0 ||
    counts.OUTLINED_VECTOR_GRAPHICS > 0 ||
    doc.needsOcr === true;

  const dominantClassification =
    counts.BROKEN_CMAP_CID > 0 ? 'BROKEN_CMAP_CID'
      : counts.PURE_IMAGE_SCAN > 0 ? 'PURE_IMAGE_SCAN'
        : counts.OUTLINED_VECTOR_GRAPHICS > 0 ? 'OUTLINED_VECTOR_GRAPHICS'
          : counts.KERNING_FAUX_BOLD > 0 ? 'KERNING_FAUX_BOLD'
            : counts.TABLE_HEAVY_DIGITAL > 0 ? 'TABLE_HEAVY_DIGITAL'
              : 'BORN_DIGITAL_CLEAN';

  const postOcrRequirements = [];
  if (anyBrokenCmap || anyOutlinedVector) postOcrRequirements.push('render_pages_to_raster_before_ocr');
  if (anyQrCode) postOcrRequirements.push('verify_qr_code_destination_urls');
  if (glyphOrderIssue) postOcrRequirements.push('discard_corrupted_pdf_text_layer');
  if (langInfo.dir === 'rtl' || glyphOrderIssue === 'REVERSED_RTL_GLYPH_ORDER') {
    postOcrRequirements.push('rtl_bidi_verification');
  }
  if (
    glyphOrderIssue === 'CORRUPTED_KHMER_GLYPHS' ||
    langInfo.primarySubtag === 'km' ||
    (glyphOrderIssue === 'LEGACY_NON_UNICODE_FONT' && (!langInfo.primarySubtag || langInfo.primarySubtag === 'km'))
  ) {
    postOcrRequirements.push('native_khmer_verification');
  } else if (glyphOrderIssue === 'CORRUPTED_NON_LATIN_SHAPING' || glyphOrderIssue === 'LEGACY_NON_UNICODE_FONT') {
    postOcrRequirements.push('native_script_verification');
  }
  const mandatoryHumanProofread = pageResults.some((p) => p.mandatoryHumanProofread === true);
  if (anyTables) {
    postOcrRequirements.push('table_layout_verification');
    postOcrRequirements.push('empty_cell_guard_nbsp');
  }

  const baseDecision = {
    docId: typeof doc.docId === 'string' ? doc.docId : null,
    language: langInfo.normalizedTag || null,
    primarySubtag: langInfo.primarySubtag || null,
    script: langInfo.script,
    dir: langInfo.dir,
    tesseractLang: langInfo.tesseract,
    packStatus: langInfo.status,
    containerPackInstalled: Boolean(langInfo.containerPackInstalled),
    availableLocalTesseractLangs: [...availableSet].sort(),
    dominantClassification,
    glyphOrderIssue,
    pageCounts: counts,
    pageCount: pageResults.length,
    pages: pageResults,
    ocrRequired,
    containsStudentRecords,
    allowExternalVision,
    optInZeroRetentionVision,
    zeroRetentionRequired: false,
    studentRecordHardBlock,
    externalEgressAllowed: false,
    failClosed: false,
    needsHumanReview: true,
    mandatoryHumanProofread,
    complianceClaim: false,
    fabricatedText: false,
    postOcrRequirements,
  };

  // No OCR needed — route to deterministic local extractor
  if (!ocrRequired) {
    if (counts.KERNING_FAUX_BOLD > 0) {
      return {
        ...baseDecision,
        status: 'READY_LOCAL_EXTRACT',
        route: 'LOCAL_SEMANTIC_WITH_DEKERNING',
        escalationCode: null,
        qualityGate: 'NEEDS_HUMAN_QA',
        emptyCellGuard: anyTables ? '&#160;' : null,
        visionBlockedReason: null,
        requiresNativeLanguageReview: false,
        nextAction: 'Run repairKerningAndFauxBold() with calendar/Snellen guards, preserve tables if present, and visually verify against source pages.',
      };
    }
    if (counts.TABLE_HEAVY_DIGITAL > 0) {
      return {
        ...baseDecision,
        status: 'READY_LOCAL_EXTRACT',
        route: 'LOCAL_TABLE_PRESERVING_EXTRACT',
        escalationCode: null,
        qualityGate: 'NEEDS_HUMAN_QA',
        emptyCellGuard: '&#160;',
        visionBlockedReason: null,
        requiresNativeLanguageReview: false,
        nextAction: 'Run table-preserving extractor, normalize empty <td> cells to &#160;, and complete human QA.',
      };
    }
    return {
      ...baseDecision,
      status: 'READY_LOCAL_EXTRACT',
      route: 'LOCAL_SEMANTIC_EXTRACT',
      escalationCode: null,
      qualityGate: 'NEEDS_HUMAN_QA',
      emptyCellGuard: null,
      visionBlockedReason: null,
      requiresNativeLanguageReview: false,
      nextAction: 'Extract embedded text semantically and complete human QA before publishing.',
    };
  }

  // OCR required: unknown or missing source language fails closed before any engine call
  if (langInfo.status === 'LANGUAGE_UNDETERMINED' || langInfo.status === 'UNKNOWN_LANGUAGE') {
    return {
      ...baseDecision,
      status: 'OCR_PENDING_MISSING_LANG_PACK',
      route: 'OCR_PENDING_MISSING_LANG_PACK',
      escalationCode: 'LANGUAGE_CONFIRMATION_REQUIRED',
      qualityGate: 'OCR_PENDING',
      failClosed: true,
      externalEgressAllowed: false,
      visionBlockedReason: containsStudentRecords ? 'STUDENT_RECORDS_HARD_BLOCK' : 'LANGUAGE_UNDETERMINED',
      requiresNativeLanguageReview: true,
      nextAction: 'Confirm source document BCP-47 language/script before selecting an OCR pack or requesting escalation; never default non-English scans to eng.',
    };
  }

  const localPackInstalled = Boolean(langInfo.tesseract && availableSet.has(langInfo.tesseract));

  // Local Tesseract pack available — stay strictly offline/local
  if (localPackInstalled) {
    return {
      ...baseDecision,
      status: 'READY_LOCAL_OCR',
      route: 'LOCAL_TESSERACT_OCR',
      escalationCode: null,
      qualityGate: 'NEEDS_HUMAN_QA',
      externalEgressAllowed: false,
      failClosed: false,
      localPackInstalled: true,
      emptyCellGuard: anyTables ? '&#160;' : null,
      visionBlockedReason: null,
      requiresNativeLanguageReview: langInfo.dir === 'rtl' || langInfo.primarySubtag !== 'en',
      nextAction: anyBrokenCmap
        ? `Render pages to raster images and run local Tesseract (${langInfo.tesseract}); verify output with a human reviewer.`
        : `Run local Tesseract (${langInfo.tesseract}) offline; verify reading order, tables, and punctuation with a human reviewer.`,
    };
  }

  // Local pack missing (either NO_UPSTREAM_TESSERACT_PACK or pack not installed locally)
  const missingUpstream = langInfo.status === 'NO_UPSTREAM_TESSERACT_PACK';

  // Hard FERPA / student-record gate: NEVER permit external vision
  if (containsStudentRecords) {
    return {
      ...baseDecision,
      status: 'OCR_PENDING_MISSING_LANG_PACK',
      route: 'OCR_PENDING_MISSING_LANG_PACK',
      escalationCode: 'STUDENT_RECORDS_EXTERNAL_VISION_BLOCKED',
      qualityGate: 'OCR_PENDING',
      failClosed: true,
      localPackInstalled: false,
      externalEgressAllowed: false,
      visionBlockedReason: 'STUDENT_RECORDS_HARD_BLOCK',
      requiresNativeLanguageReview: true,
      nextAction: missingUpstream
        ? `No upstream Tesseract pack exists for "${langInfo.primarySubtag}" (${langInfo.label}) and external vision is hard-blocked for student records. Route to qualified human/native-language local transcription.`
        : `Install local Tesseract pack "${langInfo.tesseract}" offline (external vision is hard-blocked for student records). Do not send student records to consumer or external vision APIs.`,
    };
  }

  // Opt-in zero-retention vision-OCR route strictly for public non-FERPA docs
  if (zeroRetentionVisionPermitted) {
    return {
      ...baseDecision,
      status: 'ZERO_RETENTION_VISION_ELIGIBLE',
      route: 'ZERO_RETENTION_VISION_OCR',
      escalationCode: null,
      qualityGate: 'NEEDS_HUMAN_QA',
      failClosed: false,
      localPackInstalled: false,
      externalEgressAllowed: true,
      zeroRetentionRequired: true,
      visionBlockedReason: null,
      requiresNativeLanguageReview: true,
      nextAction: missingUpstream
        ? `No upstream Tesseract pack exists for "${langInfo.primarySubtag}" (${langInfo.label}). Opted-in zero-retention vision OCR may transcribe this public non-FERPA document, followed by mandatory native-language human verification.`
        : `Local Tesseract pack "${langInfo.tesseract}" is absent. Opted-in zero-retention vision OCR may transcribe this public non-FERPA document, followed by mandatory native-language human verification.`,
    };
  }

  // External vision explicitly enabled on non-student-record document
  if (externalVisionPermitted) {
    return {
      ...baseDecision,
      status: 'EXTERNAL_VISION_ELIGIBLE',
      route: 'EXTERNAL_VISION_WITH_NATIVE_REVIEW',
      escalationCode: null,
      qualityGate: 'NEEDS_HUMAN_QA',
      failClosed: false,
      localPackInstalled: false,
      externalEgressAllowed: true,
      visionBlockedReason: null,
      requiresNativeLanguageReview: true,
      nextAction: missingUpstream
        ? `No upstream Tesseract pack exists for "${langInfo.primarySubtag}" (${langInfo.label}). Approved external vision may transcribe pages, followed by mandatory native-language human verification.`
        : `Local Tesseract pack "${langInfo.tesseract}" is absent. Approved external vision may transcribe pages, followed by mandatory human verification.`,
    };
  }

  // Default fail-closed when external vision is not approved
  if (missingUpstream) {
    return {
      ...baseDecision,
      status: 'VISION_ESCALATION_APPROVAL_REQUIRED',
      route: 'OCR_PENDING_MISSING_LANG_PACK',
      escalationCode: 'NO_UPSTREAM_TESSERACT_PACK',
      qualityGate: 'OCR_PENDING',
      failClosed: true,
      localPackInstalled: false,
      externalEgressAllowed: false,
      visionBlockedReason: 'EXTERNAL_VISION_DISABLED',
      requiresNativeLanguageReview: true,
      nextAction: `No upstream Tesseract traineddata pack exists for "${langInfo.primarySubtag}" (${langInfo.label}). Obtain explicit approval for external vision (non-student records only) or assign native-language human transcription.`,
    };
  }

  const containerHint = langInfo.containerPackInstalled
    ? ` Available in the 10-language runner container (${CONTAINER_TESSERACT_LANGS.join(',')}).`
    : ' Not included in the 10-language runner container either.';

  return {
    ...baseDecision,
    status: 'OCR_PENDING_MISSING_LANG_PACK',
    route: 'OCR_PENDING_MISSING_LANG_PACK',
    escalationCode: 'VISION_ESCALATION_APPROVAL_REQUIRED',
    qualityGate: 'OCR_PENDING',
    failClosed: true,
    localPackInstalled: false,
    externalEgressAllowed: false,
    visionBlockedReason: 'EXTERNAL_VISION_DISABLED',
    requiresNativeLanguageReview: true,
    nextAction: `Local Tesseract pack "${langInfo.tesseract}" is not installed.${containerHint} Install "${langInfo.tesseract}.traineddata" locally or explicitly approve external vision (non-student records only).`,
  };
}

function scanTraineddataDir(dirPath, targetLangs, auxModels) {
  let entries;
  try {
    entries = fs.readdirSync(dirPath);
  } catch (_err) {
    return;
  }
  for (const name of entries) {
    const match = name.match(TRAINEDDATA_FILE_RE);
    if (!match) continue;
    const full = path.join(dirPath, name);
    try {
      const stat = fs.lstatSync(full);
      if (stat.isSymbolicLink() || !stat.isFile()) continue;
    } catch (_err) {
      continue;
    }
    const code = match[1].toLowerCase();
    if (!TESS_CODE_RE.test(code)) continue;
    if (code === 'osd') {
      auxModels.add(code);
    } else {
      targetLangs.add(code);
    }
  }
}

/**
 * Safe read-only probe for locally available Tesseract traineddata packs in
 * `desktop/mcp/vendor/*.traineddata*`, `desktop/mcp/vendor/tessdata/*.traineddata*`,
 * and optional system `tesseract --list-langs`.
 */
function detectInstalledTesseractLangs(opts = {}) {
  const vendorDir = typeof opts.vendorDir === 'string' && opts.vendorDir.trim()
    ? opts.vendorDir
    : path.join(__dirname, 'vendor');
  const tessdataDir = typeof opts.tessdataDir === 'string' && opts.tessdataDir.trim()
    ? opts.tessdataDir
    : path.join(vendorDir, 'tessdata');
  const probeSystem = opts.probeSystem !== false;
  const dirsChecked = [vendorDir];
  if (path.resolve(tessdataDir) !== path.resolve(vendorDir)) {
    dirsChecked.push(tessdataDir);
  }

  const vendorLangs = new Set();
  const systemLangs = new Set();
  const auxModels = new Set();

  for (const dir of dirsChecked) {
    scanTraineddataDir(dir, vendorLangs, auxModels);
  }

  let systemTesseractAvailable = false;
  let systemProbeError = null;

  if (probeSystem) {
    try {
      const out = execFileSync('tesseract', ['--list-langs'], {
        encoding: 'utf8',
        timeout: 5000,
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
        shell: false,
      });
      systemTesseractAvailable = true;
      for (const rawLine of String(out || '').split(/\r?\n/)) {
        const line = rawLine.trim().toLowerCase();
        if (!line || line.startsWith('list of available languages')) continue;
        if (!TESS_CODE_RE.test(line)) continue;
        if (line === 'osd') {
          auxModels.add(line);
        } else {
          systemLangs.add(line);
        }
      }
    } catch (err) {
      systemTesseractAvailable = false;
      systemProbeError = err && typeof err.code === 'string' ? err.code : 'TESSERACT_UNAVAILABLE';
    }
  } else {
    systemProbeError = 'PROBE_DISABLED';
  }

  const merged = new Set([...vendorLangs, ...systemLangs]);
  return {
    langs: [...merged].sort(),
    vendorLangs: [...vendorLangs].sort(),
    systemLangs: [...systemLangs].sort(),
    auxModels: [...auxModels].sort(),
    vendorDirsChecked: dirsChecked.map((d) => path.basename(d)),
    systemTesseractAvailable,
    systemProbeError,
    containerLangs: [...CONTAINER_TESSERACT_LANGS],
  };
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeExecBin(bin) {
  if (typeof bin !== 'string') return false;
  const trimmed = bin.trim();
  if (!trimmed || trimmed.length > 512) return false;
  return !/[\x00-\x1f\x7f]/.test(trimmed);
}

function parseListLangsOutput(output) {
  const langs = new Set();
  const auxModels = new Set();
  for (const rawLine of String(output || '').split(/\r?\n/)) {
    const line = rawLine.trim().toLowerCase();
    if (!line || line.startsWith('list of available languages')) continue;
    if (!TESS_CODE_RE.test(line)) continue;
    if (line === 'osd') auxModels.add(line);
    else langs.add(line);
  }
  return { langs: [...langs].sort(), auxModels: [...auxModels].sort() };
}

/**
 * Safely probes a local Tesseract CLI binary (`--version` and `--list-langs`)
 * via `execFileSync` with `shell: false`. Never throws.
 */
function detectTesseractRuntime(opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  const bin = options.tesseractBin == null ? 'tesseract' : String(options.tesseractBin).trim();
  const timeoutMs = Math.max(500, Math.min(30000, Number(options.timeoutMs) || 5000));

  if (!isSafeExecBin(bin)) {
    return {
      available: false,
      version: null,
      langs: [],
      auxModels: [],
      error: 'INVALID_TESSERACT_BIN',
    };
  }

  let version = null;
  try {
    const verOut = execFileSync(bin, ['--version'], {
      encoding: 'utf8',
      timeout: timeoutMs,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
      shell: false,
    });
    const firstLine = String(verOut || '').split(/\r?\n/).map((l) => l.trim()).find(Boolean);
    version = firstLine || null;
  } catch (err) {
    return {
      available: false,
      version: null,
      langs: [],
      auxModels: [],
      error: err && typeof err.code === 'string' ? err.code : 'TESSERACT_UNAVAILABLE',
    };
  }

  try {
    const langOut = execFileSync(bin, ['--list-langs'], {
      encoding: 'utf8',
      timeout: timeoutMs,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
      shell: false,
    });
    const parsed = parseListLangsOutput(langOut);
    return {
      available: true,
      version,
      langs: parsed.langs,
      auxModels: parsed.auxModels,
      error: null,
    };
  } catch (err) {
    return {
      available: true,
      version,
      langs: [],
      auxModels: [],
      error: err && typeof err.code === 'string' ? err.code : 'LIST_LANGS_FAILED',
    };
  }
}

function hasRestrictedStudentFlags(obj) {
  if (!obj || typeof obj !== 'object') return false;
  return (
    obj.containsStudentRecords === true ||
    obj.containsStudentRecord === true ||
    obj.isFerpa === true ||
    obj.containsIep === true ||
    obj.contains504 === true ||
    obj.ferpaProtected === true
  );
}

/**
 * Convenience wrapper over `planOcrEscalation` accepting either
 * `(docSignals, options)` or a single combined `opts` object, while
 * normalizing common alias fields (`detectedLang`, `containsStudentRecord`,
 * `isFerpa`, `containsIep`, `contains504`).
 */
function planDocumentOcrRoute(docSignalsOrOpts = {}, maybeOpts = null) {
  const isSingleArg = maybeOpts == null && docSignalsOrOpts && typeof docSignalsOrOpts === 'object' && docSignalsOrOpts.docSignals;
  const rawDoc = isSingleArg ? docSignalsOrOpts.docSignals : (docSignalsOrOpts && typeof docSignalsOrOpts === 'object' ? docSignalsOrOpts : {});
  const rawOpts = isSingleArg ? docSignalsOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : (docSignalsOrOpts && typeof docSignalsOrOpts === 'object' ? docSignalsOrOpts : {}));

  const normalizedDoc = {
    ...rawDoc,
    language: rawDoc.language != null
      ? rawDoc.language
      : (rawDoc.lang != null
        ? rawDoc.lang
        : (rawDoc.bcp47 != null ? rawDoc.bcp47 : rawDoc.detectedLang)),
    containsStudentRecords: hasRestrictedStudentFlags(rawDoc) || hasRestrictedStudentFlags(rawOpts),
  };

  if (!Array.isArray(normalizedDoc.pages) && Array.isArray(rawOpts.pages) && rawOpts.pages.length > 0 && rawOpts.pages.every((p) => p && typeof p === 'object' && p.classification)) {
    normalizedDoc.pages = rawOpts.pages;
  }

  return planOcrEscalation(normalizedDoc, {
    availableLocalTesseractLangs: rawOpts.availableLocalTesseractLangs,
    allowExternalVision: rawOpts.allowExternalVision === true,
    optInZeroRetentionVision: rawOpts.optInZeroRetentionVision === true,
    containsStudentRecords: normalizedDoc.containsStudentRecords,
  });
}

function parseTesseractTsv(tsvText) {
  const lines = String(tsvText || '').split(/\r?\n/);
  const words = [];
  let confSum = 0;
  let confCount = 0;
  const byLine = new Map();

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split('\t');
    if (cols.length < 12) continue;
    const level = cols[0];
    const conf = Number(cols[10]);
    const text = cols.slice(11).join('\t').trim();
    if (level !== '5' || !text) continue;
    words.push(text);
    if (Number.isFinite(conf) && conf >= 0) {
      confSum += conf;
      confCount++;
    }
    const lineKey = `${cols[1]}:${cols[2]}:${cols[3]}:${cols[4]}`;
    if (!byLine.has(lineKey)) byLine.set(lineKey, []);
    byLine.get(lineKey).push(text);
  }

  const text = [...byLine.values()].map((tokens) => tokens.join(' ')).join('\n').trim();
  const meanConf = confCount > 0 ? +(confSum / confCount).toFixed(1) : 0;
  return { text, conf: meanConf, wordCount: words.length };
}

function rotateImageWithPython(srcPath, destPath, angle, pythonBin, timeoutMs) {
  const pyCode = [
    'import sys',
    'from PIL import Image',
    'im = Image.open(sys.argv[1])',
    'im.rotate(-int(sys.argv[3]), expand=True).save(sys.argv[2], format="PNG")',
  ].join('; ');
  execFileSync(pythonBin, ['-c', pyCode, srcPath, destPath, String(angle)], {
    timeout: timeoutMs,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    shell: false,
  });
}

function assertRegularOcrInputPath(filePath, label) {
  if (typeof filePath !== 'string' || !filePath.trim() || filePath.includes('\0')) {
    throw new Error('INVALID_' + label + '_PATH');
  }
  const abs = path.resolve(filePath);
  const ls = fs.lstatSync(abs);
  if (ls.isSymbolicLink() || !ls.isFile()) {
    throw new Error('UNSAFE_' + label + '_PATH');
  }
  return abs;
}

function rasterizePdfWithPython(pdfPath, outDir, dpi, pythonBin, timeoutMs) {
  if (!isSafeExecBin(pythonBin)) throw new Error('INVALID_PYTHON_BIN');
  const absPdf = assertRegularOcrInputPath(pdfPath, 'PDF');
  const pyCode = [
    'import json, os, sys, pypdfium2 as pdfium',
    'pdf_path, out_dir, dpi = sys.argv[1], sys.argv[2], float(sys.argv[3])',
    'scale = dpi / 72.0',
    'doc = pdfium.PdfDocument(pdf_path)',
    'pages = []',
    'for i in range(len(doc)):',
    '    pg = doc[i]',
    '    bm = pg.render(scale=scale, grayscale=True)',
    '    out_p = os.path.join(out_dir, f"page_{i+1:03d}.png")',
    '    bm.to_pil().save(out_p, format="PNG")',
    '    pages.append({"page": i+1, "imagePath": out_p})',
    '    bm.close(); pg.close()',
    'doc.close()',
    'print(json.dumps(pages))',
  ].join('\n');
  const out = execFileSync(pythonBin, ['-c', pyCode, absPdf, outDir, String(dpi)], {
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    shell: false,
  });
  return JSON.parse(String(out || '[]').trim(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
}

function runLocalTesseractTsv({ imagePath, lang, tesseractBin, timeoutMs, angle = 0, pythonBin = 'python', dpi = 240 }) {
  if (!isSafeExecBin(tesseractBin)) {
    throw new Error('INVALID_TESSERACT_BIN');
  }
  if (typeof lang !== 'string' || !TESS_CODE_RE.test(lang.trim())) {
    throw new Error('INVALID_TESSERACT_LANG');
  }
  const safeLang = lang.trim();
  const absImage = assertRegularOcrInputPath(imagePath, 'IMAGE');
  let targetPath = absImage;
  let tempFile = null;
  try {
    if (angle !== 0) {
      if (!isSafeExecBin(pythonBin)) throw new Error('INVALID_PYTHON_BIN');
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-ocr-rot-'));
      tempFile = path.join(tmpDir, `rot_${angle}.png`);
      rotateImageWithPython(absImage, tempFile, angle, pythonBin, timeoutMs);
      targetPath = tempFile;
    }
    const tsv = execFileSync(
      tesseractBin,
      [targetPath, 'stdout', '-l', safeLang, '--dpi', String(dpi), 'tsv'],
      {
        encoding: 'utf8',
        timeout: timeoutMs,
        maxBuffer: 16 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
        shell: false,
      }
    );
    return parseTesseractTsv(tsv);
  } finally {
    if (tempFile) {
      try { fs.rmSync(path.dirname(tempFile), { recursive: true, force: true }); } catch (_e) {}
    }
  }
}

function buildDraftOcrHtml({
  title,
  orgLabel,
  lang,
  dir,
  engineLabel,
  meanConf,
  qualityGate,
  pages,
  orientationAudit,
  extraNotice,
}) {
  const safeLang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(lang || '')) ? String(lang).toLowerCase() : 'en';
  const dirAttr = dir === 'rtl' ? ' dir="rtl"' : '';
  const bannerLabel = qualityGate === 'OCR_DRAFT_NEEDS_PROOFREAD'
    ? `Draft OCR Transcription (${engineLabel}, mean confidence ${meanConf.toFixed(1)}%)`
    : `OCR_PENDING — Low-Confidence Draft (${engineLabel}, mean confidence ${meanConf.toFixed(1)}%)`;

  const auditRows = orientationAudit.map((row) => (
    `<tr>` +
    `<th scope="row">${escapeHtml(row.page)}</th>` +
    `<td>${escapeHtml(row.originalAngle)}&deg;</td>` +
    `<td>${escapeHtml(row.chosenAngle)}&deg;</td>` +
    `<td>${escapeHtml(Number(row.beforeConf).toFixed(1))}%</td>` +
    `<td>${escapeHtml(Number(row.afterConf).toFixed(1))}%</td>` +
    `<td>${row.retried ? 'Retried (orientation rescue)' : 'Accepted initial orientation'}</td>` +
    `</tr>`
  )).join('');

  const sectionsHtml = pages.map((pg) => {
    const rawParas = String(pg.text || '')
      .replace(/\r\n?/g, '\n')
      .split(/\n\s*\n+/)
      .map((b) => b.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const body = rawParas.length > 0
      ? rawParas.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')
      : '<p><em>(No readable text extracted on this page.)</em></p>';
    return (
      `<section class="ocr-page" id="ocr-page-${escapeHtml(pg.page)}" aria-labelledby="ocr-h-${escapeHtml(pg.page)}">\n` +
      `<h2 id="ocr-h-${escapeHtml(pg.page)}">Section ${escapeHtml(pg.page)} (OCR confidence ${escapeHtml(Number(pg.conf).toFixed(1))}%, angle ${escapeHtml(pg.angle)}&deg;)</h2>\n` +
      `${body}\n</section>`
    );
  }).join('\n');

  const extraText = extraNotice ? ` ${escapeHtml(extraNotice)}` : '';

  return (
    `<!DOCTYPE html>\n<html lang="${escapeHtml(safeLang)}"${dirAttr}>\n<head>\n` +
    `<meta charset="utf-8">\n` +
    `<meta name="viewport" content="width=device-width,initial-scale=1">\n` +
    `<meta name="robots" content="noindex, nofollow">\n` +
    `<meta name="referrer" content="no-referrer">\n` +
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">\n` +
    `<title>${escapeHtml(title)}</title>\n` +
    `<style>` +
    `*{box-sizing:border-box}body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.55;color:#0f172a;background:#f8fafc;margin:0;padding:0}` +
    `.skip-link{position:absolute;left:-9999px;top:0;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}` +
    `.skip-link:focus{left:8px;top:8px;z-index:100;outline:3px solid #0b57d0;outline-offset:2px}` +
    `header.doc-header,main,footer.doc-footer{max-width:920px;margin:0 auto;padding:16px 22px;background:#fff}` +
    `header.doc-header{border-bottom:3px solid #0b2545}` +
    `h1{font-size:1.5rem;color:#0b2545;margin:6px 0}` +
    `h2{font-size:1.14rem;color:#0b2545;margin:18px 0 8px;break-after:avoid}` +
    `.allo-unsigned-banner{background:#fffbeb;border:1px solid #d97706;border-inline-start:5px solid #b45309;color:#451a03;padding:10px 14px;border-radius:6px;margin:0 0 16px}` +
    `.allo-unsigned-banner p{margin:0}` +
    `.table-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}` +
    `table{width:100%;border-collapse:collapse;font-size:0.86rem;margin:10px 0 18px}` +
    `caption{text-align:start;font-weight:700;color:#0b2545;margin-bottom:4px}` +
    `th,td{border:1px solid #94a3b8;padding:5px 8px;text-align:start;overflow-wrap:anywhere}` +
    `thead th{background:#0b2545;color:#fff}` +
    `footer.doc-footer{border-top:1px solid #cbd5e1;font-size:0.84rem;color:#475569}` +
    `@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}` +
    `@media (forced-colors:active){.allo-unsigned-banner,table,th,td{border:1px solid CanvasText}}` +
    `@media print{.skip-link{display:none!important}header.doc-header,footer.doc-footer{border:none!important}}` +
    `</style>\n</head>\n<body>\n` +
    `<header class="doc-header"><a class="skip-link" href="#main">Skip to main content</a>` +
    `<p>${escapeHtml(orgLabel)}</p><h1>${escapeHtml(title)}</h1></header>\n` +
    `<main id="main">\n` +
    `<div class="allo-unsigned-banner" role="note"><p><strong>${escapeHtml(bannerLabel)}:</strong> ` +
    `Human proofreading and assistive-technology review required before publication.${extraText} ` +
    `Automated OCR never certifies WCAG 2.2 AA or PDF/UA conformance.</p></div>\n` +
    `<div class="table-wrap"><table><caption>Per-Page OCR Confidence and Orientation Audit</caption>` +
    `<thead><tr><th scope="col">Page</th><th scope="col">Initial Angle</th><th scope="col">Chosen Angle</th><th scope="col">Initial Conf.</th><th scope="col">Final Conf.</th><th scope="col">Status</th></tr></thead>` +
    `<tbody>${auditRows}</tbody></table></div>\n` +
    `${sectionsHtml}\n` +
    `</main>\n` +
    `<footer class="doc-footer"><p>Unsigned OCR draft only &mdash; automated checks never certify conformance and no missing text has been fabricated.</p></footer>\n` +
    `</body>\n</html>\n`
  );
}

function normalizePageConf(result) {
  if (!result || typeof result !== 'object') return { text: '', conf: 0 };
  const text = typeof result.text === 'string' ? result.text : '';
  const rawConf = result.conf != null ? result.conf : (result.meanConf != null ? result.meanConf : result.confidence);
  const conf = Number.isFinite(Number(rawConf)) ? Math.max(0, Math.min(100, Number(rawConf))) : 0;
  return { text, conf };
}

/**
 * Executable OCR runner with orientation auto-rescue (0° -> 90°/180°/270°) and
 * strict fail-closed privacy & missing-pack enforcement.
 *
 * Always invokes `planDocumentOcrRoute()` first. NEVER returns
 * `APPROVED_FOR_PUBLISH`, NEVER fabricates text, and NEVER permits external
 * vision on student/FERPA/IEP/504 documents.
 */
async function executeOcrRoute(opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  const isRestrictedStudentDoc =
    hasRestrictedStudentFlags(options) || hasRestrictedStudentFlags(options.docSignals);

  const rawInputPages = Array.isArray(options.pages) ? options.pages : [];
  const docSignals = options.docSignals && typeof options.docSignals === 'object'
    ? { ...options.docSignals }
    : {
      docId: options.docId,
      language: options.language != null
        ? options.language
        : (options.lang != null ? options.lang : (options.bcp47 != null ? options.bcp47 : options.detectedLang)),
      scriptHint: options.scriptHint,
      imageCount: Math.max(1, rawInputPages.length || (options.pdfPath ? 1 : 0)),
      charCount: options.charCount != null ? options.charCount : 0,
      needsOcr: true,
    };

  if (isRestrictedStudentDoc) {
    docSignals.containsStudentRecords = true;
  }

  const plan = planDocumentOcrRoute(docSignals, {
    availableLocalTesseractLangs: options.availableLocalTesseractLangs,
    allowExternalVision: options.allowExternalVision === true,
    optInZeroRetentionVision: options.optInZeroRetentionVision === true,
    containsStudentRecords: isRestrictedStudentDoc,
  });

  const minRetryConf = Number.isFinite(Number(options.minConfidenceForOrientationRetry))
    ? Number(options.minConfidenceForOrientationRetry)
    : 55;
  const minDraftConf = Number.isFinite(Number(options.minDraftConfidence))
    ? Number(options.minDraftConfidence)
    : 75;
  const tesseractBin = options.tesseractBin == null ? 'tesseract' : String(options.tesseractBin).trim();
  const pythonBin = options.pythonBin == null ? 'python' : String(options.pythonBin).trim();
  const timeoutMs = Math.max(1000, Math.min(180000, Number(options.timeoutMs) || 30000));
  const dpi = Number.isFinite(Number(options.dpi)) && Number(options.dpi) > 0 ? Number(options.dpi) : 240;
  const title = typeof options.title === 'string' && options.title.trim() ? options.title.trim() : 'Draft OCR Transcription';
  const orgLabel = typeof options.orgLabel === 'string' && options.orgLabel.trim() ? options.orgLabel.trim() : 'AlloFlow Accessibility Review';

  const makeBlocked = (route, reason, extra = {}) => ({
    ok: false,
    qualityGate: 'OCR_PENDING',
    route,
    status: plan.status,
    reason,
    plan,
    meanConf: 0,
    weightedConf: 0,
    pages: [],
    orientationAudit: [],
    html: null,
    fabricatedText: false,
    externalEgressPerformed: false,
    complianceClaim: false,
    needsHumanReview: true,
    studentRecordHardBlock: isRestrictedStudentDoc,
    ...extra,
  });

  // 1. Hard FERPA / student / IEP / 504 block for any non-local route
  if (isRestrictedStudentDoc && plan.route !== 'LOCAL_TESSERACT_OCR' && plan.route !== 'CONTAINER_TESSERACT') {
    return makeBlocked('HUMAN_TRANSCRIPTION', 'STUDENT_RECORDS_HARD_BLOCK');
  }

  // 2. Opt-in zero-retention vision route (strictly gated; never bypasses unknown language confirmation)
  const languageConfirmed =
    plan.packStatus !== 'LANGUAGE_UNDETERMINED' && plan.packStatus !== 'UNKNOWN_LANGUAGE';
  const wantsZeroRetention =
    languageConfirmed && (
      plan.route === 'ZERO_RETENTION_VISION_OCR' ||
      options.route === 'OPT_IN_ZERO_RETENTION_VISION' ||
      (options.optInZeroRetentionVision === true && plan.route !== 'LOCAL_TESSERACT_OCR')
    );

  if (wantsZeroRetention) {
    if (isRestrictedStudentDoc) {
      return makeBlocked('HUMAN_TRANSCRIPTION', 'STUDENT_RECORDS_HARD_BLOCK');
    }
    if (options.optInZeroRetentionVision !== true) {
      return makeBlocked('OPT_IN_ZERO_RETENTION_VISION', 'ZERO_RETENTION_OPT_IN_REQUIRED');
    }
    if (options.isPublicNonFerpa !== true) {
      return makeBlocked('OPT_IN_ZERO_RETENTION_VISION', 'PUBLIC_NON_FERPA_CONFIRMATION_REQUIRED');
    }
    if (typeof options.visionAdapter !== 'function') {
      return makeBlocked('OPT_IN_ZERO_RETENTION_VISION', 'VISION_ADAPTER_REQUIRED');
    }

    const visionResp = await options.visionAdapter({
      pages: rawInputPages,
      pdfPath: options.pdfPath || null,
      language: plan.language,
      tesseractLang: plan.tesseractLang,
      zeroRetentionRequired: true,
      plan,
    });
    const rawVisionPages = Array.isArray(visionResp && visionResp.pages) ? visionResp.pages : [];
    const normalizedPages = rawVisionPages.map((pg, idx) => {
      const n = normalizePageConf(pg);
      return {
        page: pg && pg.page != null ? Number(pg.page) : idx + 1,
        angle: 0,
        conf: n.conf,
        charCount: n.text.replace(/\s+/g, '').length,
        text: n.text,
      };
    });
    const orientationAudit = normalizedPages.map((pg) => ({
      page: pg.page,
      originalAngle: 0,
      chosenAngle: 0,
      beforeConf: pg.conf,
      afterConf: pg.conf,
      retried: false,
    }));
    const totalChars = normalizedPages.reduce((s, p) => s + p.charCount, 0);
    const meanConf = normalizedPages.length > 0
      ? +(normalizedPages.reduce((s, p) => s + p.conf, 0) / normalizedPages.length).toFixed(1)
      : 0;
    const weightedConf = totalChars > 0
      ? +(normalizedPages.reduce((s, p) => s + p.conf * p.charCount, 0) / totalChars).toFixed(1)
      : 0;
    const qualityGate = meanConf >= minDraftConf && totalChars > 0
      ? 'OCR_DRAFT_NEEDS_PROOFREAD'
      : 'OCR_PENDING';
    const html = buildDraftOcrHtml({
      title,
      orgLabel,
      lang: plan.language || 'en',
      dir: plan.dir,
      engineLabel: 'Opt-in zero-retention vision OCR',
      meanConf,
      qualityGate,
      pages: normalizedPages,
      orientationAudit,
      extraNotice: 'Zero-retention public non-FERPA route; mandatory native-language human verification required.',
    });

    return {
      ok: qualityGate === 'OCR_DRAFT_NEEDS_PROOFREAD',
      qualityGate,
      route: 'OPT_IN_ZERO_RETENTION_VISION',
      status: qualityGate === 'OCR_DRAFT_NEEDS_PROOFREAD' ? 'ZERO_RETENTION_VISION_DRAFT_READY' : 'OCR_PENDING_LOW_CONFIDENCE',
      plan,
      meanConf,
      weightedConf,
      pages: normalizedPages,
      orientationAudit,
      html,
      zeroRetentionRequired: true,
      externalEgressPerformed: true,
      fabricatedText: false,
      complianceClaim: false,
      needsHumanReview: true,
      studentRecordHardBlock: false,
    };
  }

  // 3. No upstream Tesseract pack (so, ach, ln, rw) -> strict human transcription fallback
  if (plan.packStatus === 'NO_UPSTREAM_TESSERACT_PACK') {
    return makeBlocked('HUMAN_TRANSCRIPTION', 'NO_UPSTREAM_TESSERACT_PACK');
  }

  // 4. Other fail-closed plan gates (missing local pack, unknown language, unapproved external vision)
  if (plan.route !== 'LOCAL_TESSERACT_OCR' && plan.route !== 'CONTAINER_TESSERACT') {
    return makeBlocked(
      plan.route,
      plan.escalationCode || plan.visionBlockedReason || 'OCR_ROUTE_BLOCKED'
    );
  }

  // 5. Local / Container Tesseract execution with orientation auto-rescue
  let pagesToProcess = [];
  let tempRasterDir = null;
  try {
    if (rawInputPages.length > 0) {
      pagesToProcess = rawInputPages.map((entry, idx) => (
        typeof entry === 'string'
          ? { page: idx + 1, imagePath: entry }
          : {
            ...entry,
            page: entry && entry.page != null ? Number(entry.page) : idx + 1,
            imagePath: entry && (entry.imagePath || entry.path) ? (entry.imagePath || entry.path) : null,
          }
      ));
    } else if (typeof options.pdfPath === 'string' && options.pdfPath.trim()) {
      if (typeof options.rasterizePdfFn === 'function') {
        pagesToProcess = await options.rasterizePdfFn(options.pdfPath);
      } else {
        tempRasterDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-ocr-pdf-'));
        pagesToProcess = rasterizePdfWithPython(options.pdfPath, tempRasterDir, dpi, pythonBin, timeoutMs);
      }
    }

    if (!Array.isArray(pagesToProcess) || pagesToProcess.length === 0) {
      return makeBlocked('LOCAL_TESSERACT_OCR', 'NO_PAGES_PROVIDED');
    }

    const useCustomOcr = typeof options.ocrPageFn === 'function';
    const invokeOcr = async (pg, angle) => {
      if (useCustomOcr) {
        return normalizePageConf(await options.ocrPageFn({
          page: pg.page,
          imagePath: pg.imagePath,
          angle,
          lang: plan.tesseractLang,
        }));
      }
      return normalizePageConf(runLocalTesseractTsv({
        imagePath: pg.imagePath,
        lang: plan.tesseractLang,
        tesseractBin,
        timeoutMs,
        angle,
        pythonBin,
        dpi,
      }));
    };

    const pageResults = [];
    const orientationAudit = [];
    for (const pg of pagesToProcess) {
      const initial = await invokeOcr(pg, 0);
      let bestAngle = 0;
      let best = initial;
      let retried = false;

      if (initial.conf < minRetryConf) {
        retried = true;
        for (const angle of [90, 180, 270]) {
          const candidate = await invokeOcr(pg, angle);
          if (candidate.conf > best.conf) {
            bestAngle = angle;
            best = candidate;
          }
        }
      }

      const charCount = best.text.replace(/\s+/g, '').length;
      pageResults.push({
        page: pg.page,
        angle: bestAngle,
        conf: best.conf,
        charCount,
        text: best.text,
      });
      orientationAudit.push({
        page: pg.page,
        originalAngle: 0,
        chosenAngle: bestAngle,
        beforeConf: initial.conf,
        afterConf: best.conf,
        retried,
      });
    }

    const totalChars = pageResults.reduce((s, p) => s + p.charCount, 0);
    const meanConf = +(pageResults.reduce((s, p) => s + p.conf, 0) / pageResults.length).toFixed(1);
    const weightedConf = totalChars > 0
      ? +(pageResults.reduce((s, p) => s + p.conf * p.charCount, 0) / totalChars).toFixed(1)
      : 0;
    const qualityGate = meanConf >= minDraftConf && totalChars > 0
      ? 'OCR_DRAFT_NEEDS_PROOFREAD'
      : 'OCR_PENDING';
    const html = buildDraftOcrHtml({
      title,
      orgLabel,
      lang: plan.language || 'en',
      dir: plan.dir,
      engineLabel: `Offline local Tesseract ${plan.tesseractLang}`,
      meanConf,
      qualityGate,
      pages: pageResults,
      orientationAudit,
    });

    return {
      ok: qualityGate === 'OCR_DRAFT_NEEDS_PROOFREAD',
      qualityGate,
      route: plan.route,
      status: qualityGate === 'OCR_DRAFT_NEEDS_PROOFREAD' ? 'OCR_DRAFT_READY' : 'OCR_PENDING_LOW_CONFIDENCE',
      plan,
      meanConf,
      weightedConf,
      pages: pageResults,
      orientationAudit,
      html,
      externalEgressPerformed: false,
      fabricatedText: false,
      complianceClaim: false,
      needsHumanReview: true,
      studentRecordHardBlock: isRestrictedStudentDoc,
    };
  } catch (err) {
    return makeBlocked(
      plan.route,
      err && typeof err.code === 'string' ? err.code : 'TESSERACT_EXECUTION_FAILED',
      { errorMessage: err && err.message ? String(err.message).slice(0, 160) : 'OCR execution failed' }
    );
  } finally {
    if (tempRasterDir) {
      try { fs.rmSync(tempRasterDir, { recursive: true, force: true }); } catch (_e) {}
    }
  }
}

module.exports = {
  CONTAINER_TESSERACT_LANGS,
  LANG_TO_TESSERACT,
  PAGE_CLASSIFICATIONS,
  LEGACY_NON_UNICODE_FONT_RE,
  resolveTesseractLang,
  detectNonLatinGlyphCorruption,
  detectCorruptedNonLatinShaping,
  classifyPdfPageSignals,
  planOcrEscalation,
  planDocumentOcrRoute,
  detectInstalledTesseractLangs,
  detectTesseractRuntime,
  executeOcrRoute,
  resolveOcrTessdataPack,
  listAvailableOcrPacks,
};
