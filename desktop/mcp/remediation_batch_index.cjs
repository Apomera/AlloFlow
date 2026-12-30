'use strict';
// Deterministic, zero-dependency Batch Review Hub generator for AlloFlow MCP.
// Scans a local remediation output folder (flat batch output, per-document subfolders,
// or nested remediated_documents/* layout) and generates WCAG 2.2 AA self-contained
// 00_START_HERE.html + index.html + README.txt directly from the real on-disk files.
// Never makes network calls, never writes .json files into the deliverable directory,
// and never hides incomplete AI semantic audits, held PDFs, or verification warnings.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { imageReview, layoutReview, pdfDraftLabels, pdfImageReview } = require('./remediation_image_review.cjs');

const MAX_BATCH_DOCS = 2000;
const SKIP_DIR_NAMES = new Set(['_work', '.git', 'node_modules', '__pycache__', '.cache', 'tmp']);
const HUB_FILE_NAMES = new Set(['00_start_here.html', 'add_to_website.html', 'review_changes.html', 'index.html', 'readme.txt', '_headers', 'robots.txt']);
const KNOWN_PORTAL_JSON_RE = /(?:^|\/)(?:REVIEW_CHANGES\.json|[^/]+\.html\.translation\.json|showcase_summary\.json|verapdf_batch_certificate\.json|usm_portfolio_manifest\.json|integrity_verification_report\.json|[^/]+_bundle_manifest\.json)$/i;
const HUB_GENERATOR = 'AlloFlow pdf_remediate_build_batch_index';
const HUB_README_MARKER = 'Open 00_START_HERE.html (or index.html)';

const LANG_LABELS = Object.freeze({
  ar: 'Arabic (RTL)',
  es: 'Spanish',
  pt: 'Portuguese',
  fr: 'French',
  so: 'Somali',
  km: 'Khmer',
  vi: 'Vietnamese',
  ach: 'Acholi',
  ln: 'Lingala',
  rw: 'Kinyarwanda',
  zh: 'Chinese',
  'zh-hans': 'Chinese (Simplified)',
  'zh-hant': 'Chinese (Traditional)',
  ru: 'Russian',
  uk: 'Ukrainian',
  de: 'German',
  it: 'Italian',
  fa: 'Persian (RTL)',
  prs: 'Dari (RTL)',
  he: 'Hebrew (RTL)',
  ur: 'Urdu (RTL)',
  ps: 'Pashto (RTL)',
  sw: 'Swahili',
  am: 'Amharic',
  ti: 'Tigrinya',
  ne: 'Nepali',
  bn: 'Bengali',
  ht: 'Haitian Creole',
  ko: 'Korean',
  ja: 'Japanese',
});

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function encodeRelHref(relPath) {
  return String(relPath || '')
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

function readBoundedFileNoFollow(filePath, maxBytes = 32 * 1024 * 1024) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('Rejected symlink, non-file, or oversized file.');
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('Rejected non-file or oversized file.');
    }
    return fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function writeFileAtomic(targetPath, content) {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
  const stamp = `${process.pid}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const tmpPath = `${targetPath}.${stamp}.tmp`;
  let renamed = false;
  try {
    const fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    try {
      let off = 0;
      while (off < buf.length) {
        const n = fs.writeSync(fd, buf, off, buf.length - off);
        if (n <= 0) throw new Error(`Short write while saving ${path.basename(targetPath)}`);
        off += n;
      }
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmpPath, targetPath);
    renamed = true;
  } finally {
    if (!renamed) {
      try { fs.unlinkSync(tmpPath); } catch (_) {}
    }
  }
}

function isRegularDirectoryNoFollow(dirPath) {
  try {
    const ls = fs.lstatSync(dirPath);
    return !ls.isSymbolicLink() && ls.isDirectory();
  } catch (_) {
    return false;
  }
}

function sha256File(filePath) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) {
    throw new Error('Refusing to hash symlink or non-file: ' + path.basename(String(filePath)));
  }
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const chunk = Buffer.allocUnsafe(65536);
    let bytesRead;
    while ((bytesRead = fs.readSync(fd, chunk, 0, chunk.length, null)) > 0) {
      hash.update(chunk.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

function isInsideRoot(rootReal, candidatePath) {
  try {
    const resolved = fs.realpathSync(candidatePath);
    const norm = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
    const r = norm(rootReal);
    const c = norm(resolved);
    const sep = r.endsWith(path.sep) ? '' : path.sep;
    return c === r || c.startsWith(r + sep);
  } catch (_) {
    return false;
  }
}

function decodeHtmlEntities(s) {
  return String(s || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/&ndash;/gi, '\u2013')
    .replace(/&mdash;/gi, '\u2014')
    .replace(/\s+/g, ' ')
    .trim();
}

function humanizeStem(stem) {
  return String(stem || 'Document')
    .replace(/^\d+[_-]+/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b[a-z]/g, (ch) => ch.toUpperCase()) || 'Untitled Document';
}

// Pure-Node PDF metadata scanner (zero external dependencies; inflates FlateDecode /ObjStm
// so compressed PDF 1.5+/2.0 object streams are inspected accurately for MediaBox & Widgets).
function inspectPdfQuick(filePath) {
  const empty = { numPages: 0, widgets: 0, isSlide16x9: false, landscapePages: 0, pageDims: [] };
  let buf;
  if (Buffer.isBuffer(filePath)) {
    if (filePath.length > 128 * 1024 * 1024) return empty;
    buf = filePath;
  } else {
    try {
      buf = readBoundedFileNoFollow(filePath, 128 * 1024 * 1024);
    } catch (_) {
      return empty;
    }
  }
  const chunks = [buf.toString('latin1')];

  // Inflate compressed object streams (/ObjStm) so PDF 2.0 / pdf-lib compressed objects
  // carrying /Subtype /Widget or /Type /Page /MediaBox are visible too.
  let pos = 0;
  let inflatedCount = 0;
  let totalInflatedBytes = 0;
  const MAX_INFLATE_STREAMS = 120;
  const MAX_SINGLE_INFLATE_BYTES = 16 * 1024 * 1024;
  const MAX_TOTAL_INFLATE_BYTES = 32 * 1024 * 1024;
  while (inflatedCount < MAX_INFLATE_STREAMS && totalInflatedBytes < MAX_TOTAL_INFLATE_BYTES) {
    const objStmIdx = buf.indexOf('/ObjStm', pos);
    if (objStmIdx === -1) break;
    const streamKw = buf.indexOf('stream', objStmIdx);
    if (streamKw === -1 || streamKw - objStmIdx > 400) {
      pos = objStmIdx + 7;
      continue;
    }
    let dataStart = streamKw + 6;
    if (buf[dataStart] === 0x0d && buf[dataStart + 1] === 0x0a) dataStart += 2;
    else if (buf[dataStart] === 0x0a || buf[dataStart] === 0x0d) dataStart += 1;
    const endStream = buf.indexOf('endstream', dataStart);
    if (endStream === -1) break;
    pos = endStream + 9;
    const slice = buf.subarray(dataStart, endStream);
    if (slice.length > 0 && slice.length <= 8 * 1024 * 1024) {
      try {
        const cap = Math.min(MAX_SINGLE_INFLATE_BYTES, MAX_TOTAL_INFLATE_BYTES - totalInflatedBytes);
        const inflated = zlib.inflateSync(slice, { maxOutputLength: cap });
        totalInflatedBytes += inflated.length;
        chunks.push(inflated.toString('latin1'));
        inflatedCount++;
      } catch (_) {
        // Non-Flate, partial, or oversized stream: skip safely
      }
    }
  }

  const combined = chunks.join('\n');
  const pageMatches = combined.match(/\/Type\s*\/Page\b(?!s)/g) || [];
  let numPages = pageMatches.length;

  const widgetMatches = combined.match(/\/Subtype\s*\/Widget\b/g) || [];
  const widgets = widgetMatches.length;

  // Inspect /MediaBox [x1 y1 x2 y2] dimensions across page dictionaries
  const boxRe = /\/MediaBox\s*\[\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s*\]/g;
  const boxes = [];
  let bm;
  while ((bm = boxRe.exec(combined)) !== null) {
    const w = Math.abs(parseFloat(bm[3]) - parseFloat(bm[1]));
    const h = Math.abs(parseFloat(bm[4]) - parseFloat(bm[2]));
    if (w > 50 && h > 50) boxes.push([Math.round(w * 10) / 10, Math.round(h * 10) / 10]);
  }
  if (!numPages && boxes.length) numPages = boxes.length;

  let landscapePages = 0;
  let slide16x9Pages = 0;
  for (const [w, h] of boxes) {
    if (w > h) {
      landscapePages++;
      const ratio = w / h;
      if (ratio >= 1.65 && ratio <= 1.90) slide16x9Pages++;
    }
  }
  const boxDenom = boxes.length || numPages || 1;
  const isSlide16x9 = boxes.length > 0 && slide16x9Pages >= Math.ceil(boxDenom * 0.5);

  return {
    numPages,
    widgets,
    isSlide16x9,
    landscapePages,
    pageDims: boxes.slice(0, 3),
    draftPdfLabels: pdfDraftLabels(combined),
  };
}

function parseWebHtmlMeta(webPath) {
  if (!webPath || !fs.existsSync(webPath)) {
    return { title: '', lang: 'en', dir: 'ltr', hasRtl: false, prematureSignoff: false };
  }
  let html = '';
  try {
    html = readBoundedFileNoFollow(webPath, 32 * 1024 * 1024).toString('utf8');
  } catch (_) {
    return { title: '', lang: 'en', dir: 'ltr', hasRtl: false, prematureSignoff: false };
  }
  const headM = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  const titleM = (headM && headM[1].match(/<title[^>]*>([\s\S]*?)<\/title>/i))
    || html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '').match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1M = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const rawTitle = titleM ? decodeHtmlEntities(titleM[1].replace(/<[^>]+>/g, '')) : '';
  const rawH1 = h1M ? decodeHtmlEntities(h1M[1].replace(/<[^>]+>/g, '')) : '';
  const title = (rawTitle && !/^Accessible Document\b/i.test(rawTitle) && !/^[0-9a-f]{8}[-_][0-9a-f]{4}/i.test(rawTitle))
    ? rawTitle
    : (rawH1 || rawTitle);

  const htmlTag = (html.match(/<html\b[^>]*>/i) || [''])[0];
  const langM = htmlTag.match(/\blang\s*=\s*["']([^"']+)["']/i);
  const dirM = htmlTag.match(/\bdir\s*=\s*["']([^"']+)["']/i);
  const lang = langM ? langM[1].trim().toLowerCase() : 'en';
  const dir = dirM ? dirM[1].trim().toLowerCase() : 'ltr';
  const hasRtl = dir === 'rtl' || /\bdir\s*=\s*["']rtl["']/i.test(html) || /[\u0600-\u06FF\u0590-\u05FF]/.test(html);
  const visible = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const prematureSignoff = /Reviewed by a person/i.test(visible);
  const mathMlCount = (visible.match(/<math\b/gi) || []).length;
  const isOcr = /\bdata-allo-ocr(?:=|[\s>])|OCR_DRAFT_NEEDS_PROOFREAD|OCR draft/i.test(visible);

  return { title, lang, dir, hasRtl, prematureSignoff, mathMlCount, isOcr, imageReview: imageReview(html), layoutReview: layoutReview(html) };
}

function parseReportHtml(reportPath) {
  const empty = {
    present: false,
    aiComplete: false,
    aiUnavailable: false,
    pendingFinalAi: false,
    prematureSignoff: false,
    beforeFailed: null,
    beforeRules: null,
    afterFailed: null,
    afterPassed: null,
    profile: 'UA-2',
    axeViolations: null,
    eaFailures: null,
    headlineScore: null,
    verdictLevel: null,
  };
  if (!reportPath || !fs.existsSync(reportPath)) return empty;
  let html = '';
  try {
    html = readBoundedFileNoFollow(reportPath, 32 * 1024 * 1024).toString('utf8');
  } catch (_) {
    return empty;
  }
  const plain = decodeHtmlEntities(
    html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  );

  const aiComplete = /AI semantic review:\s*complete/i.test(plain);
  const aiUnavailable = /AI semantic review:\s*(?:unavailable|not-run|incomplete)/i.test(plain);
  const pendingFinalAi = /PENDING FINAL AI/i.test(plain);
  const prematureSignoff = /Reviewed by a person/i.test(plain);
  const profile = (/PDF\/UA-1/i.test(plain) && !/PDF\/UA-2/i.test(plain)) ? 'UA-1' : 'UA-2';

  let beforeFailed = null;
  let beforeRules = null;
  const beforeM = plain.match(/Original[^.]{0,140}?(\d[\d,]*)\s+failed\s+(?:checks?)?(?:\s*\((\d[\d,]*)\s+rules?\))?/i)
    || plain.match(/Baseline[^.]{0,140}?(\d[\d,]*)\s+failed(?:\s+checks?)?(?:\s*\((\d[\d,]*)\s+rules?\))?/i)
    || plain.match(/Before[^.]{0,140}?(\d[\d,]*)\s+failed/i);
  if (beforeM) {
    beforeFailed = parseInt(beforeM[1].replace(/,/g, ''), 10);
    if (beforeM[2]) beforeRules = parseInt(beforeM[2].replace(/,/g, ''), 10);
  }

  let afterPassed = null;
  const passedMatches = [...plain.matchAll(/(\d[\d,]*)\s+passed/gi)].map((m) => parseInt(m[1].replace(/,/g, ''), 10));
  if (passedMatches.length) afterPassed = Math.max(...passedMatches);

  let afterFailed = null;
  const afterFailM = plain.match(/After[^.]{0,120}?(\d[\d,]*)\s+failed/i)
    || plain.match(/Remediated[^.]{0,120}?(\d[\d,]*)\s+failed/i)
    || plain.match(/(\d[\d,]*)\s+failed\s*\(\s*[\d,]+\s+passed/i)
    || plain.match(/[\d,]+\s+passed\s*[,/·]\s*(\d[\d,]*)\s+failed/i);
  if (afterFailM) {
    afterFailed = parseInt(afterFailM[1].replace(/,/g, ''), 10);
  } else {
    // A zero from a different engine or the original file says nothing
    // about the tagged copy. Require a PDF/UA-specific check row.
    const row=plain.match(/\bPDF\/UA-[12]\s*(?:\(veraPDF\s+[\d.]+\))?\s+(\d[\d,]*)\s+failed checks\b/i);
    if(row)afterFailed=Number(row[1].replace(/,/g,''));
  }

  const axeM = plain.match(/axe-core:\s*(\d+)\s+violation/i);
  const eaM = plain.match(/Equal Access:\s*(\d+)\s+Failure/i);
  const scoreM = plain.match(/\b(\d{1,3})\s+POST-REMEDIATION\b/i);
  const verdictM = plain.match(/WCAG verification status:\s*(complete|review-required|partial)/i);

  return {
    present: true,
    aiComplete,
    aiUnavailable,
    pendingFinalAi,
    prematureSignoff,
    beforeFailed,
    beforeRules,
    afterFailed,
    afterPassed,
    profile,
    axeViolations: axeM ? parseInt(axeM[1], 10) : null,
    eaFailures: eaM ? parseInt(eaM[1], 10) : null,
    headlineScore: scoreM ? parseInt(scoreM[1], 10) : null,
    verdictLevel: verdictM ? verdictM[1].toLowerCase() : null,
  };
}

// The connector's own held/review-required names (-tagged-held-for-review.pdf,
// -tagged-review-required.pdf) plus the packaged-folder spelling (held_for_review).
const HELD_PDF_RE = /held[-_]for[-_]review|review[-_]required/i;

function pickDeliverablesFromFileList(files) {
  const lower = (f) => f.toLowerCase();
  const findFirst = (preds) => {
    for (const pred of preds) {
      const hit = files.find((f) => pred(lower(f), f));
      if (hit) return hit;
    }
    return null;
  };

  const originalPdf = findFirst([
    (l) => l === '00_original_source.pdf',
    (l) => l.startsWith('01_original_') && l.endsWith('.pdf'),
    (l) => l.endsWith('.pdf') && !l.includes('tagged') && !l.includes('accessible') && !l.includes('remediated') && !l.endsWith('_ua2.pdf') && !l.endsWith('-ua2.pdf') && !HELD_PDF_RE.test(l),
  ]);
  // A verified PDF wins over a held one; -reviewed (person-edited rebuild) wins over the first pass.
  const taggedPdf = findFirst([
    (l) => l === '02_accessible_tagged_pdf_ua2.pdf',
    (l) => l === '02_accessible_tagged_pdf_ua1.pdf',
    (l) => l.endsWith('-reviewed-tagged.pdf'),
    (l) => l.endsWith('-tagged-ua2.pdf'),
    (l) => l.endsWith('-tagged.pdf'),
    (l) => l.startsWith('02_') && l.endsWith('.pdf'),
    (l) => l.endsWith('_ua2.pdf') || l.endsWith('-ua2.pdf'),
    (l) => l.endsWith('-tagged-review-required.pdf'),
    (l) => l.endsWith('-tagged-held-for-review.pdf'),
  ]);
  const heldPdf = taggedPdf && HELD_PDF_RE.test(taggedPdf) ? taggedPdf : null;
  const webHtml = findFirst([
    (l) => l === '01_accessible_html_preferred.html',
    (l) => l === '03_accessible_web_version.html',
    (l) => l === '03_remediated_accessible.html' || l === '03_accessible_web.html',
    (l) => l.endsWith('-reviewed-accessible.html'),
    (l) => l.endsWith('-accessible.html'),
    (l) => l.endsWith('_accessible.html'),
    (l) => l.endsWith('-edited.html'),
    (l) => l.endsWith('-corrected.html'),
  ]);
  // "-reviewed-accessible.html" is the accessible version, never the review copy.
  const reviewHtml = findFirst([
    (l) => l === '04_human_review_copy_unsigned.html',
    (l) => /(?:^|[-_ ])review[-_ ]copy(?:[-_ ]unsigned)?\.html$/.test(l),
    (l) => /(?:^|[-_ ])review\.html$/.test(l),
  ]);
  const reportHtml = findFirst([
    (l) => l === '03_validation_summary.html',
    (l) => l === '05_accessibility_check_report.html',
    (l) => l.endsWith('-conformance-report.html'),
    (l) => l.endsWith('-report.html'),
    (l) => l.includes('report') && l.endsWith('.html'),
  ]);
  // The connector's machine-readable evidence; read for status, never linked for reviewers.
  const reportJson = findFirst([
    (l) => l === '03_validation_summary.json',
    (l) => l === '03_accessibility_report.json',
    (l) => l.endsWith('-reviewed-remediation-report.json'),
    (l) => l.endsWith('-remediation-report.json'),
  ]);
  const epubFile = findFirst([(l) => l.endsWith('.epub')]);
  const docxFile = findFirst([(l) => l.endsWith('.docx') || l.endsWith('.odt')]);
  const audioFile = findFirst([(l) => l.endsWith('.mp3') || l.endsWith('.wav')]);
  const largePrintHtml = findFirst([
    (l) => /[_-]large[_-]print(?:[_-]\d+pt)?\.html$/.test(l),
  ]);
  const brfFile = findFirst([(l) => l.endsWith('.brf')]);
  const beforeAfterHtml = findFirst([
    (l) => /[_-]before[_-]after(?:[_-]transcript)?\.html$/.test(l),
  ]);
  const markdownFile = findFirst([(l) => l.endsWith('.md') && !l.includes('readme')]);

  return {
    originalPdf, taggedPdf, heldPdf, webHtml, reviewHtml, reportHtml, reportJson,
    epubFile, docxFile, audioFile, largePrintHtml, brfFile, beforeAfterHtml, markdownFile,
  };
}

// Status from the connector's own <stem>-remediation-report.json. Returns null when the file
// is absent, oversized or not a report, so the caller falls back to the HTML report.
function parseReportJson(jsonPath) {
  if (!jsonPath) return null;
  let r;
  try {
    const rawJson = readBoundedFileNoFollow(jsonPath, 32 * 1024 * 1024).toString('utf8');
    r = JSON.parse(rawJson.replace(/^﻿/, ''), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  } catch (_) {
    return null;
  }
  if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const rawUaContainer = obj(r.pdfUa || r.verapdfUa2 || r.verapdfPdfUa2 || r.verapdfUa1 || r.verapdf);
  const uaAfter = (rawUaContainer.after && typeof rawUaContainer.after === 'object' && !Array.isArray(rawUaContainer.after))
    ? rawUaContainer.after
    : (obj(r.remediated).verapdf || obj(r.after).verapdf || rawUaContainer);
  const ua = obj(uaAfter);
  const uaBefore = obj(rawUaContainer.before || r.sourcePdfUa || obj(r.before).verapdf || obj(r.original).verapdf);
  const ver = obj(r.verification);
  const verdict = obj(r.verdict);
  const axeRoot = obj(ver.axe || r.axeCoreWcag22Aa || r.axeCoreWcag22AA || r.axeCore);
  const axeDesktop = obj(axeRoot.desktop);
  const axeMobile = obj(axeRoot.mobile320 || r.mobile320);
  const axeViol = num(
    axeRoot.totalViolations != null ? axeRoot.totalViolations
      : (axeRoot.violations != null ? axeRoot.violations
        : (axeDesktop.violations != null ? axeDesktop.violations : axeDesktop.totalViolations))
  );
  const axeMobileViol = num(
    axeMobile.violations != null ? axeMobile.violations
      : (axeMobile.totalViolations != null ? axeMobile.totalViolations : r.axeMobile320Violations)
  );
  const reasons = [];
  if (typeof r.taggedPdfError === 'string' && r.taggedPdfError.trim()) {
    reasons.push('Tagged PDF withheld: ' + r.taggedPdfError.replace(/_/g, ' ').trim().slice(0, 80));
  }
  if (typeof ua.status === 'string' && ua.status !== 'passed' && ua.status !== 'compliant' && num(ua.failedChecks) === null) {
    reasons.push('PDF/UA check ' + ua.status.slice(0, 40));
  }
  if (verdict.level === 'review') {
    const list = Array.isArray(obj(r.verdictReasons).review) ? r.verdictReasons.review : [];
    for (const item of list.slice(0, 2)) {
      if (typeof item === 'string' && item.trim()) reasons.push(item.trim().slice(0, 110));
    }
    if (!list.length) reasons.push('Verdict: review required');
  }
  // Surface Wave C/D Stage 1, Stage 2 & Stage 3 Comprehensive QA blockers (e.g., broken /Lang, computed contrast, 320px Reflow, RTL dir)
  const cqa = obj(r.comprehensiveQa);
  const cqaS1 = obj(cqa.stage1);
  const cqaS2 = obj(cqa.stage2);
  const cqaS3 = obj(cqa.stage3);
  const s1Fails = num(cqaS1.failCount);
  const s2Fails = num(cqaS2.failCount);
  const s3Fails = num(cqaS3.failCount);
  if (s1Fails !== null && s1Fails > 0) {
    reasons.push(`Stage 1 QA: ${s1Fails} failure(s)`);
  }
  const s2Layout = obj(obj(cqaS2.summary).layoutSummary);
  const overflow320Px = num(
    r.overflow320Px != null ? r.overflow320Px
      : (axeMobile.overflowPx != null ? axeMobile.overflowPx : s2Layout.reflow320pxOverflowPx)
  );
  if (s2Fails !== null && s2Fails > 0) {
    const layoutHints = [];
    if (num(s2Layout.computedContrastFailures) > 0) layoutHints.push(`${s2Layout.computedContrastFailures} contrast`);
    if (num(s2Layout.reflow320pxOverflowPx) > 24) layoutHints.push(`320px reflow +${s2Layout.reflow320pxOverflowPx}px`);
    if (num(s2Layout.brokenAnchors) > 0) layoutHints.push(`${s2Layout.brokenAnchors} broken anchor`);
    if (num(s2Layout.duplicateIds) > 0) layoutHints.push(`${s2Layout.duplicateIds} duplicate id`);
    if (s2Layout.rtlDirMismatch === true) layoutHints.push('missing dir="rtl"');
    reasons.push(`Stage 2 QA: ${s2Fails} failure(s)${layoutHints.length ? ' (' + layoutHints.join(', ') + ')' : ''}`);
  }
  if (s3Fails !== null && s3Fails > 0) {
    reasons.push(`Stage 3 QA: ${s3Fails} failure(s)`);
  }
  const incompleteStages = Array.isArray(cqa.incompleteStages)
    ? cqa.incompleteStages.filter((s) => typeof s === 'string' && s.trim())
    : (Array.isArray(r.incompleteStages) ? r.incompleteStages.filter((s) => typeof s === 'string' && s.trim()) : []);
  const profileHint = String(ua.profile || ua.standard || rawUaContainer.profile || rawUaContainer.standard || (r.verapdfUa1 ? 'ua1' : '') || '');
  const sourceFidelity = (r.sourceFidelity && typeof r.sourceFidelity === 'object' && !Array.isArray(r.sourceFidelity))
    ? r.sourceFidelity
    : null;
  if (sourceFidelity && (sourceFidelity.htmlMatched === false || sourceFidelity.pdfMatched === false)) {
    reasons.push('Source fidelity check flagged mismatch');
  }
  return {
    aiComplete: r.semanticAuditComplete === true && r.aiVerificationIncomplete !== true,
    profile: /ua-?1|14289-1/i.test(profileHint) ? 'UA-1' : 'UA-2',
    beforeFailed: num(uaBefore.failedChecks != null ? uaBefore.failedChecks : uaBefore.failedRules),
    afterFailed: num(ua.failedChecks != null ? ua.failedChecks : ua.failedRules),
    afterPassed: num(ua.passedChecks),
    axeViolations: axeViol,
    axeMobile320Violations: axeMobileViol,
    overflow320Px,
    stage1Fails: s1Fails,
    stage2Fails: s2Fails,
    stage3Fails: s3Fails,
    incompleteStages,
    sourceFidelity,
    humanReviewed: r.humanReviewed === true || Boolean(r.signoff && r.signoff.signed === true),
    isOcr: r.isOcr === true || r.ocrDraft === true || Boolean(r.ocr && typeof r.ocr === 'object'),
    pages: num(r.sourcePages != null ? r.sourcePages : r.pages),
    eaFailures: num(obj(ver.equalAccess).failViolations),
    verdictLevel: typeof verdict.level === 'string' ? verdict.level : null,
    reasons,
  };
}

// A bare <stem>.html needs an AlloFlow bundle. Early docs/<id> collections
// can identify a probable source by their complete set of companion names,
// but that is enough for private inspection only. Never call it a release.
function attachBundle(files, picked, stem, baseDir) {
  if (picked.webHtml || !files.includes(stem + '.html')) return;
  const nested = path.basename(baseDir) === stem && path.basename(path.dirname(baseDir)).toLowerCase() === 'docs';
  if (nested && picked.taggedPdf === stem + '_TRIFOLD_UA2.pdf' && files.includes(stem + '_UA2.pdf')) {
    picked.taggedPdf = stem + '_UA2.pdf';
  }
  if (files.includes(stem + '_bundle_manifest.json')) {
    const manifest = require('./remediation_website_kit.cjs').readMetadata(baseDir, stem + '_bundle_manifest.json');
    if (manifest?.schema === 'alloflow.accessible_bundle.v1' && /^[a-f0-9]{64}$/i.test(manifest.artifacts?.html?.sha256 || '')) {
      picked.webHtml = stem + '.html';
      picked.bundleHtmlSha256 = manifest.artifacts.html.sha256.toLowerCase();
      return;
    }
  }
  const evidence = ['05_ACCESSIBILITY_CHECK_REPORT.html', stem + '.epub', stem + '.brf'];
  if (nested && files.includes('04_HUMAN_REVIEW_COPY_UNSIGNED.html') && files.includes(stem + '_UA2.pdf') &&
      evidence.filter(name => files.includes(name)).length >= 2) {
    picked.reviewSourceHtml = stem + '.html';
  }
}

function discoverBatchUnits(dirPath, rootReal) {
  const units = [];
  const jsonFiles = [];

  // Walk for .json clutter anywhere inside dirPath (ignoring _work / hidden dirs)
  function collectJson(cur, depth = 0) {
    if (depth >= 12 || jsonFiles.length >= 5000) return;
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (jsonFiles.length >= 5000) return;
      if (ent.name.startsWith('.') || SKIP_DIR_NAMES.has(ent.name)) continue;
      const full = path.join(cur, ent.name);
      if (!isInsideRoot(rootReal, full)) continue;
      if (ent.isDirectory()) collectJson(full, depth + 1);
      else if (ent.isFile() && ent.name.toLowerCase().endsWith('.json')) {
        const relJson = path.relative(dirPath, full).replace(/\\/g, '/');
        if (!KNOWN_PORTAL_JSON_RE.test(relJson)) jsonFiles.push(relJson);
      }
    }
  }
  collectJson(dirPath, 0);

  // Native MCP folders, traditional showcase packages, and docs/<id>
  // bundles. Only descend into recognized collections, never follow links.
  function folders(parent) {
    return fs.readdirSync(parent, { withFileTypes: true })
      .filter(e => e.isDirectory() && !e.isSymbolicLink() && !e.name.startsWith('.') && !SKIP_DIR_NAMES.has(e.name))
      .map(e => path.join(parent, e.name)).filter(p => isInsideRoot(rootReal, p));
  }
  const subdirs = [];
  for (const folder of folders(dirPath)) {
    if (/^(?:remediated_documents|docs)$/i.test(path.basename(folder))) subdirs.push(...folders(folder));
    else if (!/^(?:multilingual(?:_emerging_pilot)?|tools)$/i.test(path.basename(folder))) {
      subdirs.push(folder);
      for (const name of ['remediated_documents', 'docs']) {
        const collection = path.join(folder, name);
        if (isRegularDirectoryNoFollow(collection) && isInsideRoot(rootReal, collection)) {
          subdirs.push(...folders(collection));
        }
      }
    }
  }

  for (const sub of subdirs) {
    const files = fs.readdirSync(sub, { withFileTypes: true })
      .filter((e) => e.isFile() && !HUB_FILE_NAMES.has(e.name.toLowerCase()))
      .map((e) => e.name)
      .sort();
    const picked = pickDeliverablesFromFileList(files);
    attachBundle(files, picked, path.basename(sub), sub);
    if (picked.reportHtml || picked.reportJson || picked.webHtml || picked.taggedPdf) {
      units.push({
        id: path.basename(sub),
        baseDir: sub,
        relBase: path.relative(dirPath, sub).replace(/\\/g, '/'),
        files,
        picked,
      });
    }
  }

  // Check Layout 2: flat batch output directly in dirPath. This is what the connector itself
  // writes: <stem>-accessible.html, <stem>-tagged.pdf (or -tagged-review-required.pdf /
  // -tagged-held-for-review.pdf), <stem>-remediation-report.json, and the same again under
  // <stem>-reviewed-* after a person-edited rebuild. Scanned alongside subfolders, not instead.
  {
    const topFiles = fs.readdirSync(dirPath, { withFileTypes: true })
      .filter((e) => e.isFile() && !HUB_FILE_NAMES.has(e.name.toLowerCase()))
      .map((e) => e.name)
      .sort();

    const groups = new Map();
    // "-reviewed" is stripped only in front of a known output suffix, so a source file that is
    // really named "x-reviewed.pdf" stays its own document.
    const outputSuffixRe = /(?:-reviewed)?(?:(?:-remediation-report|_bundle_manifest)\.json|(?:[-_]conformance[-_]report|[-_]accessibility[-_]report|-report|[-_]accessible|[-_]review[-_]copy|-review|-tagged-ua2|-tagged-review-required|-tagged-held-for-review|-tagged|[-_]ua2|-edited|-corrected|-readalong|[-_]large[-_]print|[-_]before[-_]after)\.(?:html|pdf|epub)|(?:[-_]braille)?\.brf)$/i;
    const plainExtRe = /\.(?:html|pdf|epub|docx|odt|mp3|wav|brf|md)$/i;
    for (const f of topFiles) {
      let stem;
      if (outputSuffixRe.test(f)) stem = f.replace(outputSuffixRe, '');
      else if (plainExtRe.test(f)) stem = f.replace(plainExtRe, '');
      else continue;
      if (!stem) continue;
      if (!groups.has(stem)) groups.set(stem, []);
      groups.get(stem).push(f);
    }

    for (const [stem, files] of groups.entries()) {
      const picked = pickDeliverablesFromFileList(files);
      attachBundle(files, picked, stem, dirPath);
      if (picked.reportHtml || picked.reportJson || picked.webHtml || picked.taggedPdf) {
        units.push({
          id: stem,
          baseDir: dirPath,
          relBase: '',
          files,
          picked,
        });
      }
    }
  }

  // Sort numerically when folders start with digits (01_, 02_, ..., 255_), else alphabetically
  units.sort((a, b) => {
    const na = /^(\d+)[_-]/.exec(a.id);
    const nb = /^(\d+)[_-]/.exec(b.id);
    if (na && nb) return parseInt(na[1], 10) - parseInt(nb[1], 10);
    return a.id.localeCompare(b.id, 'en', { numeric: true });
  });

  return { units: units.slice(0, MAX_BATCH_DOCS), totalDiscovered: units.length, jsonFiles };
}

function classifyDoc(doc) {
  const cats = new Set();
  const tags = [];
  const text = (doc.id + ' ' + doc.title).toLowerCase();
  const baseLang = (doc.lang || 'en').split('-')[0];
  const langLabel = (baseLang !== 'en')
    ? (LANG_LABELS[doc.lang] || LANG_LABELS[baseLang] || doc.lang.toUpperCase())
    : (doc.hasRtl ? 'Inline RTL' : null);

  if (doc.needsReview) {
    cats.add('needs_review');
    tags.push('Needs Review');
  }
  if (doc.sourcePages >= 18) {
    cats.add('long');
    tags.push(`Long Document (${doc.sourcePages} pp)`);
  }
  if (doc.isFillable) {
    cats.add('forms');
    tags.push('Fillable Form');
  }
  if (doc.isSlide16x9) {
    cats.add('slides');
    tags.push(`16:9 Slides (${doc.sourcePages || doc.outputPages} pp)`);
  }
  if (langLabel) {
    cats.add('multilingual');
    tags.push(`Multilingual \u00b7 ${langLabel}`);
  }

  if (/policy|bylaw|board|resolution|budget|finance|financial|audit|fiscal|annual report|grant|notice|committee|minutes|workshop|governance/.test(text)) {
    cats.add('policies');
    tags.push('Policy / Report');
  } else if (/calendar|flyer|newsletter|event|schedule|menu|allergen|lunch|bus|pride|hiring/.test(text)) {
    cats.add('calendars');
    tags.push('Calendar / Flyer');
  } else {
    cats.add('guides');
    tags.push('Handbook / Guide');
  }

  return { cats: Array.from(cats), tags, langLabel };
}

function buildHubHtml({ title, subtitle, noindex, docs, totals, jsonFiles, websiteKeys, freshness }) {
  const catCounts = {
    all: docs.length,
    needs_review: 0,
    long: 0,
    forms: 0,
    slides: 0,
    multilingual: 0,
    guides: 0,
    calendars: 0,
    policies: 0,
  };

  // Include the parent folder in the key without exposing local paths.
  const catalogIds = docs.map(doc => crypto.createHash('sha256')
    .update(JSON.stringify([doc.relBase || '', String(doc.id || '')])).digest('hex'));
  const catalogDigest = crypto.createHash('sha256').update(JSON.stringify([...catalogIds].sort())).digest('hex');
  const rowsHtml = docs.map((doc, index) => {
    const { cats, tags, langLabel } = classifyDoc(doc);
    for (const c of cats) if (catCounts[c] !== undefined) catCounts[c]++;

    const tagHtml = tags.map((t) => {
      const cls = t === 'Needs Review' ? 'tag tag-warn' : 'tag';
      return `<span class="${cls}">${escHtml(t)}</span>`;
    }).join('');

    const acroHtml = doc.isFillable
      ? `\n        <div class="acro-line"><span class="badge badge-acro">Fillable Form &middot; ${fmtNum(doc.widgets)} clickable PDF/UA AcroForm ${doc.widgets === 1 ? 'widget' : 'widgets'}</span></div>`
      : '';

    const reviewWarnHtml = doc.reviewReasons.length
      ? `\n        <div class="warn-line">${escHtml(doc.reviewReasons.join(' \u00b7 '))}</div>`
      : '';

    const beforeStr = doc.beforeFailed !== null
      ? (doc.beforeRules
        ? `${fmtNum(doc.beforeFailed)} failed (${doc.beforeRules} ${doc.beforeRules === 1 ? 'rule' : 'rules'})`
        : `${fmtNum(doc.beforeFailed)} failed`)
      : 'See report';

    let afterStr = 'See report';
    if (doc.afterFailed !== null && doc.afterPassed !== null) {
      afterStr = `${doc.profile}: ${fmtNum(doc.afterFailed)} failed (${fmtNum(doc.afterPassed)} passed)`;
    } else if (doc.afterFailed !== null) {
      afterStr = `${doc.profile}: ${fmtNum(doc.afterFailed)} failed`;
    } else if (doc.afterPassed !== null) {
      afterStr = `${doc.profile}: ${fmtNum(doc.afterPassed)} passed`;
    }

    const pills = [];
    const srDocSuffix = `<span class="sr-only"> — ${escHtml(doc.title)}</span>`;
    const mkHref = (fname) => encodeRelHref(doc.relBase ? `${doc.relBase}/${fname}` : fname);
    if (doc.picked.reportHtml) pills.push(`<a class="pill primary" href="${mkHref(doc.picked.reportHtml)}">Report${srDocSuffix}</a>`);
    if (doc.picked.originalPdf) pills.push(`<a class="pill" href="${mkHref(doc.picked.originalPdf)}">Original PDF${srDocSuffix}</a>`);
    if (doc.picked.taggedPdf) {
      const pdfLabel = doc.picked.heldPdf ? 'Held PDF' : `Remediated ${doc.profile}`;
      pills.push(`<a class="pill" href="${mkHref(doc.picked.taggedPdf)}">${escHtml(pdfLabel)}${srDocSuffix}</a>`);
    }
    if (doc.picked.webHtml) pills.push(`<a class="pill" href="${mkHref(doc.picked.webHtml)}">Accessible HTML${srDocSuffix}</a>`);
    if (doc.picked.reviewHtml) {
      const revLabel = doc.prematureSignoff ? 'Review Copy (check stamp)' : 'Unsigned Review Copy';
      pills.push(`<a class="pill accent" href="${mkHref(doc.picked.reviewHtml)}">${escHtml(revLabel)}${srDocSuffix}</a>`);
    }
    if (doc.picked.epubFile) pills.push(`<a class="pill" href="${mkHref(doc.picked.epubFile)}">EPUB 3${srDocSuffix}</a>`);
    if (doc.picked.docxFile) pills.push(`<a class="pill" href="${mkHref(doc.picked.docxFile)}">Office${srDocSuffix}</a>`);
    if (doc.picked.audioFile) pills.push(`<a class="pill" href="${mkHref(doc.picked.audioFile)}">Audio${srDocSuffix}</a>`);
    if (doc.picked.largePrintHtml) pills.push(`<a class="pill" href="${mkHref(doc.picked.largePrintHtml)}">Large Print${srDocSuffix}</a>`);
    if (doc.picked.brfFile) pills.push(`<a class="pill" href="${mkHref(doc.picked.brfFile)}">Braille (.brf)${srDocSuffix}</a>`);
    if (doc.picked.beforeAfterHtml) pills.push(`<a class="pill" href="${mkHref(doc.picked.beforeAfterHtml)}">Screen-Reader Diff${srDocSuffix}</a>`);
    if (doc.picked.markdownFile) pills.push(`<a class="pill" href="${mkHref(doc.picked.markdownFile)}">Markdown${srDocSuffix}</a>`);

    if (websiteKeys) pills.push(`<a class="pill" href="ADD_TO_WEBSITE.html#${websiteKeys[index]}">Website options${srDocSuffix}</a>`);
    if (doc.changeKey) pills.push(`<a class="pill" href="REVIEW_CHANGES.html#${doc.changeKey}">Review changes${srDocSuffix}</a>`);
    const searchTokens = [
      doc.title,
      doc.id,
      cats.join(' '),
      tags.join(' '),
      langLabel || '',
      doc.isSlide16x9 ? '16:9 slides widescreen presentation deck' : '',
      doc.isFillable ? 'fillable form acroform widgets interactive' : '',
      doc.needsReview ? 'needs review warning incomplete held' : 'verified complete',
      doc.picked.largePrintHtml ? 'large print low vision 18pt' : '',
      doc.picked.brfFile ? 'braille brf ueb' : '',
      doc.picked.beforeAfterHtml ? 'before after screen reader diff transcript' : '',
      doc.picked.epubFile ? 'epub' : '',
      doc.picked.docxFile ? 'docx odt word office' : '',
      doc.picked.audioFile ? 'audio mp3 wav narration' : '',
      doc.picked.markdownFile ? 'markdown md' : '',
      doc.profile.toLowerCase(),
    ].join(' ').toLowerCase().replace(/"/g, '');

    return `<tr data-cats="${escHtml(cats.join(' '))}" data-search="${escHtml(searchTokens)}" data-title="${escHtml(String(doc.title || '').toLowerCase())}" data-before-fails="${doc.beforeFailed !== null ? Number(doc.beforeFailed) : -1}" data-after-fails="${doc.afterFailed !== null ? Number(doc.afterFailed) : -1}" data-pages="${doc.sourcePages > 0 ? Number(doc.sourcePages) : ''}" data-needs-review="${doc.needsReview ? '1' : '0'}" data-doc-id="${catalogIds[index]}">
      <th scope="row">
        <div class="doc-title">${escHtml(doc.title)}</div>
        <div class="tag-row">${tagHtml}</div>${acroHtml}${reviewWarnHtml}${require('./remediation_review_evidence.cjs').disclosure(doc.fileEvidence)}
      </th>
      <td class="before-cell">${escHtml(beforeStr)}</td>
      <td class="after-cell${doc.afterFailed && doc.afterFailed > 0 ? ' cell-warn' : ''}">${escHtml(afterStr)}</td>
      <td class="links-cell">${pills.join(' ')}</td>
    </tr>`;
  }).join('\n');

  const filterDefs = [
    ['all', 'All Documents', catCounts.all],
    ...(catCounts.needs_review ? [['needs_review', 'Needs Review', catCounts.needs_review]] : []),
    ...(catCounts.long ? [['long', 'Long Documents (18+ pp)', catCounts.long]] : []),
    ...(catCounts.forms ? [['forms', 'Clickable Fillable Forms', catCounts.forms]] : []),
    ...(catCounts.slides ? [['slides', '16:9 Slide Decks', catCounts.slides]] : []),
    ...(catCounts.multilingual ? [['multilingual', 'Multilingual & RTL', catCounts.multilingual]] : []),
    ...(catCounts.guides ? [['guides', 'Handbooks & Guides', catCounts.guides]] : []),
    ...(catCounts.calendars ? [['calendars', 'Calendars & Flyers', catCounts.calendars]] : []),
    ...(catCounts.policies ? [['policies', 'Policies & Reports', catCounts.policies]] : []),
  ];

  const filterButtonsHtml = filterDefs.map(([key, label, count], i) => (
    `        <button type="button" class="filter-btn" data-filter="${key}" aria-pressed="${i === 0 ? 'true' : 'false'}"><span>${escHtml(label)}</span><span class="filter-count">${fmtNum(count)}</span></button>`
  )).join('\n');

  const kpi4Val = totals.slides16x9 > 0
    ? `${fmtNum(totals.slides16x9)} Widescreen Decks`
    : `${fmtNum(totals.aiCompleteCount)}/${fmtNum(totals.totalDocs)} AI Reviewed`;
  const kpi4Lbl = totals.slides16x9 > 0
    ? `16:9 slide presentations &amp; ${fmtNum(totals.unsignedReviewCount)}/${fmtNum(totals.totalDocs)} unsigned review copies`
    : totals.unsignedReviewCount
      ? `${fmtNum(totals.unsignedReviewCount)} of ${fmtNum(totals.totalDocs)} with an unsigned review copy`
      : 'No separate unsigned review copy';

  const hygieneBanner = '<div class="notice notice-ok" role="region" aria-label="Review copies">'+
    '<strong>Review copies.</strong> Check the original for official wording. Confirm the files with a person before publication.'+
    (totals.needsReviewCount?' <strong>'+fmtNum(totals.needsReviewCount)+' need follow-up.</strong>':'')+
    (totals.truncated?' Showing '+fmtNum(totals.totalDocs)+' of '+fmtNum(totals.totalDiscovered)+' documents.':'')+
    '<details><summary>Staff review details</summary><p>Use the Needs Review filter to see open questions. Compare the named files before relying on any earlier result.</p>'+
    (totals.prematureSignoffCount?'<p>Check existing review stamps on '+fmtNum(totals.prematureSignoffCount)+' files.</p>':'')+
    (totals.duplicateOriginalCount?'<p>Check '+fmtNum(totals.duplicateOriginalCount)+' duplicate original files.</p>':'')+
    (jsonFiles.length?'<p>Keep '+fmtNum(jsonFiles.length)+' internal data file'+(jsonFiles.length===1?'':'s')+' private.</p>':'')+
    '</details></div>';

  const robotsMeta = noindex ? '\n  <meta name="robots" content="noindex, nofollow">' : '';
  const heroSubtitle = subtitle || `${fmtNum(totals.totalDocs)} remediated documents (${fmtNum(totals.totalSourcePages)} source pages) generated with AlloFlow's verification-first local pipeline. Open any document's Report, Original PDF, Remediated PDF/UA, Accessible HTML, or Unsigned Review Copy directly in your browser — no login or software install required.`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="allo-catalog-sha256" content="${catalogDigest}" data-count="${catalogIds.length}">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
  <meta name="generator" content="${HUB_GENERATOR}">${robotsMeta}
  <title>${escHtml(title)}</title>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --ink: #0f172a;
      --muted: #475569;
      --border: #cbd5e1;
      --navy: #0c2340;
      --navy-2: #163a63;
      --accent: #0f5257;
      --accent-bg: #ecfdf5;
      --accent-border: #047857;
      --warn-bg: #fffbeb;
      --warn-border: #b45309;
      --warn-ink: #78350f;
      --pill-bg: #f1f5f9;
      --focus: #0b57d0;
      --focus-dark: #ffd166;
    }
    * { box-sizing: border-box; }
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); clip-path: inset(50%); white-space: nowrap; border: 0; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: var(--ink);
      background: var(--bg);
      line-height: 1.55;
    }
    .skip-link {
      position: absolute;
      left: -9999px;
      top: 0;
      background: var(--navy);
      color: #ffffff;
      padding: 0.75rem 1.1rem;
      font-weight: 700;
      text-decoration: none;
      z-index: 1000;
    }
    .skip-link:focus { left: 0.75rem; top: 0.75rem; border-radius: 6px; outline: 3px solid #fbbf24; }
    header.hero {
      background: linear-gradient(135deg, var(--navy) 0%, var(--navy-2) 100%);
      color: #ffffff;
      padding: 2rem 1.25rem 2.25rem;
    }
    .wrap { max-width: 1220px; margin: 0 auto; }
    .eyebrow {
      display: inline-block;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #bae6fd;
      margin-bottom: 0.4rem;
    }
    header.hero h1 { margin: 0 0 0.65rem; font-size: clamp(1.55rem, 3vw, 2.2rem); line-height: 1.2; }
    header.hero p { margin: 0 0 1.4rem; max-width: 78ch; color: #e2e8f0; font-size: 1rem; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 0.9rem;
    }
    .kpi-card {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 10px;
      padding: 0.9rem 1rem;
    }
    .kpi-val { display: block; font-size: 1.35rem; font-weight: 800; color: #ffffff; line-height: 1.25; }
    .kpi-lbl { display: block; font-size: 0.85rem; color: #e2e8f0; margin-top: 0.2rem; }
    main { padding: 1.5rem 1.25rem 3rem; }
    .notice {
      border-radius: 10px;
      padding: 0.95rem 1.15rem;
      margin-bottom: 1.4rem;
      font-size: 0.94rem;
    }
    .notice-ok { background: var(--accent-bg); border: 1px solid var(--accent-border); color: #064e3b; }
    .notice-warn { background: var(--warn-bg); border: 1px solid var(--warn-border); color: var(--warn-ink); }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.25rem;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
    }
    .panel h2 { margin: 0 0 0.85rem; font-size: 1.25rem; color: var(--navy); }
    .filter-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 0.95rem;
    }
    .filter-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.48rem 0.8rem;
      min-height: 38px;
      border-radius: 999px;
      border: 1px solid #64748b;
      background: var(--surface);
      color: var(--ink);
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
    }
    .filter-btn[aria-pressed="true"] {
      background: var(--navy);
      color: #ffffff;
      border-color: var(--navy);
    }
    .filter-count {
      display: inline-block;
      background: rgba(15, 23, 42, 0.08);
      padding: 0.08rem 0.48rem;
      border-radius: 999px;
      font-size: 0.78rem;
    }
    .filter-btn[aria-pressed="true"] .filter-count { background: rgba(255, 255, 255, 0.22); color: #ffffff; }
    .search-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }
    .search-row label { font-weight: 700; font-size: 0.9rem; color: var(--navy); }
    .search-row input[type="search"] {
      flex: 1 1 240px;
      min-height: 40px;
      padding: 0.5rem 0.75rem;
      border: 1px solid #64748b;
      border-radius: 8px;
      font-size: 0.95rem;
      color: var(--ink);
      background: #ffffff;
    }
    .search-row select {
      min-height: 40px;
      padding: 0.45rem 0.7rem;
      border: 1px solid #64748b;
      border-radius: 8px;
      font-size: 0.9rem;
      color: var(--ink);
      background: #ffffff;
    }
    .result-status { font-size: 0.88rem; color: var(--muted); font-weight: 600; }
    .reset-btn {
      padding: 0.42rem 0.78rem;
      min-height: 38px;
      border-radius: 8px;
      border: 1px solid #64748b;
      background: var(--surface);
      color: var(--navy);
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
    }
    .reset-btn[hidden] { display: none; }
    .empty-cell { padding: 1.5rem 1rem; text-align: center; color: var(--muted); font-size: 0.95rem; }
    .table-wrap { width: 100%; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
    caption { caption-side: top; text-align: start; font-weight: 700; color: var(--navy); padding: 0.45rem 0; }
    thead th {
      text-align: start;
      background: #f1f5f9;
      color: var(--navy);
      font-weight: 700;
      padding: 0.7rem 0.65rem;
      border-bottom: 2px solid var(--border);
      white-space: nowrap;
    }
    tbody th, tbody td {
      padding: 0.75rem 0.65rem;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
      text-align: start;
    }
    tbody tr[hidden] { display: none; }
    .doc-title { font-weight: 700; color: var(--ink); margin-bottom: 0.35rem; }
    .tag-row { display: flex; flex-wrap: wrap; gap: 0.32rem; }
    .tag {
      display: inline-block;
      font-size: 0.76rem;
      font-weight: 600;
      padding: 0.14rem 0.5rem;
      border-radius: 999px;
      background: #e2e8f0;
      color: #1e293b;
    }
    .tag-warn { background: #fef3c7; color: var(--warn-ink); border: 1px solid #d97706; }
    .acro-line { margin-top: 0.35rem; }
    .badge-acro {
      display: inline-block;
      font-size: 0.77rem;
      font-weight: 700;
      padding: 0.16rem 0.55rem;
      border-radius: 6px;
      background: #dbeafe;
      color: #1e3a8a;
    }
    .warn-line { margin-top: 0.32rem; font-size: 0.8rem; color: var(--warn-ink); font-weight: 600; }
    .before-cell, .after-cell { white-space: nowrap; font-variant-numeric: tabular-nums; }
    .after-cell { font-weight: 700; color: #065f46; }
    .after-cell.cell-warn { color: var(--warn-ink); }
    .links-cell { display: flex; flex-wrap: wrap; gap: 0.35rem; }
    .pill {
      display: inline-flex;
      align-items: center;
      min-height: 32px;
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
      border: 1px solid #64748b;
      background: var(--pill-bg);
      color: var(--ink);
      text-decoration: none;
      font-size: 0.82rem;
      font-weight: 600;
      white-space: nowrap;
    }
    .pill.primary { background: var(--navy); border-color: var(--navy); color: #ffffff; }
    .pill.accent { background: var(--accent-bg); border-color: var(--accent-border); color: #065f46; }
    .pill:hover { text-decoration: underline; }
    a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, .table-wrap:focus-visible {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }
    .pill.primary:focus-visible, .filter-btn[aria-pressed="true"]:focus-visible {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
      box-shadow: 0 0 0 2px #ffffff;
    }
    footer {
      border-top: 1px solid var(--border);
      padding: 1.25rem;
      font-size: 0.84rem;
      color: var(--muted);
      text-align: center;
    }
    @media (max-width: 720px) {
      .before-cell, .after-cell { white-space: normal; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
    }
    .sort-th-btn {
      font: inherit;
      color: inherit;
      background: transparent;
      border: 1px solid transparent;
      padding: 0.15rem 0.25rem;
      margin: -0.15rem -0.25rem;
      border-radius: 4px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      text-align: left;
    }
    .sort-th-btn:hover { text-decoration: underline; }
    .sort-ind { font-size: 0.85em; color: #334155; }
    @media (forced-colors: active) {
      .filter-btn[aria-pressed="true"], .pill.primary { border: 2px solid Highlight; }
      th[aria-sort="ascending"] .sort-th-btn, th[aria-sort="descending"] .sort-th-btn { border-color: Highlight; }
      a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, .table-wrap:focus-visible { outline: 3px solid Highlight; }
    }
    @media print {
      .skip-nav, .skip-link, .filter-controls, .search-row { display: none !important; }
      body { background: #ffffff; }
      header.hero { background: #ffffff; color: #000000; border-bottom: 2px solid #000000; }
      header.hero p, .kpi-val, .kpi-lbl, .eyebrow { color: #000000; }
      .kpi-card { border-color: #64748b; }
      tbody tr { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to document table</a></nav>
  <header class="hero">
    <div class="wrap">
      <span class="eyebrow">AlloFlow Batch Remediation Review Hub</span>
      <h1>${escHtml(title)}</h1>
      <p>${escHtml(heroSubtitle)}</p>
      ${websiteKeys ? '<p><a class="pill" href="ADD_TO_WEBSITE.html" style="background:#fff;color:#153e55">Add to website</a> · Choose approved versions and copy links or download a ZIP.</p>' : ''}
      ${freshness ? '<p><a class="pill" href="REVIEW_CHANGES.html" style="background:#fff;color:#153e55">Review changes</a> · ' + fmtNum(freshness.reviewCount) + ' versions to check. Download a list or request a rebuild.</p>' : ''}
      <div class="kpi-grid" aria-label="Batch verification summary">
        <div class="kpi-card"><span class="kpi-val">${fmtNum(totals.totalDocs)} ${totals.totalDocs === 1 ? 'Document' : 'Documents'}</span><span class="kpi-lbl">${fmtNum(totals.uniqueOriginalShaCount)} unique source file(s) &middot; ${fmtNum(totals.totalSourcePages)} source pages</span></div>
        <div class="kpi-card"><span class="kpi-val">${totals.hasBeforeCounts ? `${fmtNum(totals.totalBeforeFailed)} &rarr; ${fmtNum(totals.totalAfterFailed)}` : `${fmtNum(totals.totalAfterFailed)} failed`}</span><span class="kpi-lbl">PDF/UA validator checks (${fmtNum(totals.totalAfterPassed)} passed)</span></div>
        <div class="kpi-card"><span class="kpi-val">${fmtNum(totals.acroFormCount)} Fillable ${totals.acroFormCount === 1 ? 'Form' : 'Forms'}</span><span class="kpi-lbl">${fmtNum(totals.totalWidgets)} clickable PDF/UA AcroForm widgets</span></div>
        <div class="kpi-card"><span class="kpi-val">${kpi4Val}</span><span class="kpi-lbl">${kpi4Lbl}</span></div>
      </div>
    </div>
  </header>
  <main id="main-content" class="wrap">
    ${hygieneBanner}
    <section class="panel" aria-labelledby="browse-heading">
      <h2 id="browse-heading">Browse, Filter &amp; Search All ${fmtNum(totals.totalDocs)} Remediated Documents</h2>
      <div class="filter-controls" role="group" aria-label="Filter documents by category">
${filterButtonsHtml}
      </div>
      <div class="search-row">
        <label for="doc-search">Search documents</label>
        <input id="doc-search" type="search" placeholder="Filter by title, language, form, slides, or status..." autocomplete="off">
        <label for="doc-sort">Sort</label>
        <select id="doc-sort">
          <option value="default">Default order</option>
          <option value="title">Title (A–Z)</option>
          <option value="before_desc">Baseline fails (high → low)</option>
          <option value="after_desc">Remaining fails (high → low)</option>
          <option value="pages_desc">Pages (high → low)</option>
          <option value="review_first">Needs review first</option>
        </select>
        <button type="button" id="reset-filters-btn" class="reset-btn" hidden>Reset filters</button>
        <button type="button" id="export-csv-btn" class="reset-btn">Export CSV</button>
        <span id="result-status" class="result-status" role="status" aria-live="polite">Showing ${fmtNum(totals.totalDocs)} of ${fmtNum(totals.totalDocs)} documents</span>
      </div>
      <div class="table-wrap" data-scroll-label="Remediated documents and verification artifacts">
        <table>
          <caption>Remediated documents and verification artifacts (${fmtNum(totals.totalDocs)} total)</caption>
          <thead>
            <tr>
              <th scope="col" aria-sort="none" data-sort-col="title"><button type="button" class="sort-th-btn" data-sort-target="title">Document <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th>
              <th scope="col" aria-sort="none" data-sort-col="before_desc"><button type="button" class="sort-th-btn" data-sort-target="before_desc">Before (Original) <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th>
              <th scope="col" aria-sort="none" data-sort-col="after_desc"><button type="button" class="sort-th-btn" data-sort-target="after_desc">After (Remediated) <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th>
              <th scope="col">Review &amp; Deliverables</th>
            </tr>
          </thead>
          <tbody id="doc-tbody">
${rowsHtml}
          <tr id="empty-state-row" hidden><td colspan="4" class="empty-cell">No matching documents. Clear search or <button type="button" id="empty-reset-btn" class="reset-btn">reset filters</button>.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
  <footer>
    Generated deterministically on-device by AlloFlow MCP (<code>pdf_remediate_build_batch_index</code>) from the validated files in this folder. Automated checks and AI semantic reviews support human accessibility review and do not constitute legal certification.
  </footer>
  <script>
    (function () {
      var activeFilter = 'all';
      var buttons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
      var tbody = document.getElementById('doc-tbody');
      var rows = Array.prototype.slice.call(document.querySelectorAll('#doc-tbody tr[data-cats]'));
      rows.forEach(function (r, idx) { r.setAttribute('data-orig-idx', String(idx)); });
      var searchInput = document.getElementById('doc-search');
      var sortSelect = document.getElementById('doc-sort');
      var sortHeaders = Array.prototype.slice.call(document.querySelectorAll('th[data-sort-col]'));
      var sortThBtns = Array.prototype.slice.call(document.querySelectorAll('.sort-th-btn'));
      var resetBtn = document.getElementById('reset-filters-btn');
      var exportCsvBtn = document.getElementById('export-csv-btn');
      var emptyRow = document.getElementById('empty-state-row');
      var emptyResetBtn = document.getElementById('empty-reset-btn');
      var statusEl = document.getElementById('result-status');
      function syncAriaSort(mode) {
        for (var h = 0; h < sortHeaders.length; h++) {
          var th = sortHeaders[h];
          var col = th.getAttribute('data-sort-col');
          var ind = th.querySelector('.sort-ind');
          if (col === mode) {
            var dir = mode === 'title' ? 'ascending' : 'descending';
            th.setAttribute('aria-sort', dir);
            if (ind) ind.textContent = dir === 'ascending' ? '\\u25b2' : '\\u25bc';
          } else {
            th.setAttribute('aria-sort', 'none');
            if (ind) ind.textContent = '\\u2195';
          }
        }
      }
      function numAttrOrMissing(el, attr) {
        var v = el.getAttribute(attr);
        if (v === null || v === '') return -1;
        var n = Number(v);
        return isFinite(n) && n >= 0 ? n : -1;
      }
      function syncUrl() {
        try {
          if (!window.URLSearchParams || !window.history || !window.history.replaceState || window.location.protocol === 'file:') return;
          var p = new URLSearchParams(window.location.search);
          var q = (searchInput && searchInput.value ? searchInput.value : '').trim();
          var s = sortSelect ? sortSelect.value : 'default';
          if (activeFilter && activeFilter !== 'all') p.set('cat', activeFilter); else p.delete('cat');
          if (q) p.set('q', q); else p.delete('q');
          if (s && s !== 'default') p.set('sort', s); else p.delete('sort');
          var qs = p.toString();
          window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
        } catch (_) {}
      }
      function sortRows() {
        if (!tbody || !sortSelect) return;
        var mode = sortSelect.value || 'default';
        var sorted = rows.slice().sort(function (a, b) {
          var cmp = 0;
          if (mode === 'title') {
            cmp = (a.getAttribute('data-title') || '').localeCompare(b.getAttribute('data-title') || '');
          } else if (mode === 'before_desc') {
            cmp = numAttrOrMissing(b, 'data-before-fails') - numAttrOrMissing(a, 'data-before-fails');
          } else if (mode === 'after_desc') {
            cmp = numAttrOrMissing(b, 'data-after-fails') - numAttrOrMissing(a, 'data-after-fails');
          } else if (mode === 'pages_desc') {
            cmp = numAttrOrMissing(b, 'data-pages') - numAttrOrMissing(a, 'data-pages');
          } else if (mode === 'review_first') {
            cmp = Number(b.getAttribute('data-needs-review') || 0) - Number(a.getAttribute('data-needs-review') || 0);
          }
          if (cmp !== 0) return cmp;
          return Number(a.getAttribute('data-orig-idx') || 0) - Number(b.getAttribute('data-orig-idx') || 0);
        });
        for (var i = 0; i < sorted.length; i++) tbody.appendChild(sorted[i]);
        if (emptyRow) tbody.appendChild(emptyRow);
        syncAriaSort(mode);
      }
      function applyFilters(skipUrl) {
        sortRows();
        var q = (searchInput && searchInput.value ? searchInput.value : '').trim().toLowerCase();
        var s = sortSelect ? sortSelect.value : 'default';
        var sLabel = (sortSelect && sortSelect.options && sortSelect.selectedIndex >= 0) ? sortSelect.options[sortSelect.selectedIndex].text : 'Default order';
        var shown = 0;
        for (var i = 0; i < rows.length; i++) {
          var row = rows[i];
          var cats = (row.getAttribute('data-cats') || '').split(/\\s+/);
          var hay = row.getAttribute('data-search') || '';
          var catOk = activeFilter === 'all' || cats.indexOf(activeFilter) !== -1;
          var searchOk = !q || hay.indexOf(q) !== -1;
          var visible = catOk && searchOk;
          row.hidden = !visible;
          if (visible) shown++;
        }
        if (resetBtn) resetBtn.hidden = (activeFilter === 'all' && !q && s === 'default');
        if (emptyRow) emptyRow.hidden = shown > 0;
        if (statusEl) {
          statusEl.textContent = 'Showing ' + shown + ' of ' + rows.length + ' documents' + (s !== 'default' ? ' (sorted by ' + sLabel + ')' : '');
        }
        if (!skipUrl) syncUrl();
        if (typeof window.__alloSyncScrollRegions === 'function') window.__alloSyncScrollRegions();
      }
      try {
        if (window.URLSearchParams) {
          var initP = new URLSearchParams(window.location.search);
          var initCat = initP.get('cat');
          var initQ = initP.get('q');
          var initSort = initP.get('sort');
          if (initCat && buttons.some(function (b) { return b.getAttribute('data-filter') === initCat; })) {
            activeFilter = initCat;
            for (var k = 0; k < buttons.length; k++) {
              buttons[k].setAttribute('aria-pressed', buttons[k].getAttribute('data-filter') === initCat ? 'true' : 'false');
            }
          }
          if (initQ && searchInput) searchInput.value = initQ;
          if (initSort && sortSelect && Array.prototype.some.call(sortSelect.options, function (o) { return o.value === initSort; })) {
            sortSelect.value = initSort;
          }
          if (initCat || initQ || initSort) applyFilters(true);
        }
      } catch (_) {}
      for (var b = 0; b < buttons.length; b++) {
        buttons[b].addEventListener('click', function () {
          activeFilter = this.getAttribute('data-filter') || 'all';
          for (var j = 0; j < buttons.length; j++) {
            buttons[j].setAttribute('aria-pressed', buttons[j] === this ? 'true' : 'false');
          }
          applyFilters();
        });
      }
      if (sortSelect) sortSelect.addEventListener('change', function () { applyFilters(); });
      sortThBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!sortSelect) return;
          var target = btn.getAttribute('data-sort-target') || 'default';
          sortSelect.value = (sortSelect.value === target) ? 'default' : target;
          applyFilters();
        });
      });
      function resetAll() {
        activeFilter = 'all';
        if (searchInput) searchInput.value = '';
        if (sortSelect) sortSelect.value = 'default';
        for (var j = 0; j < buttons.length; j++) {
          buttons[j].setAttribute('aria-pressed', buttons[j].getAttribute('data-filter') === 'all' ? 'true' : 'false');
        }
        applyFilters();
        if (searchInput) searchInput.focus();
      }
      function csvCell(val) {
        var raw = String(val == null ? '' : val);
        var dangerous = /^[=+\\-@\\t\\r]/.test(raw) || /^[ \\t]*[=+\\-@\\t\\r]/.test(raw);
        var s = raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n');
        if (dangerous) s = "'" + s;
        return '"' + s.replace(/"/g, '""') + '"';
      }
      function exportVisibleCsv() {
        var vis = Array.prototype.slice.call(document.querySelectorAll('#doc-tbody tr[data-cats]')).filter(function (tr) { return !tr.hidden; });
        if (!vis.length) {
          if (statusEl) statusEl.textContent = 'No visible rows to export.';
          return;
        }
        var header = ['Title', 'Categories', 'Pages', 'Needs Review', 'Before Failed', 'After Failed', 'Before Summary', 'After Summary', 'Links'];
        var lines = [header.map(csvCell).join(',')];
        for (var i = 0; i < vis.length; i++) {
          var tr = vis[i];
          var titleEl = tr.querySelector('.doc-title');
          var beforeEl = tr.querySelector('.before-cell');
          var afterEl = tr.querySelector('.after-cell');
          var linkEls = Array.prototype.slice.call(tr.querySelectorAll('.links-cell a[href]'));
          var links = linkEls.map(function (a) { return a.getAttribute('href') || ''; }).filter(Boolean).join('; ');
          var bf = tr.getAttribute('data-before-fails');
          var af = tr.getAttribute('data-after-fails');
          lines.push([
            titleEl ? titleEl.textContent.trim() : '',
            tr.getAttribute('data-cats') || '',
            tr.getAttribute('data-pages') || '',
            tr.getAttribute('data-needs-review') === '1' ? 'yes' : 'no',
            bf && bf !== '-1' ? bf : '',
            af && af !== '-1' ? af : '',
            beforeEl ? beforeEl.textContent.trim() : '',
            afterEl ? afterEl.textContent.trim() : '',
            links
          ].map(csvCell).join(','));
        }
        var csv = lines.join('\\r\\n') + '\\r\\n';
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'alloflow-review-hub.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        if (statusEl) statusEl.textContent = 'Exported ' + vis.length + ' visible row(s) to CSV.';
      }
      if (resetBtn) resetBtn.addEventListener('click', resetAll);
      if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAll);
      if (exportCsvBtn) exportCsvBtn.addEventListener('click', exportVisibleCsv);
      document.addEventListener('keydown', function (ev) {
        if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || !searchInput) return;
        var t = ev.target;
        var tag = t && t.tagName ? t.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
        ev.preventDefault();
        searchInput.focus();
      });
      if (searchInput) {
        searchInput.addEventListener('input', function () { applyFilters(); });
        searchInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape' && !ev.isComposing && searchInput.value) {
            searchInput.value = '';
            applyFilters();
          }
        });
      }
    })();
  </script>
  <script data-allo-scroll-tabindex="1">
    (function () {
      function sync() {
        var els = document.querySelectorAll('.table-wrap[data-scroll-label]');
        for (var i = 0; i < els.length; i++) {
          var el = els[i];
          if (el.scrollWidth > el.clientWidth) {
            el.setAttribute('tabindex', '0');
            el.setAttribute('role', 'group');
            el.setAttribute('aria-label', el.getAttribute('data-scroll-label') || 'Scrollable table');
          } else {
            el.removeAttribute('tabindex');
            el.removeAttribute('role');
            el.removeAttribute('aria-label');
          }
        }
      }
      window.__alloSyncScrollRegions = sync;
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
      else sync();
      window.addEventListener('load', sync);
      window.addEventListener('resize', sync);
    })();
  </script>
</body>
</html>
`;
}

function buildReadmeText({ title, totals, jsonFiles }) {
  return [
    title.toUpperCase(),
    '='.repeat(Math.min(78, Math.max(24, title.length))),
    '',
    'Open 00_START_HERE.html (or index.html) in Chrome, Edge, or Safari.',
    `Documents indexed: ${fmtNum(totals.totalDocs)} (${fmtNum(totals.uniqueOriginalShaCount)} unique source files, ${fmtNum(totals.totalSourcePages)} source pages).`,
    `PDF/UA validator checks: ${totals.hasBeforeCounts ? `${fmtNum(totals.totalBeforeFailed)} -> ` : ''}${fmtNum(totals.totalAfterFailed)} failed (${fmtNum(totals.totalAfterPassed)} passed).`,
    `AI semantic review complete: ${fmtNum(totals.aiCompleteCount)}/${fmtNum(totals.totalDocs)}.`,
    `Clickable fillable AcroForm PDFs: ${fmtNum(totals.acroFormCount)} (${fmtNum(totals.totalWidgets)} interactive widgets).`,
    `Verified 16:9 widescreen slide decks: ${fmtNum(totals.slides16x9)}.`,
    `Unsigned human review copies ready: ${fmtNum(totals.unsignedReviewCount)}/${fmtNum(totals.totalDocs)}.`,
    `Documents flagged for follow-up review: ${fmtNum(totals.needsReviewCount)}.`,
    jsonFiles.length ? `Warning: ${jsonFiles.length} .json file(s) present inside this folder.` : 'Zero .json files inside deliverable folder.',
    '',
    'Automated checks and AI semantic reviews are advisory pre-screens, not legal WCAG or ADA Title II certification.',
    '',
  ].join('\n');
}

function buildBatchReviewIndex(options = {}) {
  const dirPath = path.resolve(String(options.dirPath || ''));
  if (!dirPath || !isRegularDirectoryNoFollow(dirPath)) {
    throw new Error('dir_path must be an existing directory: ' + dirPath);
  }
  const outputDir = options.outputDir ? path.resolve(String(options.outputDir)) : dirPath;
  fs.mkdirSync(outputDir, { recursive: true });

  const rootReal = fs.realpathSync(dirPath);
  const { units, totalDiscovered, jsonFiles } = discoverBatchUnits(dirPath, rootReal);
  if (!units.length) {
    throw new Error('No remediated AlloFlow documents found in ' + dirPath + ' (expected accessible HTML, tagged PDF, or check report files).');
  }

  const seenOriginalShas = new Map();
  let duplicateOriginalCount = 0;
  let totalBeforeFailed = 0;
  let hasBeforeCounts = false;
  let totalAfterFailed = 0;
  let totalAfterPassed = 0;
  let totalSourcePages = 0;
  let totalOutputPages = 0;
  let acroFormCount = 0;
  let totalWidgets = 0;
  let slides16x9 = 0;
  let aiCompleteCount = 0;
  let compliantCount = 0;
  let unsignedReviewCount = 0;
  let prematureSignoffCount = 0;
  let needsReviewCount = 0;

  const docs = [];
  for (const unit of units) {
    const { picked, baseDir } = unit;
    const origPath = picked.originalPdf ? path.join(baseDir, picked.originalPdf) : null;
    const taggedPath = picked.taggedPdf ? path.join(baseDir, picked.taggedPdf) : null;
    const readingCopy = picked.webHtml || picked.reviewSourceHtml;
    const webPath = readingCopy ? path.join(baseDir, readingCopy) : null;
    const revPath = picked.reviewHtml ? path.join(baseDir, picked.reviewHtml) : null;
    const repPath = picked.reportHtml ? path.join(baseDir, picked.reportHtml) : null;

    let origSha = null;
    if (origPath && fs.existsSync(origPath)) {
      origSha = sha256File(origPath);
      if (seenOriginalShas.has(origSha)) duplicateOriginalCount++;
      else seenOriginalShas.set(origSha, unit.id);
    }

    const webMeta = parseWebHtmlMeta(webPath);
    const rep = parseReportHtml(repPath);
    // The connector's JSON report is the primary evidence when present; the HTML report
    // still supplies the "before" counts and any sign-off stamp.
    const repJson = parseReportJson(picked.reportJson ? path.join(baseDir, picked.reportJson) : null);
    if (repJson) {
      rep.present = true;
      rep.aiComplete = repJson.aiComplete;
      rep.pendingFinalAi = false;
      rep.profile = repJson.profile;
      for (const key of ['beforeFailed', 'afterFailed', 'afterPassed', 'axeViolations', 'axeMobile320Violations', 'overflow320Px', 'stage1Fails', 'stage2Fails', 'stage3Fails', 'eaFailures', 'verdictLevel']) {
        if (repJson[key] !== null && repJson[key] !== undefined) rep[key] = repJson[key];
      }
    }
    const origPdfInfo = origPath ? inspectPdfQuick(origPath) : { numPages: 0, widgets: 0, isSlide16x9: false, pageDims: [] };
    const remPdfInfo = taggedPath ? inspectPdfQuick(taggedPath) : { numPages: 0, widgets: 0, isSlide16x9: false, pageDims: [] };

    let reviewCopyPremature = false;
    if (revPath && fs.existsSync(revPath)) {
      try {
        const revHtml = readBoundedFileNoFollow(revPath, 32 * 1024 * 1024).toString('utf8').replace(/<script[\s\S]*?<\/script>/gi, '');
        reviewCopyPremature = /Reviewed by a person/i.test(revHtml);
      } catch (_) {}
    }
    const prematureSignoff = Boolean(webMeta.prematureSignoff || rep.prematureSignoff || reviewCopyPremature);
    if (prematureSignoff) prematureSignoffCount++;
    if (revPath && !prematureSignoff) unsignedReviewCount++;

    const auditEvidence=require('./remediation_review_evidence.cjs');
    const fileEvidence=auditEvidence.compareUnit(repPath,taggedPath,webPath);
    const reviewReasons=auditEvidence.applyComparison(rep,fileEvidence,repJson);
    if (picked.reviewSourceHtml) reviewReasons.push('Legacy web source inferred from companion files. Confirm the source and supply a verified reading copy before website delivery.');
    if (webMeta.imageReview) reviewReasons.push(webMeta.imageReview.message);
    if (webMeta.layoutReview) reviewReasons.push(webMeta.layoutReview.message);
    if (remPdfInfo.draftPdfLabels) reviewReasons.push(pdfImageReview(remPdfInfo.draftPdfLabels).message);
    if (rep.present) {
      if (rep.aiComplete) aiCompleteCount++;
      else {
        reviewReasons.push(rep.pendingFinalAi ? 'Pending final AI semantic audit' : 'AI semantic review incomplete/unavailable');
      }
      if (rep.afterFailed !== null && rep.afterFailed > 0) {
        reviewReasons.push(`${rep.afterFailed} failed ${rep.profile} check(s)`);
      } else if (rep.afterFailed === 0) {
        compliantCount++;
      } else if (!repJson || !repJson.reasons.length) {
        // No validator count means the "0 failed" summary cannot include this document.
        reviewReasons.push('PDF/UA validator result not found in report');
      }
      if (rep.axeViolations !== null && rep.axeViolations > 0) reviewReasons.push(`${rep.axeViolations} axe violation(s)`);
      if (rep.eaFailures !== null && rep.eaFailures > 0) reviewReasons.push(`${rep.eaFailures} Equal Access failure(s)`);
      if (repJson) for (const reason of repJson.reasons) reviewReasons.push(reason);
    } else {
      reviewReasons.push('Missing accessibility check report');
    }
    if (picked.heldPdf) {
      if (!reviewReasons.some((r) => r.startsWith('Tagged PDF withheld'))) reviewReasons.push('Tagged PDF held for review');
    } else if (!picked.taggedPdf) reviewReasons.push('No tagged PDF in this folder');
    if (prematureSignoff) reviewReasons.push('Contains existing human sign-off stamp');

    const needsReview = reviewReasons.length > 0;
    if (needsReview) needsReviewCount++;

    if (rep.beforeFailed !== null) {
      totalBeforeFailed += rep.beforeFailed;
      hasBeforeCounts = true;
    }
    if (rep.afterFailed !== null) totalAfterFailed += rep.afterFailed;
    if (rep.afterPassed !== null) totalAfterPassed += rep.afterPassed;

    const sourcePages = origPdfInfo.numPages || (repJson && repJson.pages) || remPdfInfo.numPages;
    totalSourcePages += sourcePages;
    totalOutputPages += remPdfInfo.numPages;

    const isFillable = remPdfInfo.widgets > 0;
    if (isFillable) {
      acroFormCount++;
      totalWidgets += remPdfInfo.widgets;
    }
    const isSlide16x9 = remPdfInfo.isSlide16x9;
    if (isSlide16x9) slides16x9++;

    // Compute href base relative to outputDir so links work even if outputDir !== dirPath
    const relFromOut = path.relative(outputDir, baseDir).replace(/\\/g, '/');

    const formatCount = [
      picked.webHtml, picked.taggedPdf, picked.largePrintHtml, picked.brfFile,
      picked.epubFile, picked.docxFile, picked.markdownFile, picked.audioFile,
      picked.beforeAfterHtml, picked.reportHtml,
    ].filter(Boolean).length;

    docs.push({
      id: unit.id,
      relBase: relFromOut === '.' ? '' : relFromOut,
      title: webMeta.title || humanizeStem(unit.id),
      lang: webMeta.lang || 'en',
      hasRtl: webMeta.hasRtl,
      pages: sourcePages,
      sourcePages,
      outputPages: remPdfInfo.numPages,
      beforeFailed: rep.beforeFailed,
      beforeRules: rep.beforeRules,
      afterFailed: rep.afterFailed,
      afterPassed: rep.afterPassed,
      profile: rep.profile,
      pdfUaProfile: rep.profile,
      axeViolations: rep.axeViolations != null ? rep.axeViolations : null,
      axeMobile320Violations: rep.axeMobile320Violations != null ? rep.axeMobile320Violations : null,
      overflow320Px: rep.overflow320Px != null ? rep.overflow320Px : null,
      stage1Fails: rep.stage1Fails != null ? rep.stage1Fails : null,
      stage2Fails: rep.stage2Fails != null ? rep.stage2Fails : null,
      stage3Fails: rep.stage3Fails != null ? rep.stage3Fails : null,
      eaFailures: rep.eaFailures != null ? rep.eaFailures : null,
      sourceFidelity: (repJson && repJson.sourceFidelity) || null,
      humanReviewed: Boolean(repJson && repJson.humanReviewed),
      mathMlCount: webMeta.mathMlCount || 0,
      isOcr: Boolean(webMeta.isOcr || (repJson && repJson.isOcr)),
      formatCount,
      aiComplete: rep.aiComplete,
      widgets: remPdfInfo.widgets,
      livePdfWidgets: remPdfInfo.widgets,
      isFillable,
      isSlide16x9,
      prematureSignoff,
      needsReview,
      reviewReasons,
      fileEvidence,
      ...(webMeta.imageReview ? { imageReview: webMeta.imageReview } : {}),
      ...(webMeta.layoutReview ? { layoutReview: webMeta.layoutReview } : {}),
      ...(taggedPath ? { draftPdfLabels: remPdfInfo.draftPdfLabels || 0 } : {}),
      picked,
      origSha,
    });
  }

  const formatCounts = {
    html: docs.filter((d) => Boolean(d.picked && d.picked.webHtml)).length,
    pdf: docs.filter((d) => Boolean(d.picked && d.picked.taggedPdf)).length,
    largePrint: docs.filter((d) => Boolean(d.picked && d.picked.largePrintHtml)).length,
    brf: docs.filter((d) => Boolean(d.picked && d.picked.brfFile)).length,
    epub: docs.filter((d) => Boolean(d.picked && d.picked.epubFile)).length,
    docx: docs.filter((d) => Boolean(d.picked && d.picked.docxFile)).length,
    markdown: docs.filter((d) => Boolean(d.picked && d.picked.markdownFile)).length,
    audio: docs.filter((d) => Boolean(d.picked && d.picked.audioFile)).length,
    beforeAfter: docs.filter((d) => Boolean(d.picked && d.picked.beforeAfterHtml)).length,
    report: docs.filter((d) => Boolean(d.picked && d.picked.reportHtml)).length,
  };
  const qaSummary = {
    axeViolationsTotal: docs.reduce((s, d) => s + (typeof d.axeViolations === 'number' ? d.axeViolations : 0), 0),
    mobile320ViolationsTotal: docs.reduce((s, d) => s + (typeof d.axeMobile320Violations === 'number' ? d.axeMobile320Violations : 0), 0),
    overflow320Docs: docs.filter((d) => typeof d.overflow320Px === 'number' && d.overflow320Px > 0).length,
    stage1FailDocs: docs.filter((d) => typeof d.stage1Fails === 'number' && d.stage1Fails > 0).length,
    stage2FailDocs: docs.filter((d) => typeof d.stage2Fails === 'number' && d.stage2Fails > 0).length,
    stage3FailDocs: docs.filter((d) => typeof d.stage3Fails === 'number' && d.stage3Fails > 0).length,
    sourceFidelityMismatchDocs: docs.filter((d) => d.sourceFidelity && (d.sourceFidelity.htmlMatched === false || d.sourceFidelity.pdfMatched === false)).length,
    humanReviewedCount: docs.filter((d) => d.humanReviewed === true).length,
  };

  const totals = {
    totalDocs: docs.length,
    totalDiscovered,
    truncated: totalDiscovered > docs.length,
    uniqueOriginalShaCount: seenOriginalShas.size,
    duplicateOriginalCount,
    hasBeforeCounts,
    totalBeforeFailed,
    totalAfterFailed,
    totalAfterPassed,
    totalSourcePages,
    totalOutputPages,
    acroFormCount,
    totalWidgets,
    slides16x9,
    aiCompleteCount,
    compliantCount,
    unsignedReviewCount,
    prematureSignoffCount,
    needsReviewCount,
    formatCounts,
    qaSummary,
  };

  const title = (typeof options.title === 'string' && options.title.trim())
    ? options.title.trim().slice(0, 160)
    : 'Document Accessibility Remediation Review Hub';
  const subtitle = (typeof options.subtitle === 'string' && options.subtitle.trim())
    ? options.subtitle.trim().slice(0, 600)
    : '';
  const noindex = options.noindex !== false;
  const writeIndexHtml = options.writeIndexHtml !== false;
  const writeReadme = options.writeReadme !== false;

  const websiteEnabled = options.includeWebsiteKit === true ||
    (fs.existsSync(path.join(outputDir, 'ADD_TO_WEBSITE.html')) && fs.existsSync(path.join(outputDir, 'REVIEW_CHANGES.json')));

  // Only replace a file this tool wrote earlier. A folder's own index.html or README.txt
  // (a site home page, a district's notes) is left alone and reported in skippedExisting.
  const skippedExisting = [];
  const isOwnOutput = (filePath, marker) => {
    let st;
    try {
      st = fs.lstatSync(filePath);
    } catch (err) {
      return !!(err && err.code === 'ENOENT');
    }
    if (st.isSymbolicLink() || !st.isFile()) return false;
    try {
      return readBoundedFileNoFollow(filePath, 8 * 1024 * 1024).toString('utf8').includes(marker);
    } catch (_) {
      return false;
    }
  };
  const HUB_HTML_MARKERS = [HUB_GENERATOR, 'AlloFlow Batch Remediation Review Hub'];
  const isOwnHtml = (filePath) => HUB_HTML_MARKERS.some((marker) => isOwnOutput(filePath, marker));

  const startHerePath = path.join(outputDir, '00_START_HERE.html');
  if (!isOwnHtml(startHerePath)) {
    throw new Error('00_START_HERE.html already exists in ' + outputDir + ' and was not written by this tool. Pass output_dir to write the review hub somewhere else.');
  }
  let websiteKit, websiteKeys, freshness, selected, versions;
  const hasDistributions = docs.some(d => d.picked.audioFile) ||
    ['multilingual', 'multilingual_emerging_pilot'].some(name => fs.lstatSync(path.join(dirPath, name), { throwIfNoEntry: false })?.isDirectory());
  if (websiteEnabled || (options.checkFreshness ?? hasDistributions) || options.reviewedVersions || options.rebuildVersion !== undefined ||
      fs.existsSync(path.join(outputDir, 'REVIEW_CHANGES.json'))) {
    const Website = require('./remediation_website_kit.cjs');
    if (websiteEnabled) Website.publicFolder(options.websiteBaseUrl);
    versions = Website.discoverVersions(dirPath, outputDir, docs);
    const checks = require('./remediation_freshness.cjs').checkVersions({
      dirPath, outputDir, versions,
      reviewedVersions: options.reviewedVersions, rebuildVersion: options.rebuildVersion,
    });
    freshness = checks.summary;
    selected = checks.selected;
    const counts = new Map();
    for (const item of checks.items) if (item.status !== 'current') {
      counts.set(item.doc, (counts.get(item.doc) || 0) + 1);
    }
    for (const [index, row] of versions.entries()) {
      const count = counts.get(row.key);
      if (!count) continue;
      const doc = docs[index];
      if (!doc.needsReview) totals.needsReviewCount++;
      doc.needsReview = true;
      doc.changeKey = row.key;
      doc.reviewReasons.push(count + ' version check(s) pending. Open Review changes.');
    }
    if (selected) {
      return { ok: true, startHerePath, linksChecked: 0, brokenLinksCount: 0, summary: totals, freshness, selected };
    }
  }
  if (websiteEnabled) {
    const { documentKeys, ...summary } = require('./remediation_website_kit.cjs').buildWebsiteKit({
      outputDir, title, versions, baseURL: options.websiteBaseUrl,
    });
    websiteKit = summary;
    websiteKeys = documentKeys;
  }
  const html = buildHubHtml({ title, subtitle, noindex, docs, totals, jsonFiles, websiteKeys, freshness });
  writeFileAtomic(startHerePath, html);

  let indexPath = null;
  if (writeIndexHtml) {
    const candidate = path.join(outputDir, 'index.html');
    if (isOwnHtml(candidate)) {
      indexPath = candidate;
      writeFileAtomic(indexPath, html);
    } else {
      skippedExisting.push('index.html');
    }
  }

  let readmePath = null;
  if (writeReadme) {
    const candidate = path.join(outputDir, 'README.txt');
    if (isOwnOutput(candidate, HUB_README_MARKER)) {
      readmePath = candidate;
      writeFileAtomic(readmePath, buildReadmeText({ title, totals, jsonFiles }));
    } else {
      skippedExisting.push('README.txt');
    }
  }

  // Self-verify zero broken local href links in generated hub HTML
  let linksChecked = 0;
  const brokenLinks = [];
  const hrefRe = /href="([^"]+)"/g;
  let m;
  while ((m = hrefRe.exec(html)) !== null) {
    const href = m[1];
    if (/^(#|https?:|mailto:)/i.test(href)) continue;
    linksChecked++;
    const decoded = decodeURIComponent(href.split('#')[0].split('?')[0]);
    const target = path.resolve(outputDir, decoded);
    if (!fs.existsSync(target)) brokenLinks.push(href);
  }

  return {
    ok: brokenLinks.length === 0,
    ...(websiteKit ? { websiteKit } : {}),
    ...(freshness ? { freshness } : {}),
    startHerePath,
    indexPath,
    readmePath,
    linksChecked,
    brokenLinksCount: brokenLinks.length,
    brokenLinks: brokenLinks.slice(0, 20),
    jsonFilesFound: jsonFiles.length,
    jsonFiles: jsonFiles.slice(0, 20),
    skippedExisting,
    noindex,
    summary: totals,
    documents: docs.map((d) => ({
      id: d.id,
      relBase: d.relBase,
      title: d.title,
      lang: d.lang,
      pages: d.pages,
      sourcePages: d.sourcePages,
      beforeFailed: d.beforeFailed,
      afterFailed: d.afterFailed,
      afterPassed: d.afterPassed,
      profile: d.profile,
      pdfUaProfile: d.pdfUaProfile,
      axeViolations: d.axeViolations,
      axeMobile320Violations: d.axeMobile320Violations,
      overflow320Px: d.overflow320Px,
      stage1Fails: d.stage1Fails,
      stage2Fails: d.stage2Fails,
      stage3Fails: d.stage3Fails,
      eaFailures: d.eaFailures,
      sourceFidelity: d.sourceFidelity,
      humanReviewed: d.humanReviewed,
      mathMlCount: d.mathMlCount,
      isOcr: d.isOcr,
      formatCount: d.formatCount,
      aiComplete: d.aiComplete,
      isFillable: d.isFillable,
      widgets: d.widgets,
      livePdfWidgets: d.livePdfWidgets,
      isSlide16x9: d.isSlide16x9,
      needsReview: d.needsReview,
      reviewReasons: d.reviewReasons,
      ...(d.imageReview ? { imageReview: d.imageReview } : {}),
      ...(d.layoutReview ? { layoutReview: d.layoutReview } : {}),
      ...(d.draftPdfLabels ? { draftPdfLabels: d.draftPdfLabels } : {}),
      picked: d.picked,
    })),
  };
}

module.exports = {
  buildBatchReviewIndex,
  parseReportJson,
  inspectPdfQuick,
  parseReportHtml,
  parseWebHtmlMeta,
};
