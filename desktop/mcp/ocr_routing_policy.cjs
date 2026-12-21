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
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const {
  isCalendarWeekdayRun,
  isSnellenEyeChartLine,
} = require('./messy_pdf_heuristics.cjs');

const SPACED_RUN_RE = /\b(?:[A-Za-z][ \t]){3,}[A-Za-z]\b/g;
const FAUX_BOLD_RUN_RE = /\b([A-Za-z])\1{3,}\b/g;
const FAUX_BOLD_TOKEN_RE = /([A-Za-z])\1{3,}/g;
const CID_TOKEN_RE = /\(cid:\d+\)/g;
const BCP47_RE = /^([a-z]{2,3})(?:-[a-z0-9]{2,8})*$/;
const TESS_CODE_RE = /^[a-z]{3}(?:_[a-z]+)?$/;
const TRAINEDDATA_FILE_RE = /^([a-z]{3}(?:_[a-z]+)?)\.traineddata(?:\.gz)?$/i;

/**
 * Exact 7 Tesseract language packs installed in
 * `services/alloflow-remote-mcp/runner/Dockerfile` (node:24-bookworm-slim).
 */
const CONTAINER_TESSERACT_LANGS = Object.freeze([
  'eng',
  'spa',
  'ara',
  'heb',
  'urd',
  'fra',
  'por',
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
  fa: Object.freeze({ tag: 'fa', tesseract: 'fas', status: 'SUPPORTED', script: 'Arab', dir: 'rtl', label: 'Persian (Farsi)', containerPackInstalled: false }),
  ur: Object.freeze({ tag: 'ur', tesseract: 'urd', status: 'SUPPORTED', script: 'Arab', dir: 'rtl', label: 'Urdu', containerPackInstalled: true }),
  fr: Object.freeze({ tag: 'fr', tesseract: 'fra', status: 'SUPPORTED', script: 'Latn', dir: 'ltr', label: 'French', containerPackInstalled: true }),
  pt: Object.freeze({ tag: 'pt', tesseract: 'por', status: 'SUPPORTED', script: 'Latn', dir: 'ltr', label: 'Portuguese', containerPackInstalled: true }),
  km: Object.freeze({ tag: 'km', tesseract: 'khm', status: 'SUPPORTED', script: 'Khmr', dir: 'ltr', label: 'Khmer', containerPackInstalled: false }),
  vi: Object.freeze({ tag: 'vi', tesseract: 'vie', status: 'SUPPORTED', script: 'Latn', dir: 'ltr', label: 'Vietnamese', containerPackInstalled: false }),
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
    emptyCellGuard: null,
    blankPage: false,
    advisory: true,
    complianceClaim: false,
    fabricatedText: false,
  };

  // 1. Broken /ToUnicode CMap or CID control/replacement garbage
  const missingExpectedScriptWithCorruption =
    textStats.expectedScriptChars === 0 &&
    effectiveNonWsChars >= 10 &&
    (controlCharCount + replacementCharCount) >= 2;

  if (
    (charCount > 0 && controlCharCount >= 1 && controlRatio > 0.05) ||
    (charCount > 0 && replacementCharCount >= 1 && replacementRatio > 0.05) ||
    replacementCharCount >= 5 ||
    cidTokenCount >= 5 ||
    (textStats.nullBytes >= 3 && charCount > 0 && controlCharCount + replacementCharCount > 2) ||
    missingExpectedScriptWithCorruption
  ) {
    return {
      ...base,
      classification: 'BROKEN_CMAP_CID',
      needsOcr: true,
      needsDeKerning: false,
      needsTablePreservation: tableCount > 0,
      recommendedExtractor: 'ocr_escalation',
      reason: 'Broken /ToUnicode CMap, CID tokens, control/null bytes (>5%), or replacement characters detected; embedded text must not be trusted.',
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
  const containsStudentRecords =
    opts.containsStudentRecords === true || doc.containsStudentRecords === true;
  const studentRecordHardBlock = containsStudentRecords;
  const externalVisionPermitted = allowExternalVision && !containsStudentRecords;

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
    KERNING_FAUX_BOLD: 0,
    TABLE_HEAVY_DIGITAL: 0,
    BORN_DIGITAL_CLEAN: 0,
  };
  let anyTables = false;
  let anyBrokenCmap = false;

  for (const p of pageResults) {
    counts[p.classification] = (counts[p.classification] || 0) + 1;
    if (p.needsTablePreservation || p.tableCount > 0) anyTables = true;
    if (p.classification === 'BROKEN_CMAP_CID') anyBrokenCmap = true;
  }

  const ocrRequired =
    counts.BROKEN_CMAP_CID > 0 ||
    counts.PURE_IMAGE_SCAN > 0 ||
    doc.needsOcr === true;

  const dominantClassification =
    counts.BROKEN_CMAP_CID > 0 ? 'BROKEN_CMAP_CID'
      : counts.PURE_IMAGE_SCAN > 0 ? 'PURE_IMAGE_SCAN'
        : counts.KERNING_FAUX_BOLD > 0 ? 'KERNING_FAUX_BOLD'
          : counts.TABLE_HEAVY_DIGITAL > 0 ? 'TABLE_HEAVY_DIGITAL'
            : 'BORN_DIGITAL_CLEAN';

  const postOcrRequirements = [];
  if (anyBrokenCmap) postOcrRequirements.push('render_pages_to_raster_before_ocr');
  if (langInfo.dir === 'rtl') postOcrRequirements.push('rtl_bidi_verification');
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
    pageCounts: counts,
    pageCount: pageResults.length,
    pages: pageResults,
    ocrRequired,
    containsStudentRecords,
    allowExternalVision,
    studentRecordHardBlock,
    externalEgressAllowed: false,
    failClosed: false,
    needsHumanReview: true,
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
    ? ` Available in the 7-language runner container (${CONTAINER_TESSERACT_LANGS.join(',')}).`
    : ' Not included in the 7-language runner container either.';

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

module.exports = {
  CONTAINER_TESSERACT_LANGS,
  LANG_TO_TESSERACT,
  PAGE_CLASSIFICATIONS,
  resolveTesseractLang,
  classifyPdfPageSignals,
  planOcrEscalation,
  detectInstalledTesseractLangs,
};
