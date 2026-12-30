#!/usr/bin/env node
'use strict';

/**
 * Blind 25-PDF messy-PDF benchmark runner & human time-trial telemetry CLI
 * (zero external npm deps; read-only unless --record-trial writes to --trials).
 *
 * Usage:
 *   node dev-tools/benchmark_messy_pdfs.cjs [--manifest <path>] [--markdown|--json]
 *   node dev-tools/benchmark_messy_pdfs.cjs --record-trial <json-or-file> --trials <path> [--manifest <path>]
 *   node dev-tools/benchmark_messy_pdfs.cjs --timetrial-summary --trials <path> [--manifest <path>] [--markdown|--json]
 *
 * Never fabricates competitor scores. Equidox, CommonLook, and Adobe Acrobat Pro
 * remain explicitly NOT_RUN_REQUIRES_LICENSE until verified licensed trial outputs
 * are recorded with licenseEvidence under SCOREBOARD_PROTOCOL.md.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

let MessyPdfHeuristics = null;
try {
  MessyPdfHeuristics = require('../desktop/mcp/messy_pdf_heuristics.cjs');
} catch (_) {
  MessyPdfHeuristics = null;
}

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_MANIFEST = path.join(REPO_ROOT, 'tests', 'fixtures', 'messy_pdf_benchmark', 'manifest.json');
const DEFAULT_TRIALS = path.join(REPO_ROOT, 'tests', 'fixtures', 'messy_pdf_benchmark', 'time_trials.json');
const COMPETITOR_PLACEHOLDER = 'NOT_RUN_REQUIRES_LICENSE';

const ALLOWED_TOOLS = ['alloflow', 'equidox', 'commonlook', 'adobe_acrobat_pro'];
const COMPETITOR_TOOLS = new Set(['equidox', 'commonlook', 'adobe_acrobat_pro']);
const RUBRIC_KEYS = ['readingOrder', 'tableHeaders', 'altText', 'acroFormLabels', 'kerningTextIntegrity'];

function parseArgs(argv) {
  const opts = {
    manifest: DEFAULT_MANIFEST,
    trials: DEFAULT_TRIALS,
    format: 'summary',
    recordTrial: null,
    timetrialSummary: false
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--manifest' && argv[i + 1]) {
      opts.manifest = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--trials' && argv[i + 1]) {
      opts.trials = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--record-trial' && argv[i + 1]) {
      opts.recordTrial = argv[i + 1];
      i += 1;
    } else if (arg === '--timetrial-summary') {
      opts.timetrialSummary = true;
    } else if (arg === '--markdown' || arg === '--md') {
      opts.format = 'markdown';
    } else if (arg === '--json') {
      opts.format = 'json';
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage:\n' +
        '  node dev-tools/benchmark_messy_pdfs.cjs [--manifest <path>] [--markdown|--json]\n' +
        '  node dev-tools/benchmark_messy_pdfs.cjs --record-trial <json-or-file> --trials <path> [--manifest <path>]\n' +
        '  node dev-tools/benchmark_messy_pdfs.cjs --timetrial-summary --trials <path> [--manifest <path>] [--markdown|--json]'
      );
      process.exit(0);
    }
  }
  return opts;
}

function resolveEntryPath(p) {
  if (!p) return null;
  if (path.isAbsolute(p)) return p;
  return path.resolve(REPO_ROOT, p);
}

function sha256File(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function countMatches(str, re) {
  const m = str.match(re);
  return m ? m.length : 0;
}

function inspectPdfRaw(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return { exists: false, bytes: 0, sha256: null, pages: null, rawImages: null, hasAcroForm: null, hasStructTree: null, objStm: null };
  }
  const buf = fs.readFileSync(filePath);
  const latin1 = buf.toString('latin1');
  return {
    exists: true,
    bytes: buf.length,
    sha256: sha256File(buf),
    pages: countMatches(latin1, /\/Type\s*\/Page\b(?!\s*s\b)/g),
    rawImages: countMatches(latin1, /\/Subtype\s*\/Image\b/g),
    hasAcroForm: /\/AcroForm\b/.test(latin1),
    hasStructTree: /\/StructTreeRoot\b/.test(latin1),
    objStm: countMatches(latin1, /\/Type\s*\/ObjStm\b/g)
  };
}

const SNELLEN_EXTRA_SET = new Set([
  'E F P T O Z',
  'F P T O Z',
  'E F P T O Z L P E D',
]);

function isExemptCalendarOrSnellen(phrase) {
  const norm = String(phrase || '').trim().replace(/\s+/g, ' ');
  if (!norm) return false;
  if (MessyPdfHeuristics && typeof MessyPdfHeuristics.isCalendarWeekdayRun === 'function' && MessyPdfHeuristics.isCalendarWeekdayRun(norm)) {
    return true;
  }
  if (/^(?:(?:S|M|T|W|Th|F)\s+){4,}(?:S|M|T|W|Th|F)$/i.test(norm)) {
    return true;
  }
  if (MessyPdfHeuristics && typeof MessyPdfHeuristics.isSnellenEyeChartLine === 'function' && MessyPdfHeuristics.isSnellenEyeChartLine(norm)) {
    return true;
  }
  const upper = norm.toUpperCase();
  return SNELLEN_EXTRA_SET.has(upper) || new Set([
    'E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P', 'F E L O P Z D', 'D E F P O T E C',
  ]).has(upper);
}

function stripTagsToLines(html) {
  return String(html || '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '\n')
    .replace(/<\/?(?:p|div|tr|li|h[1-6]|br|table|thead|tbody|tfoot|section|article|header|footer|blockquote|ul|ol)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean);
}

function stripTagsToText(html) {
  return stripTagsToLines(html).join(' ');
}

function inspectHtml(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return {
      exists: false,
      bytes: 0,
      tables: 0,
      images: 0,
      svgs: 0,
      headings: 0,
      thScope: 0,
      emptyTd: 0,
      spacedKerningHits: 0,
      spacedKerningExemptHits: 0,
      spacedKerningNonCalendarHits: 0,
      flattenedPageNCount: 0,
      hasLang: false,
      hasTitle: false,
      textLength: 0
    };
  }
  const html = fs.readFileSync(filePath, 'utf8');
  const lines = stripTagsToLines(html);
  const text = lines.join(' ');
  const kernRe = /\b(?:[A-Za-z][ \t]){3,}[A-Za-z]\b/g;
  const kernMatches = [];
  const nonCalendarKern = [];
  for (const line of lines) {
    const lineHits = line.match(kernRe) || [];
    for (const m of lineHits) {
      kernMatches.push(m);
      if (!isExemptCalendarOrSnellen(line) && !isExemptCalendarOrSnellen(m)) {
        nonCalendarKern.push(m);
      }
    }
  }
  const tdMatches = html.match(/<td\b[^>]*>\s*<\/td>/gi) || [];
  return {
    exists: true,
    bytes: Buffer.byteLength(html, 'utf8'),
    tables: countMatches(html, /<table\b/gi),
    images: countMatches(html, /<img\b/gi),
    svgs: countMatches(html, /<svg\b/gi),
    headings: countMatches(html, /<h[1-6]\b/gi),
    thScope: countMatches(html, /<th\b[^>]*\bscope\s*=/gi),
    emptyTd: tdMatches.length,
    spacedKerningHits: kernMatches.length,
    spacedKerningExemptHits: kernMatches.length - nonCalendarKern.length,
    spacedKerningNonCalendarHits: nonCalendarKern.length,
    flattenedPageNCount: countMatches(text, /\bPage\s+\d+\b/gi),
    hasLang: /<html\b[^>]*\blang\s*=\s*["'][^"']+["']/i.test(html),
    hasTitle: /<title\b[^>]*>\s*\S[\s\S]*?<\/title>/i.test(html),
    textLength: text.length
  };
}

function round4(n) {
  return Number(n.toFixed(4));
}

function normalizeTextToken(value) {
  return String(value == null ? '' : value)
    .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function computeSequenceEditDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = new Array(n + 1);
  let curr = new Array(n + 1);
  for (let j = 0; j <= n; j += 1) prev[j] = j;
  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[n];
}

/**
 * Computes reading-order fidelity between reference and candidate text blocks (0..1)
 * using normalized Kendall tau concordance weighted by block coverage, alongside
 * normalized Levenshtein block edit distance.
 */
function computeReadingOrderScore(referenceBlocks, candidateBlocks) {
  const ref = (Array.isArray(referenceBlocks) ? referenceBlocks : []).map(normalizeTextToken).filter(Boolean);
  const cand = (Array.isArray(candidateBlocks) ? candidateBlocks : []).map(normalizeTextToken).filter(Boolean);
  if (ref.length === 0 && cand.length === 0) {
    return {
      score: 1,
      kendallTau: 1,
      normalizedEditScore: 1,
      coverage: 1,
      matchedBlocks: 0,
      referenceCount: 0,
      candidateCount: 0,
      inversions: 0,
      editDistance: 0,
    };
  }
  const refPositions = new Map();
  ref.forEach((tok, idx) => {
    if (!refPositions.has(tok)) refPositions.set(tok, []);
    refPositions.get(tok).push(idx);
  });
  const mappedOrder = [];
  for (const tok of cand) {
    const queue = refPositions.get(tok);
    if (queue && queue.length > 0) {
      mappedOrder.push(queue.shift());
    }
  }
  const matched = mappedOrder.length;
  let inversions = 0;
  for (let i = 0; i < matched; i += 1) {
    for (let j = i + 1; j < matched; j += 1) {
      if (mappedOrder[i] > mappedOrder[j]) inversions += 1;
    }
  }
  const denomPairs = (matched * (matched - 1)) / 2;
  const kendallTau = matched === 0 ? 0 : (denomPairs === 0 ? 1 : 1 - inversions / denomPairs);
  const coverage = Math.max(ref.length, cand.length) > 0 ? matched / Math.max(ref.length, cand.length) : 0;
  const editDistance = computeSequenceEditDistance(ref, cand);
  const normalizedEditScore = 1 - editDistance / Math.max(ref.length, cand.length);
  return {
    score: round4(kendallTau * coverage),
    kendallTau: round4(kendallTau),
    normalizedEditScore: round4(normalizedEditScore),
    coverage: round4(coverage),
    matchedBlocks: matched,
    referenceCount: ref.length,
    candidateCount: cand.length,
    inversions,
    editDistance,
  };
}

function flattenTableCells(input) {
  if (!Array.isArray(input)) return [];
  const out = [];
  for (const item of input) {
    if (Array.isArray(item)) {
      for (const cell of item) {
        out.push(normalizeTextToken(cell && typeof cell === 'object' ? cell.text : cell));
      }
    } else if (item && typeof item === 'object') {
      out.push(normalizeTextToken(item.text));
    } else {
      out.push(normalizeTextToken(item));
    }
  }
  return out;
}

/**
 * Computes exact/normalized multiset table-cell precision, recall, and F1 (0..1).
 */
function computeTableCellF1(referenceCells, candidateCells) {
  const ref = flattenTableCells(referenceCells);
  const cand = flattenTableCells(candidateCells);
  if (ref.length === 0 && cand.length === 0) {
    return { precision: 1, recall: 1, f1: 1, truePositives: 0, falsePositives: 0, falseNegatives: 0, referenceCount: 0, candidateCount: 0 };
  }
  const refCounts = new Map();
  for (const c of ref) refCounts.set(c, (refCounts.get(c) || 0) + 1);
  let tp = 0;
  for (const c of cand) {
    const left = refCounts.get(c) || 0;
    if (left > 0) {
      tp += 1;
      refCounts.set(c, left - 1);
    }
  }
  const fp = cand.length - tp;
  const fn = ref.length - tp;
  const precision = cand.length > 0 ? tp / cand.length : 0;
  const recall = ref.length > 0 ? tp / ref.length : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  return {
    precision: round4(precision),
    recall: round4(recall),
    f1: round4(f1),
    truePositives: tp,
    falsePositives: fp,
    falseNegatives: fn,
    referenceCount: ref.length,
    candidateCount: cand.length,
  };
}

function normalizeFormField(field) {
  const normKey = (v) => String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (field && typeof field === 'object') {
    const name = normKey(field.name || field.id || '');
    const label = normKey(field.label || field.ariaLabel || '');
    return {
      rawName: String(field.name || field.id || field.label || '').trim(),
      name,
      label,
      displayKey: name || label,
    };
  }
  const k = normKey(field);
  return { rawName: String(field == null ? '' : field).trim(), name: k, label: k, displayKey: k };
}

/**
 * Computes form field/widget recall and label-match rate (0..1).
 */
function computeFormWidgetRecall(referenceFields, candidateFields) {
  const refs = (Array.isArray(referenceFields) ? referenceFields : []).map(normalizeFormField).filter((f) => f.displayKey);
  const cands = (Array.isArray(candidateFields) ? candidateFields : []).map(normalizeFormField).filter((f) => f.displayKey);
  if (refs.length === 0 && cands.length === 0) {
    return { recall: 1, labelMatchRate: 1, precision: 1, matchedCount: 0, labelMatchedCount: 0, referenceCount: 0, candidateCount: 0, missingFields: [] };
  }
  const used = new Set();
  let matched = 0;
  let labelMatched = 0;
  const missingFields = [];

  for (const r of refs) {
    let bestIdx = -1;
    let bestLabelHit = false;
    for (let i = 0; i < cands.length; i += 1) {
      if (used.has(i)) continue;
      const c = cands[i];
      const nameHit = Boolean(r.name && c.name && r.name === c.name);
      const labelHit = Boolean(r.label && c.label && r.label === c.label);
      const crossHit = Boolean((r.name && c.label && r.name === c.label) || (r.label && c.name && r.label === c.name));
      if (nameHit && labelHit) {
        bestIdx = i;
        bestLabelHit = true;
        break;
      }
      if (bestIdx === -1 && (labelHit || nameHit || crossHit)) {
        bestIdx = i;
        bestLabelHit = labelHit || (Boolean(r.label) && crossHit);
      }
    }
    if (bestIdx >= 0) {
      used.add(bestIdx);
      matched += 1;
      if (bestLabelHit) labelMatched += 1;
    } else {
      missingFields.push(r.rawName || r.displayKey);
    }
  }

  return {
    recall: refs.length > 0 ? round4(matched / refs.length) : 1,
    labelMatchRate: refs.length > 0 ? round4(labelMatched / refs.length) : 1,
    precision: cands.length > 0 ? round4(matched / cands.length) : 0,
    matchedCount: matched,
    labelMatchedCount: labelMatched,
    referenceCount: refs.length,
    candidateCount: cands.length,
    missingFields,
  };
}

function normalizeLocalizedDigits(text) {
  return String(text || '')
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06F0))
    .replace(/[\uFF10-\uFF19]/g, (ch) => String(ch.charCodeAt(0) - 0xFF10));
}

function normalizeCanonicalNumericToken(rawTok) {
  let s = String(rawTok || '').replace(/\s+/g, '').replace(/\u2212/g, '-');
  if (!s) return '';
  let sign = '';
  let currency = '';
  let suffix = '';
  if (s.startsWith('-')) {
    sign = '-';
    s = s.slice(1);
  }
  const curM = /^([$€£¥])/.exec(s);
  if (curM) {
    currency = curM[1];
    s = s.slice(1);
    if (!sign && s.startsWith('-')) {
      sign = '-';
      s = s.slice(1);
    }
  }
  if (s.endsWith('%')) {
    suffix = '%';
    s = s.slice(0, -1);
  }
  if (s.includes(',') && s.includes('.')) {
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    if (lastComma > lastDot && /^\d{1,2}$/.test(s.slice(lastComma + 1))) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (s.includes(',')) {
    const parts = s.split(',');
    if (parts.length === 2 && /^\d{1,2}$/.test(parts[1])) {
      s = parts[0] + '.' + parts[1];
    } else if (parts.length >= 2 && parts.slice(1).every((p) => /^\d{3}$/.test(p))) {
      s = parts.join('');
    } else {
      s = s.replace(/,/g, '.');
    }
  }
  if (!/\d/.test(s)) return '';
  return sign + currency + s + suffix;
}

function extractCanonicalNumbers(text) {
  const norm = normalizeLocalizedDigits(text).replace(/\u2212/g, '-');
  const re = /(^|[^\w/$€£¥])?(-?\s*(?:[$€£¥]\s*-?\s*)?\d(?:[\d.,]*\d)?%?)/g;
  const counts = new Map();
  let m;
  while ((m = re.exec(norm)) !== null) {
    let tok = m[2];
    const leadBoundary = m[1];
    const tokStart = m.index + (leadBoundary ? leadBoundary.length : 0);
    const prefix = norm.slice(0, tokStart);
    if (tok.startsWith('-') && ((leadBoundary === undefined && m.index > 0) || /\d\s*$/.test(prefix))) {
      tok = tok.slice(1).trimStart();
    }
    const clean = normalizeCanonicalNumericToken(tok);
    if (!clean) continue;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  }
  return counts;
}

/**
 * Computes canonical numeric exact-match preservation rate (0..1), reusing
 * spaced-hyphen phone/range/date separator safety from multilingual_translation_kit.cjs.
 */
function computeNumericExactMatch(referenceText, candidateText) {
  const refMap = extractCanonicalNumbers(referenceText);
  const candMap = extractCanonicalNumbers(candidateText);
  let totalRef = 0;
  let preserved = 0;
  const missingNumbers = [];
  for (const [tok, expected] of refMap.entries()) {
    totalRef += expected;
    const found = candMap.get(tok) || 0;
    preserved += Math.min(expected, found);
    if (found < expected) {
      missingNumbers.push({ token: tok, expected, found, missing: expected - found });
    }
  }
  const extraNumbers = [];
  for (const [tok, found] of candMap.entries()) {
    const expected = refMap.get(tok) || 0;
    if (found > expected) {
      extraNumbers.push({ token: tok, expected, found, extra: found - expected });
    }
  }
  const exactMatchRate = totalRef === 0 ? 1 : round4(preserved / totalRef);
  return {
    exactMatchRate,
    preservedCount: preserved,
    totalReferenceCount: totalRef,
    missingNumbers,
    extraNumbers,
    isExactMatch: missingNumbers.length === 0 && extraNumbers.length === 0,
  };
}

function evaluateRescueHeuristic(entry, orig, html, pdf) {
  const reasons = [];
  if (!orig.exists) {
    reasons.push('missing_original_pdf');
    return { developerRescueRequired: true, reasons };
  }
  if (entry.expectsOcr && (!html.exists || !pdf.exists)) {
    reasons.push('pending_ocr_or_vision_transcription');
  } else {
    if (!html.exists) reasons.push('missing_rebuilt_html');
    if (!pdf.exists) reasons.push('missing_rebuilt_pdf');
  }
  if (html.exists) {
    if (html.spacedKerningNonCalendarHits >= 3) reasons.push('non_calendar_kerning_runs');
    if (entry.expectsTables && html.tables === 0) reasons.push('expected_tables_missing_in_html');
    if (entry.expectsImages && html.images === 0 && html.svgs === 0) reasons.push('expected_visuals_missing_in_html');
    if (html.emptyTd > 0) reasons.push('empty_td_cells_pdfua2_risk');
    if (html.textLength >= 1500 && html.headings === 0) reasons.push('no_headings_in_long_doc');
    if (!html.hasLang) reasons.push('missing_html_lang');
    if (!html.hasTitle) reasons.push('missing_html_title');
  }
  return {
    developerRescueRequired: reasons.length > 0,
    reasons
  };
}

function runBenchmark(manifestPath) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const docs = Array.isArray(manifest.documents) ? manifest.documents : [];
  const results = docs.map((entry) => {
    const origPath = resolveEntryPath(entry.originalPdf);
    const htmlPath = resolveEntryPath(entry.rebuiltHtml);
    const pdfPath = resolveEntryPath(entry.rebuiltPdf);
    const orig = inspectPdfRaw(origPath);
    const html = inspectHtml(htmlPath);
    const pdf = inspectPdfRaw(pdfPath);
    const shaMatch = orig.exists && entry.sha256 ? orig.sha256 === entry.sha256 : null;
    const rescue = evaluateRescueHeuristic(entry, orig, html, pdf);
    return {
      id: entry.id,
      archetype: entry.archetype,
      title: entry.title,
      sourceCollection: entry.sourceCollection,
      origExists: orig.exists,
      origBytes: orig.bytes,
      origSha256Match: shaMatch,
      origPagesRaw: orig.pages,
      origRawImages: orig.rawImages,
      origHasAcroForm: orig.hasAcroForm,
      origHasStructTree: orig.hasStructTree,
      origObjStm: orig.objStm,
      htmlExists: html.exists,
      htmlBytes: html.bytes,
      htmlTables: html.tables,
      htmlImages: html.images,
      htmlSvgs: html.svgs,
      htmlHeadings: html.headings,
      htmlThScope: html.thScope,
      htmlEmptyTd: html.emptyTd,
      htmlKerningHits: html.spacedKerningHits,
      htmlKerningExemptHits: html.spacedKerningExemptHits,
      htmlKerningNonCalendarHits: html.spacedKerningNonCalendarHits,
      htmlFlattenedPageN: html.flattenedPageNCount,
      pdfExists: pdf.exists,
      pdfBytes: pdf.bytes,
      pdfHasStructTree: pdf.hasStructTree,
      alloflowRescueRequired: rescue.developerRescueRequired,
      rescueReasons: rescue.reasons,
      equidox: COMPETITOR_PLACEHOLDER,
      commonlook: COMPETITOR_PLACEHOLDER,
      adobeAcrobatPro: COMPETITOR_PLACEHOLDER
    };
  });

  const byArchetype = {};
  for (const r of results) {
    if (!byArchetype[r.archetype]) {
      byArchetype[r.archetype] = { total: 0, htmlPresent: 0, pdfPresent: 0, rescueRequired: 0, tablesRecovered: 0, imagesRecovered: 0, kerningFlags: 0 };
    }
    const b = byArchetype[r.archetype];
    b.total += 1;
    if (r.htmlExists) b.htmlPresent += 1;
    if (r.pdfExists) b.pdfPresent += 1;
    if (r.alloflowRescueRequired) b.rescueRequired += 1;
    if (r.htmlTables > 0) b.tablesRecovered += 1;
    if (r.htmlImages > 0 || r.htmlSvgs > 0) b.imagesRecovered += 1;
    if (r.htmlKerningNonCalendarHits > 0) b.kerningFlags += 1;
  }

  return {
    schema: manifest.schema || 'alloflow.messy_pdf_benchmark.v1',
    measuredAt: new Date().toISOString(),
    manifestPath: path.relative(REPO_ROOT, manifestPath).replace(/\\/g, '/'),
    totals: {
      documents: results.length,
      originalsFound: results.filter((r) => r.origExists).length,
      sha256Verified: results.filter((r) => r.origSha256Match === true).length,
      htmlPresent: results.filter((r) => r.htmlExists).length,
      pdfPresent: results.filter((r) => r.pdfExists).length,
      alloflowRescueRequired: results.filter((r) => r.alloflowRescueRequired).length,
      alloflowCleanAutomated: results.filter((r) => !r.alloflowRescueRequired).length,
      rescueRatePct: results.length ? Number(((results.filter((r) => r.alloflowRescueRequired).length / results.length) * 100).toFixed(1)) : 0,
      equidox: COMPETITOR_PLACEHOLDER,
      commonlook: COMPETITOR_PLACEHOLDER,
      adobeAcrobatPro: COMPETITOR_PLACEHOLDER
    },
    byArchetype,
    results
  };
}

function loadTrialPayload(rawOrPath) {
  const trimmed = String(rawOrPath || '').trim();
  if (!trimmed) throw new Error('Empty --record-trial payload');
  if (trimmed.startsWith('{')) {
    return JSON.parse(trimmed);
  }
  const fp = path.resolve(trimmed);
  if (!fs.existsSync(fp)) throw new Error(`Trial input file not found: ${fp}`);
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

function validateTrialRecord(record, docMap) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new Error('Trial record must be a JSON object');
  }
  const docId = String(record.docId || '').trim();
  if (!docId || !docMap.has(docId)) {
    throw new Error(`Unknown or missing docId: ${docId || '(empty)'}`);
  }
  const tool = String(record.tool || '').trim().toLowerCase();
  if (!ALLOWED_TOOLS.includes(tool)) {
    throw new Error(`Invalid tool "${tool}". Allowed: ${ALLOWED_TOOLS.join(', ')}`);
  }
  const reviewerId = String(record.reviewerId || '').trim();
  if (!reviewerId) {
    throw new Error('reviewerId is required');
  }
  const activeMinutes = record.activeMinutes;
  if (typeof activeMinutes !== 'number' || !Number.isFinite(activeMinutes) || activeMinutes < 0) {
    throw new Error('activeMinutes must be a finite number >= 0');
  }
  let wallClockMinutes = null;
  if (record.wallClockMinutes !== undefined && record.wallClockMinutes !== null) {
    if (typeof record.wallClockMinutes !== 'number' || !Number.isFinite(record.wallClockMinutes) || record.wallClockMinutes < 0) {
      throw new Error('wallClockMinutes must be a finite number >= 0 when provided');
    }
    wallClockMinutes = record.wallClockMinutes;
  }
  if (typeof record.developerRescueRequired !== 'boolean') {
    throw new Error('developerRescueRequired must be boolean');
  }
  const licenseEvidence = String(record.licenseEvidence || '').trim();
  if (COMPETITOR_TOOLS.has(tool) && !licenseEvidence) {
    throw new Error(`licenseEvidence is required for licensed competitor tool "${tool}"`);
  }
  const rawRubric = record.rubric || {};
  if (typeof rawRubric !== 'object' || Array.isArray(rawRubric)) {
    throw new Error('rubric must be an object');
  }
  const rubric = {};
  for (const k of RUBRIC_KEYS) {
    const v = rawRubric[k];
    if (v === undefined || v === null) {
      rubric[k] = null;
    } else if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 3) {
      rubric[k] = v;
    } else {
      throw new Error(`rubric.${k} must be an integer 0..3 or null`);
    }
  }
  return {
    docId,
    archetype: docMap.get(docId).archetype,
    tool,
    toolVersion: String(record.toolVersion || '').trim() || 'unspecified',
    reviewerId,
    recordedAt: record.recordedAt && !Number.isNaN(Date.parse(record.recordedAt))
      ? new Date(record.recordedAt).toISOString()
      : new Date().toISOString(),
    activeMinutes: Number(activeMinutes.toFixed(2)),
    wallClockMinutes: wallClockMinutes === null ? null : Number(wallClockMinutes.toFixed(2)),
    developerRescueRequired: record.developerRescueRequired,
    rescueReason: String(record.rescueReason || '').trim(),
    licenseEvidence: licenseEvidence || 'local-open-source',
    atTested: String(record.atTested || '').trim(),
    rubric,
    notes: String(record.notes || '').trim()
  };
}

function readTrialsStore(trialsPath) {
  if (!fs.existsSync(trialsPath)) {
    return {
      schema: 'alloflow.messy_pdf_benchmark.time_trials.v1',
      trials: []
    };
  }
  const parsed = JSON.parse(fs.readFileSync(trialsPath, 'utf8'));
  return {
    schema: parsed.schema || 'alloflow.messy_pdf_benchmark.time_trials.v1',
    trials: Array.isArray(parsed.trials) ? parsed.trials : []
  };
}

function writeTrialsStoreAtomic(trialsPath, store) {
  fs.mkdirSync(path.dirname(trialsPath), { recursive: true });
  const tmpPath = `${trialsPath}.tmp-${process.pid}`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(store, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, trialsPath);
}

function computeMedian(nums) {
  if (!nums.length) return null;
  const sorted = nums.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? Number(sorted[mid].toFixed(2))
    : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));
}

function computeMean(nums) {
  if (!nums.length) return null;
  return Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2));
}

function classifyTrialOrigin(row) {
  if (!row || typeof row !== 'object') return 'unclassified';
  const rawOrigin = String(row.origin || row.dataOrigin || row.source || '').trim().toLowerCase();
  if (row.simulated === true || rawOrigin === 'simulated' || rawOrigin === 'synthetic') return 'simulated';
  if (row.simulated === false || rawOrigin === 'human_measured' || rawOrigin === 'human' || rawOrigin === 'spot_check' || String(row.reviewerId || '').trim()) {
    return 'human_measured';
  }
  return 'unclassified';
}

function getTrialMinutes(row) {
  if (!row || typeof row !== 'object') return null;
  if (typeof row.activeMinutes === 'number' && Number.isFinite(row.activeMinutes) && row.activeMinutes >= 0) {
    return row.activeMinutes;
  }
  if (typeof row.elapsedMinutes === 'number' && Number.isFinite(row.elapsedMinutes) && row.elapsedMinutes >= 0) {
    return row.elapsedMinutes;
  }
  if (typeof row.durationMinutes === 'number' && Number.isFinite(row.durationMinutes) && row.durationMinutes >= 0) {
    return row.durationMinutes;
  }
  if (typeof row.durationSeconds === 'number' && Number.isFinite(row.durationSeconds) && row.durationSeconds >= 0) {
    return row.durationSeconds / 60;
  }
  return null;
}

function buildRoiTelemetry(humanMinsPerPage, humanMinsPerDoc) {
  // Strictly labeled illustrative assumptions — NEVER competitor trial claims.
  const assumedStaffHourlyUsd = 45;
  const assumedAgencyLowUsdPerPage = 15;
  const assumedAgencyHighUsdPerPage = 50;
  return {
    basis: 'ILLUSTRATIVE_ASSUMPTION_NOT_COMPETITOR_TRIAL',
    humanMeasuredOnly: true,
    competitorStatus: COMPETITOR_PLACEHOLDER,
    complianceClaim: false,
    assumedStaffHourlyUsd,
    assumedManualVendorUsdPerPageRange: [assumedAgencyLowUsdPerPage, assumedAgencyHighUsdPerPage],
    estimatedInternalReviewUsdPerDoc: humanMinsPerDoc == null ? null : Number(((humanMinsPerDoc / 60) * assumedStaffHourlyUsd).toFixed(2)),
    estimatedInternalReviewUsdPerPage: humanMinsPerPage == null ? null : Number(((humanMinsPerPage / 60) * assumedStaffHourlyUsd).toFixed(2)),
    estimatedSavingsPerPageUsdRange: humanMinsPerPage == null
      ? null
      : [
          Number((assumedAgencyLowUsdPerPage - (humanMinsPerPage / 60) * assumedStaffHourlyUsd).toFixed(2)),
          Number((assumedAgencyHighUsdPerPage - (humanMinsPerPage / 60) * assumedStaffHourlyUsd).toFixed(2)),
        ],
  };
}

function summarizeTimeTrials(manifestOrTrials, maybeTrialsPath) {
  // Dual signature support:
  //   1. Legacy Wave 26: summarizeTimeTrials(manifestPath, trialsPath)
  //   2. Wave 39:        summarizeTimeTrials(trialsPathOrArray)
  let docs = [];
  let docMap = new Map();
  let trials = [];
  if (maybeTrialsPath !== undefined) {
    const manifest = JSON.parse(fs.readFileSync(manifestOrTrials, 'utf8'));
    docs = Array.isArray(manifest.documents) ? manifest.documents : [];
    docMap = new Map(docs.map((d) => [d.id, d]));
    trials = readTrialsStore(maybeTrialsPath).trials;
  } else if (Array.isArray(manifestOrTrials)) {
    trials = manifestOrTrials;
  } else if (typeof manifestOrTrials === 'string') {
    const parsed = readTrialsStore(manifestOrTrials);
    trials = parsed.trials;
  }

  const originCounts = { human_measured: 0, simulated: 0, unclassified: 0 };
  const humanMinutesPerDoc = [];
  const humanMinutesPerPage = [];
  for (const row of trials) {
    const origin = classifyTrialOrigin(row);
    originCounts[origin] = (originCounts[origin] || 0) + 1;
    if (origin !== 'human_measured') continue;
    const mins = getTrialMinutes(row);
    if (mins !== null) {
      humanMinutesPerDoc.push(mins);
      const pages = Number((row && (row.pages ?? row.pageCount)) || 0);
      if (Number.isFinite(pages) && pages > 0) {
        humanMinutesPerPage.push(mins / pages);
      }
    }
  }

  const byTool = {};
  for (const tool of ALLOWED_TOOLS) {
    const entries = trials.filter((t) => t && String(t.tool || 'alloflow').toLowerCase() === tool);
    if (entries.length === 0) {
      byTool[tool] = {
        status: COMPETITOR_TOOLS.has(tool) ? COMPETITOR_PLACEHOLDER : 'NO_TRIALS_RECORDED',
        trialCount: 0,
        uniqueDocs: 0,
        activeMinutesMean: null,
        activeMinutesMedian: null,
        rescueRatePct: null,
        rubricMean: null,
        byArchetype: {}
      };
      continue;
    }
    const mins = entries.map(getTrialMinutes).filter((n) => n !== null);
    const rescues = entries.filter((e) => e.developerRescueRequired === true).length;
    const rubricVals = [];
    for (const e of entries) {
      for (const k of RUBRIC_KEYS) {
        if (e.rubric && typeof e.rubric[k] === 'number') rubricVals.push(e.rubric[k]);
      }
    }
    const byArch = {};
    for (const e of entries) {
      const arch = e.archetype || (docMap.get(e.docId) && docMap.get(e.docId).archetype) || 'unknown';
      if (!byArch[arch]) byArch[arch] = { trialCount: 0, mins: [], rescues: 0 };
      byArch[arch].trialCount += 1;
      const m = getTrialMinutes(e);
      if (m !== null) byArch[arch].mins.push(m);
      if (e.developerRescueRequired) byArch[arch].rescues += 1;
    }
    const byArchetypeSummary = {};
    for (const [arch, agg] of Object.entries(byArch)) {
      byArchetypeSummary[arch] = {
        trialCount: agg.trialCount,
        activeMinutesMean: computeMean(agg.mins),
        activeMinutesMedian: computeMedian(agg.mins),
        rescueRatePct: Number(((agg.rescues / agg.trialCount) * 100).toFixed(1))
      };
    }
    const hasHuman = entries.some((e) => classifyTrialOrigin(e) === 'human_measured');
    const allSimulated = entries.every((e) => classifyTrialOrigin(e) === 'simulated');
    byTool[tool] = {
      status: allSimulated ? 'SIMULATED_ONLY_NOT_HUMAN_TRIAL' : (hasHuman ? 'RECORDED_HUMAN_TRIALS' : 'UNCLASSIFIED_TRIALS'),
      trialCount: entries.length,
      uniqueDocs: new Set(entries.map((e) => e.docId)).size,
      activeMinutesMean: computeMean(mins),
      activeMinutesMedian: computeMedian(mins),
      rescueRatePct: Number(((rescues / entries.length) * 100).toFixed(1)),
      rubricMean: computeMean(rubricVals),
      byArchetype: byArchetypeSummary
    };
  }

  const medianMinutesPerDoc = computeMedian(humanMinutesPerDoc);
  const medianMinutesPerPage = computeMedian(humanMinutesPerPage);

  return {
    schema: 'alloflow.messy_pdf_benchmark.time_trial_summary.v1',
    measuredAt: new Date().toISOString(),
    corpusSize: docs.length,
    totalTrialsRecorded: trials.length,
    dataOriginCounts: originCounts,
    humanMeasuredCount: originCounts.human_measured,
    simulatedCount: originCounts.simulated,
    medianMinutesPerDoc,
    medianMinutesPerPage,
    roiComparison: buildRoiTelemetry(medianMinutesPerPage, medianMinutesPerDoc),
    complianceClaim: false,
    byTool
  };
}

function formatTimeTrialMarkdown(summary) {
  const lines = [];
  lines.push('# Blind 25-PDF Benchmark — Human Time-Trial Summary');
  lines.push('');
  lines.push(`- **Measured at:** \`${summary.measuredAt}\``);
  lines.push(`- **Corpus denominator:** ${summary.corpusSize} frozen PDFs · **Recorded trials:** ${summary.totalTrialsRecorded}`);
  lines.push('');
  lines.push('| Tool | Status | Trials (Unique Docs) | Mean Active Min | Median Active Min | Rescue Rate % | Rubric Mean (0–3) |');
  lines.push('|---|---|---:|---:|---:|---:|---:|');
  for (const tool of ALLOWED_TOOLS) {
    const t = summary.byTool[tool];
    lines.push(
      `| \`${tool}\` | \`${t.status}\` | ${t.trialCount} (${t.uniqueDocs}) | ${t.activeMinutesMean ?? '—'} | ${t.activeMinutesMedian ?? '—'} | ${t.rescueRatePct == null ? '—' : `${t.rescueRatePct}%`} | ${t.rubricMean ?? '—'} |`
    );
  }
  lines.push('');
  lines.push('> Unrun commercial competitors remain `NOT_RUN_REQUIRES_LICENSE`. Recorded human timings do not certify WCAG 2.2 AA or PDF/UA conformance.');
  return lines.join('\n');
}

function escapeMd(value) {
  return String(value == null ? '' : value).replace(/\|/g, '\\|');
}

function formatMarkdown(report) {
  const lines = [];
  lines.push('# Blind 25-PDF Messy-PDF Benchmark — Automated Baseline');
  lines.push('');
  lines.push(`- **Measured at:** \`${report.measuredAt}\``);
  lines.push(`- **Manifest:** \`${report.manifestPath}\``);
  lines.push(`- **Originals found / SHA-256 verified:** ${report.totals.originalsFound}/${report.totals.documents} found, ${report.totals.sha256Verified}/${report.totals.documents} SHA-256 match`);
  lines.push(`- **Rebuilt outputs present:** HTML ${report.totals.htmlPresent}/${report.totals.documents}, PDF ${report.totals.pdfPresent}/${report.totals.documents}`);
  lines.push(`- **Automated rescue-rate heuristic:** ${report.totals.alloflowRescueRequired}/${report.totals.documents} (${report.totals.rescueRatePct}%) require rebuild/OCR/repair`);
  lines.push(`- **External tool baselines:** Equidox=\`${COMPETITOR_PLACEHOLDER}\`, CommonLook=\`${COMPETITOR_PLACEHOLDER}\`, Adobe Acrobat Pro=\`${COMPETITOR_PLACEHOLDER}\``);
  lines.push('');
  lines.push('| ID | Archetype | Title | Orig Bytes | HTML Tbl/Img/Svg | Kern (non-cal) | Page N | Rescue? | Reasons | Equidox | CommonLook | Adobe Acrobat Pro |');
  lines.push('|---|---|---|---:|---:|---:|---:|---|---|---|---|---|');
  for (const r of report.results) {
    lines.push(
      `| \`${r.id}\` | \`${r.archetype}\` | ${escapeMd(r.title)} | ${r.origBytes} | ${r.htmlExists ? `${r.htmlTables}/${r.htmlImages}/${r.htmlSvgs}` : '—'} | ${r.htmlExists ? r.htmlKerningNonCalendarHits : '—'} | ${r.htmlExists ? r.htmlFlattenedPageN : '—'} | ${r.alloflowRescueRequired ? 'YES' : 'NO'} | ${escapeMd(r.rescueReasons.join(', ') || 'none')} | ${COMPETITOR_PLACEHOLDER} | ${COMPETITOR_PLACEHOLDER} | ${COMPETITOR_PLACEHOLDER} |`
    );
  }
  lines.push('');
  lines.push('> Automated heuristics flag structural defects only; they never certify WCAG 2.2 AA or PDF/UA conformance. Human AT review is required under `SCOREBOARD_PROTOCOL.md`.');
  return lines.join('\n');
}

function formatSummary(report) {
  const lines = [];
  lines.push(`Messy-PDF Benchmark (${report.totals.documents} docs) — ${report.manifestPath}`);
  lines.push(`Originals: ${report.totals.originalsFound}/${report.totals.documents} (SHA-256 verified: ${report.totals.sha256Verified})`);
  lines.push(`Rebuilt: HTML ${report.totals.htmlPresent}, PDF ${report.totals.pdfPresent}`);
  lines.push(`Rescue heuristic: ${report.totals.alloflowRescueRequired}/${report.totals.documents} (${report.totals.rescueRatePct}%) flagged`);
  lines.push(`Competitors: Equidox=${COMPETITOR_PLACEHOLDER} | CommonLook=${COMPETITOR_PLACEHOLDER} | Adobe=${COMPETITOR_PLACEHOLDER}`);
  lines.push('');
  for (const [arch, s] of Object.entries(report.byArchetype)) {
    lines.push(`  ${arch.padEnd(20)} total=${s.total} html=${s.htmlPresent} pdf=${s.pdfPresent} tbl=${s.tablesRecovered} img=${s.imagesRecovered} kern=${s.kerningFlags} rescue=${s.rescueRequired}`);
  }
  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.manifest)) {
    console.error(`Manifest not found: ${opts.manifest}`);
    process.exit(1);
  }

  if (opts.recordTrial) {
    const manifest = JSON.parse(fs.readFileSync(opts.manifest, 'utf8'));
    const docMap = new Map((manifest.documents || []).map((d) => [d.id, d]));
    const raw = loadTrialPayload(opts.recordTrial);
    const validated = validateTrialRecord(raw, docMap);
    const store = readTrialsStore(opts.trials);
    store.trials.push(validated);
    writeTrialsStoreAtomic(opts.trials, store);
    console.log(JSON.stringify({ ok: true, trialsPath: opts.trials, totalTrials: store.trials.length, recorded: validated }, null, 2));
    return;
  }

  if (opts.timetrialSummary) {
    const summary = summarizeTimeTrials(opts.manifest, opts.trials);
    if (opts.format === 'json') {
      console.log(JSON.stringify(summary, null, 2));
    } else if (opts.format === 'markdown') {
      console.log(formatTimeTrialMarkdown(summary));
    } else {
      console.log(formatTimeTrialMarkdown(summary));
    }
    return;
  }

  const report = runBenchmark(opts.manifest);
  if (opts.format === 'json') {
    console.log(JSON.stringify(report, null, 2));
  } else if (opts.format === 'markdown') {
    console.log(formatMarkdown(report));
  } else {
    console.log(formatSummary(report));
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  ALLOWED_TOOLS,
  COMPETITOR_PLACEHOLDER,
  RUBRIC_KEYS,
  isExemptCalendarOrSnellen,
  inspectHtml,
  computeReadingOrderScore,
  computeTableCellF1,
  computeFormWidgetRecall,
  computeNumericExactMatch,
  validateTrialRecord,
  summarizeTimeTrials,
  formatTimeTrialMarkdown,
  runBenchmark
};
