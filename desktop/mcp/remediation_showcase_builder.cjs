'use strict';

/**
 * Reusable Organization Showcase Portal Builder for AlloFlow MCP.
 * Given an organization's metadata and draft documents, generate a review portal:
 *   - index.html (searchable KPI hub with before/after badges, category filter & format pills)
 *   - BEFORE_AFTER_DEMO.html (universal Side-by-Side + full live NVDA/VoiceOver transcript viewer)
 *   - REQUEST_ACCESSIBLE_COPY.html (28 CFR § 35.160 accessible format request template)
 *   - 404.html (WCAG 2.2 AA zero-JS custom not-found page for Cloudflare Pages)
 *   - showcase_summary.json (machine-readable audit manifest)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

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

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizePortalHref(raw) {
  const s = String(raw || '').trim();
  if (!s || /[\x00-\x1f\x7f]/.test(s)) return '';
  let decoded = s;
  for (let i = 0; i < 2; i++) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch (_) {
      return '';
    }
  }
  if (/[\x00-\x1f\x7f]/.test(decoded)) return '';
  const compact = s.replace(/\s+/g, '');
  const compactDecoded = decoded.replace(/\s+/g, '');
  if (/^https:\/\//i.test(compact)) {
    if (/(?:^|[/\\])\.\.(?:[/\\]|$)/.test(decoded)) return '';
    return s;
  }
  // Block protocol schemes (javascript:, vbscript:, data:, file:, http:), protocol-relative, root-absolute, and traversal (including percent-encoded).
  if (
    /^[a-z][a-z0-9+.-]*:/i.test(compact) ||
    /^[a-z][a-z0-9+.-]*:/i.test(compactDecoded) ||
    compact.startsWith('//') ||
    compactDecoded.startsWith('//') ||
    /^[/\\]/.test(s) ||
    /^[/\\]/.test(decoded) ||
    /(?:^|[/\\])\.\.(?:[/\\]|$)/.test(s) ||
    /(?:^|[/\\])\.\.(?:[/\\]|$)/.test(decoded)
  ) {
    return '';
  }
  return s.replace(/\\/g, '/');
}

function encodePortalRelHref(raw) {
  const safe = sanitizePortalHref(raw);
  if (!safe || /^https:\/\//i.test(safe)) return safe;
  let pathPart = safe;
  let queryPart = '';
  let hashPart = '';
  const hashIdx = pathPart.lastIndexOf('#');
  if (hashIdx !== -1) {
    const beforeHash = pathPart.slice(0, hashIdx);
    const afterHash = pathPart.slice(hashIdx + 1);
    const isFragment = hashIdx === 0 || (
      afterHash.indexOf('/') === -1 &&
      afterHash.indexOf('?') === -1 &&
      !/\.[a-z0-9]{2,5}$/i.test(afterHash) &&
      (/\.[a-z0-9]{1,8}(?:\?[^#]*)?$/i.test(beforeHash) || beforeHash.endsWith('/'))
    );
    if (isFragment) {
      hashPart = pathPart.slice(hashIdx);
      pathPart = beforeHash;
    }
  }
  const queryIdx = pathPart.lastIndexOf('?');
  if (queryIdx !== -1 && pathPart.slice(queryIdx + 1).indexOf('/') === -1) {
    queryPart = pathPart.slice(queryIdx);
    pathPart = pathPart.slice(0, queryIdx);
  }
  const encodedPath = pathPart
    .split('/')
    .map((seg) => seg.replace(/%(?![0-9A-Fa-f]{2})|[^A-Za-z0-9\-._~!$&'()*+,;=:@%]/g, (ch) => encodeURIComponent(ch)))
    .join('/');
  return encodedPath + queryPart + hashPart;
}

function resolvePdfUaLabel(r) {
  const item = r && typeof r === 'object' ? r : {};
  const explicit = String(item.pdfUaProfile || item.profile || item.pdfUaStandard || '').trim();
  const relPdf = String(item.relPdf || '');
  if (/ua-?1|14289-1/i.test(explicit) || /(?:^|[-_/])(?:pdf[-_]?)?ua[-_]?1(?:[-_.]|$)/i.test(relPdf)) return 'PDF/UA-1';
  if (/ua-?2|14289-2/i.test(explicit) || /(?:^|[-_/])(?:pdf[-_]?)?ua[-_]?2(?:[-_.]|$)/i.test(relPdf)) return 'PDF/UA-2';
  return explicit ? `Tagged ${explicit}` : 'PDF/UA-2';
}

function countDocFormats(r) {
  if (!r || typeof r !== 'object') return 0;
  return [
    r.relHtml, r.relPdf, r.relLargePrint, r.relBrf, r.relEpub,
    r.relDocx, r.relMarkdown, r.relAudio, r.relBeforeAfter, r.relReport,
  ].filter(Boolean).length;
}

function makeDocAnchorId(rawId, fallbackIdx, usedSet) {
  const baseSlug = String(rawId || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || `item-${fallbackIdx + 1}`;
  let cand = `doc-${baseSlug}`;
  let suffix = 2;
  while (usedSet && usedSet.has(cand)) {
    cand = `doc-${baseSlug}-${suffix}`;
    suffix += 1;
  }
  if (usedSet) usedSet.add(cand);
  return cand;
}

function safeJsonParse(raw) {
  const cleaned = String(raw || '').replace(/^\uFEFF/, '');
  return JSON.parse(cleaned, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
}

function csvCellNode(val) {
  const raw = String(val == null ? '' : val);
  const dangerous = /^[\s\uFEFF]*[=+\-@\t\r]/.test(raw);
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const safe = dangerous ? "'" + normalized : normalized;
  return '"' + safe.replace(/"/g, '""') + '"';
}

function sha256FileNoFollow(filePath) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) {
    throw new Error('Refusing to hash non-regular file or symlink: ' + filePath);
  }
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw new Error('Expected regular file: ' + filePath);
    const buf = Buffer.allocUnsafe(256 * 1024);
    let n = 0;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(n === buf.length ? buf : buf.subarray(0, n));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

function sanitizeAccentColor(raw) {
  const DEFAULT = '#0f2942';
  const s = String(raw || '').trim();
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return DEFAULT;
  const hex = s.length === 4
    ? s.slice(1).split('').map((c) => c + c).join('')
    : s.slice(1);
  const toLin = (byte) => {
    const v = byte / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  const contrastWhite = 1.05 / (lum + 0.05);
  return contrastWhite >= 4.5 ? s : DEFAULT;
}

function finiteNonNeg(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : 0;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v.trim());
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }
  return 0;
}

function parseOptionalNonNeg(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : null;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v.trim());
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  return null;
}

function escapeJsonForHtmlScript(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function sanitizeResultEntry(r) {
  const item = r && typeof r === 'object' ? r : {};
  const humanReviewed = item.humanReviewed === true || item.signoff?.signed === true;
  const facts = item.sourceFidelity;
  const needsReview = !humanReviewed || item.humanReviewRequired === true || item.needsReview === true
    || parseOptionalNonNeg(item.newFailedChecks) !== 0 || !(parseOptionalNonNeg(item.newPassedChecks) > 0)
    || [item.axeViolations, item.axeMobile320Violations, item.overflow320Px, item.stage1Fails, item.stage2Fails]
      .some(value => value != null && parseOptionalNonNeg(value) !== 0)
    || (facts != null && (facts.htmlMatched !== true || facts.pdfMatched !== true));
  return {
    ...item,
    humanReviewed,
    needsReview,
    relHtml: sanitizePortalHref(item.relHtml),
    relPdf: sanitizePortalHref(item.relPdf),
    relLargePrint: sanitizePortalHref(item.relLargePrint),
    relBrf: sanitizePortalHref(item.relBrf),
    relEpub: sanitizePortalHref(item.relEpub),
    relDocx: sanitizePortalHref(item.relDocx),
    relMarkdown: sanitizePortalHref(item.relMarkdown),
    relAudio: sanitizePortalHref(item.relAudio),
    relBeforeAfter: sanitizePortalHref(item.relBeforeAfter),
    relReport: sanitizePortalHref(item.relReport),
    localOriginal: sanitizePortalHref(item.localOriginal),
    sourceUrl: sanitizePortalHref(item.sourceUrl),
  };
}

function computeImpactScore(r) {
  const item = r && typeof r === 'object' ? r : {};
  const widgets = finiteNonNeg(item.livePdfWidgets ?? item.acroFormWidgets ?? item.widgets ?? 0);
  const ocr = Boolean(item.isOcr === true || item.ocrDraft === true || (item.ocr && typeof item.ocr === 'object'));
  const math = finiteNonNeg(item.mathMlAfCount ?? item.mathMlCount ?? item.htmlMathCount ?? 0);
  const nemeth = finiteNonNeg(item.nemethBlocks ?? 0);
  const tables = finiteNonNeg(item.tables ?? item.tablesRecovered ?? 0);
  const pages = finiteNonNeg(item.pages ?? 0);
  const passed = finiteNonNeg(item.newPassedChecks ?? 0);
  const origFails = finiteNonNeg(item.origFailedChecks ?? 0);
  const afterFailNum = parseOptionalNonNeg(item.newFailedChecks);
  const hasAfterFail = afterFailNum !== null;
  const mlCount = finiteNonNeg(item.translationCount ?? 0);
  const isMl = Boolean(item.multilingual === true || mlCount > 0);
  const hasAudio = Boolean(item.relAudio);
  const penalized = Boolean(
    item.requiresReExtraction === true ||
    item.archived === true ||
    (hasAfterFail && afterFailNum > 0)
  );
  const base =
    (widgets > 0 ? 320 + Math.min(widgets, 200) : 0) +
    (ocr ? 460 : 0) +
    (isMl ? 340 : 0) +
    (math > 0 ? Math.min(280, 70 + math * 2) + (nemeth > 0 ? 40 : 0) : 0) +
    (tables > 0 ? Math.min(180, 20 + tables * 4) : 0) +
    Math.min(120, Math.round(pages * 0.8)) +
    (passed >= 1000000 ? 120 : passed >= 250000 ? 60 : passed >= 100000 ? 25 : 0) +
    (hasAudio ? 45 : 0) +
    (origFails >= 10000 ? 35 : origFails >= 1000 ? 15 : 0);
  if (penalized) return base - 2000;
  if (!hasAfterFail && item.needsReview === true) return base - 500;
  return base;
}

function computeFeatureScore(r) {
  const item = r && typeof r === 'object' ? r : {};
  const widgets = finiteNonNeg(item.livePdfWidgets ?? item.acroFormWidgets ?? item.widgets ?? 0);
  const ocr = Boolean(item.isOcr === true || item.ocrDraft === true || (item.ocr && typeof item.ocr === 'object'));
  const math = finiteNonNeg(item.mathMlAfCount ?? item.mathMlCount ?? item.htmlMathCount ?? 0);
  const nemeth = finiteNonNeg(item.nemethBlocks ?? 0);
  const tables = finiteNonNeg(item.tables ?? item.tablesRecovered ?? 0);
  const isMl = Boolean(item.multilingual === true || finiteNonNeg(item.translationCount ?? 0) > 0);
  return (
    (widgets > 0 ? 120 + Math.min(widgets, 300) : 0) +
    (ocr ? 220 : 0) +
    (isMl ? 110 : 0) +
    (math > 0 ? 50 + Math.min(math * 3, 250) : 0) +
    (nemeth > 0 ? 35 : 0) +
    (tables > 0 ? 15 + Math.min(tables * 3, 90) : 0) +
    (item.relAudio ? 40 : 0) +
    (item.relDocx ? 10 : 0) +
    (item.relEpub ? 5 : 0) +
    (item.relBrf ? 5 : 0) +
    (item.relLargePrint ? 5 : 0)
  );
}

function compareImpactResults(a, b) {
  const ia = computeImpactScore(a);
  const ib = computeImpactScore(b);
  if (ib !== ia) return ib - ia;
  const fa = computeFeatureScore(a);
  const fb = computeFeatureScore(b);
  if (fb !== fa) return fb - fa;
  const pa = finiteNonNeg(a.newPassedChecks ?? 0);
  const pb = finiteNonNeg(b.newPassedChecks ?? 0);
  if (pb !== pa) return pb - pa;
  return String(a.title || a.id || '').toLowerCase().localeCompare(String(b.title || b.id || '').toLowerCase());
}

function buildOrganizationShowcasePortal(opts = {}) {
  const outputDir = opts.outputDir;
  if (!outputDir) throw new Error('buildOrganizationShowcasePortal requires outputDir.');
  const orgName = String(opts.orgName || 'Organization');
  const tagline = String(
    opts.tagline ||
      'Compare draft formats with their sources. Automated results cover specific checks. Human review and publication approval are separate decisions.'
  );
  const accentColor = sanitizeAccentColor(opts.accentColor);
  const writeIndexHtml = opts.writeIndexHtml !== false;
  const writeStartHereHtml = opts.writeStartHereHtml === true;
  const allowIndexing = opts.allowIndexing === true;
  const writeDeployHeaders = opts.writeDeployHeaders !== false;
  const robotsMeta = allowIndexing ? '' : '\n<meta name="robots" content="noindex, nofollow">';
  const referrerMeta = '\n<meta name="referrer" content="no-referrer">';
  const contactEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(String(opts.contactEmail || '').trim())
    ? String(opts.contactEmail).trim()
    : '';
  const results = (Array.isArray(opts.results) ? opts.results : []).map(sanitizeResultEntry);

  fs.mkdirSync(outputDir, { recursive: true });
  const totalPassed = results.reduce((s, r) => s + finiteNonNeg(r.newPassedChecks), 0);
  const totalFailed = results.reduce((s, r) => s + finiteNonNeg(r.newFailedChecks), 0);
  const totalOrigFailed = results.reduce((s, r) => s + finiteNonNeg(r.origFailedChecks), 0);
  const validatorResultsCount = results.filter((r) => parseOptionalNonNeg(r.newFailedChecks) !== null).length;
  const unverifiedAfterCount = results.length - validatorResultsCount;
  const hasAnyOrigChecks = results.some((r) => parseOptionalNonNeg(r.origFailedChecks) !== null);
  const categories = Array.from(new Set(results.map((r) => String(r.category || '').trim()).filter(Boolean))).sort();
  const indexResults = results.slice().sort(compareImpactResults);
  const formatCounts = {
    html: results.filter((r) => Boolean(r.relHtml)).length,
    pdf: results.filter((r) => Boolean(r.relPdf)).length,
    largePrint: results.filter((r) => Boolean(r.relLargePrint)).length,
    brf: results.filter((r) => Boolean(r.relBrf)).length,
    epub: results.filter((r) => Boolean(r.relEpub)).length,
    docx: results.filter((r) => Boolean(r.relDocx)).length,
    markdown: results.filter((r) => Boolean(r.relMarkdown)).length,
    audio: results.filter((r) => Boolean(r.relAudio)).length,
    beforeAfter: results.filter((r) => Boolean(r.relBeforeAfter)).length,
    report: results.filter((r) => Boolean(r.relReport)).length,
  };
  const pdfProfiles = new Set(results.filter((r) => r.relPdf || r.pdfUaProfile || r.profile).map(resolvePdfUaLabel));
  const kpiPdfProfile = pdfProfiles.size === 1 ? Array.from(pdfProfiles)[0] : (pdfProfiles.size > 1 ? 'PDF/UA' : 'PDF/UA-2');
  const facetCounts = {
    all: indexResults.length,
    needs_review: indexResults.filter((r) => r.needsReview).length,
    zero_fail: indexResults.filter((r) => parseOptionalNonNeg(r.newFailedChecks) === 0).length,
    human_reviewed: indexResults.filter((r) => r.humanReviewed).length,
    forms: indexResults.filter((r) => finiteNonNeg(r.livePdfWidgets ?? r.acroFormWidgets ?? r.widgets ?? 0) > 0).length,
    math: indexResults.filter((r) => finiteNonNeg(r.mathMlAfCount ?? r.mathMlCount ?? r.htmlMathCount ?? 0) > 0).length,
    ocr: indexResults.filter((r) => Boolean(r.isOcr === true || r.ocrDraft === true || (r.ocr && typeof r.ocr === 'object'))).length,
    audio: indexResults.filter((r) => Boolean(r.relAudio)).length,
    multilingual: indexResults.filter((r) => Boolean(r.multilingual === true || finiteNonNeg(r.translationCount ?? 0) > 0)).length,
  };
  const formatStripItems = [
    ['Accessible HTML', formatCounts.html],
    [kpiPdfProfile, formatCounts.pdf],
    ['Large Print', formatCounts.largePrint],
    ['EPUB 3', formatCounts.epub],
    ['Braille (.brf)', formatCounts.brf],
    ['Word (.docx)', formatCounts.docx],
    ['Markdown', formatCounts.markdown],
    ['Audio (MP3)', formatCounts.audio],
    ['Transcripts', formatCounts.beforeAfter],
  ].filter(([, count]) => count > 0);
  const quickFilterSpecs = [
    ['all', 'All', facetCounts.all],
    ['needs_review', 'Needs Review', facetCounts.needs_review],
    ['zero_fail', '0-Fail Automated', facetCounts.zero_fail],
    ['human_reviewed', 'Human Reviewed', facetCounts.human_reviewed],
    ['forms', 'Fillable Forms', facetCounts.forms],
    ['math', 'MathML / STEM', facetCounts.math],
    ['ocr', 'OCR Draft', facetCounts.ocr],
    ['audio', 'Audio', facetCounts.audio],
    ['multilingual', 'Multilingual', facetCounts.multilingual],
  ].filter(([id, , count]) => id === 'all' || count > 0);

  const summary = {
    schema: 'alloflow.showcase_portal.v1',
    generatedAt: new Date().toISOString(),
    orgName,
    totalDocs: results.length,
    // Retain the v1 presence counter for consumers of existing summaries.
    verifiedAfterCount: validatorResultsCount,
    unverifiedAfterCount,
    validatorResultsCount,
    zeroFailureCount: results.filter((r) => parseOptionalNonNeg(r.newFailedChecks) === 0).length,
    humanReviewedCount: results.filter((r) => r.humanReviewed).length,
    needsReviewCount: results.filter((r) => r.needsReview).length,
    totalOrigFailed,
    totalPassed,
    totalFailed,
    formatCounts,
    results,
  };
  const summaryPath = path.join(outputDir, 'showcase_summary.json');
  writeFileAtomic(summaryPath, JSON.stringify(summary, null, 2));

  let indexPath = null;
  let startHerePath = null;
  if (writeIndexHtml) {
    const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file: data: blob:; base-uri 'none'; form-action 'none'">
<title>${escHtml(orgName)} — AlloFlow Accessibility Pilot</title>
<style>
  :root{--brand:${accentColor};--ink:#0f172a;--muted:#475569;--border:#cbd5e1;--bg:#f8fafc;--focus:#0b57d0;--focus-dark:#ffd166;}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--ink);line-height:1.55}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;border:0}
  a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,.table-wrap:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  header a:focus-visible,.skip-link:focus{outline:3px solid var(--focus-dark);outline-offset:2px}
  nav.skip-nav{position:relative}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--brand);color:#fff;padding:0.6rem 1rem;font-weight:700;z-index:10}
  .skip-link:focus{left:0.5rem;top:0.5rem}
  header{background:var(--brand);color:#fff;padding:1.75rem 1.25rem}
  .wrap{max-width:1120px;margin:0 auto}
  main{max-width:1120px;margin:1.5rem auto 3rem;padding:0 1.25rem}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin-bottom:1rem}
  .kpi{background:#fff;border:1px solid var(--border);border-radius:10px;padding:1rem}
  .kpi strong{display:block;font-size:1.5rem;color:var(--brand)}
  .kpi span{font-size:0.86rem;color:var(--muted)}
  .fmt-bar{display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;margin:0 0 0.9rem;padding:0.6rem 0.85rem;background:#fff;border:1px solid var(--border);border-radius:10px;font-size:0.82rem}
  .fmt-bar strong{color:var(--ink);margin-right:0.2rem}
  .fmt-chip{display:inline-block;padding:0.15rem 0.55rem;border-radius:999px;background:#f1f5f9;color:#1e293b;font-weight:600;border:1px solid #cbd5e1}
  .chip-bar{display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;margin:0 0 0.85rem}
  .facet-btn{padding:0.32rem 0.72rem;min-height:30px;border-radius:999px;border:1px solid #64748b;background:#fff;color:var(--ink);font-size:0.82rem;font-weight:600;cursor:pointer}
  .facet-btn[aria-pressed="true"]{background:var(--brand);color:#fff;border-color:var(--brand)}
  .filter-bar{margin-bottom:1rem;display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center}
  .filter-bar input,.filter-bar select{padding:0.45rem 0.7rem;border:1px solid #64748b;border-radius:8px;font-size:0.9rem;background:#fff;color:var(--ink);max-width:100%}
  .filter-bar input{flex:1 1 200px;min-width:0}
  .table-wrap{width:100%;overflow-x:auto}
  table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--border)}
  caption{caption-side:top;text-align:left;font-weight:700;padding:0.5rem 0;color:var(--ink)}
  th,td{padding:0.75rem;border-bottom:1px solid var(--border);text-align:left;font-size:0.92rem;vertical-align:top}
  th{background:#f1f5f9}
  tbody th[scope="row"]{background:#fff;font-weight:400}
  .pill{display:inline-block;padding:0.18rem 0.55rem;border-radius:999px;font-size:0.78rem;font-weight:700}
  .pass{background:#dcfce7;color:#166534}
  .fail{background:#fee2e2;color:#991b1b}
  .unverified{background:#fef3c7;color:#78350f;border:1px solid #d97706}
  .meta-tags{display:flex;flex-wrap:wrap;gap:0.28rem;margin-top:0.32rem}
  .meta-tag{display:inline-block;padding:0.1rem 0.45rem;border-radius:6px;background:#f1f5f9;color:#1e293b;font-size:0.74rem;font-weight:600;border:1px solid #cbd5e1}
  .meta-tag.qa-warn{background:#fef3c7;color:#78350f;border-color:#d97706}
  .meta-tag.qa-ok{background:#ecfdf5;color:#065f46;border-color:#6ee7b7}
  .links{display:flex;flex-wrap:wrap;align-items:center;gap:0.3rem}
  .links a{display:inline-flex;align-items:center;min-height:26px;margin:0;padding:0.25rem 0.55rem;border-radius:6px;background:#eef2ff;color:#1e3a8a;text-decoration:none;font-weight:600;font-size:0.82rem;white-space:nowrap}
  .audio-btn{display:inline-flex;align-items:center;min-height:26px;margin:0;padding:0.25rem 0.55rem;border-radius:6px;border:1px solid #1e3a8a;background:#fff;color:#1e3a8a;font-weight:600;font-size:0.82rem;cursor:pointer;white-space:nowrap}
  .copy-link-btn{display:inline-flex;align-items:center;min-height:26px;margin:0;padding:0.25rem 0.55rem;border-radius:6px;border:1px solid #64748b;background:#fff;color:#0f172a;font-weight:600;font-size:0.82rem;cursor:pointer;white-space:nowrap}
  @media (min-width:721px){.links{flex-wrap:nowrap}}
  .doc-details{margin-top:0.45rem;font-size:0.82rem;color:#334155}
  .doc-details summary{cursor:pointer;font-weight:700;color:var(--brand);display:inline-flex;align-items:center;min-height:26px}
  .doc-details-body{margin-top:0.35rem;padding:0.55rem 0.7rem;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px}
  .doc-details-list{margin:0;padding-inline-start:1.1rem}
  .doc-details-list li{margin:0.18rem 0}
  tbody tr.doc-highlighted{outline:3px solid var(--focus);outline-offset:-2px;background:#eff6ff}
  tbody tr.doc-highlighted th[scope="row"]{background:#eff6ff}
  .print-exec-note{display:none}
  .lazy-audio-slot audio{display:block;margin-top:0.35rem;max-width:260px;height:36px}
  .audio-err{display:block;margin-top:0.25rem;font-size:0.8rem;color:#991b1b;font-weight:600}
  tbody tr[hidden]{display:none}
  .sort-th-btn{font:inherit;color:inherit;background:transparent;border:1px solid transparent;padding:0.15rem 0.25rem;margin:-0.15rem -0.25rem;border-radius:4px;cursor:pointer;display:inline-flex;align-items:center;gap:0.3rem;text-align:start;min-height:26px}
  .sort-th-btn:hover{text-decoration:underline}
  .sort-ind{font-size:0.85em;color:#334155}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.pill,.meta-tag,.fmt-chip,.facet-btn,.links a,.copy-link-btn,.doc-details-body,#exportCsvBtn,#resetFilter{border:1px solid CanvasText}.facet-btn[aria-pressed="true"]{border:2px solid Highlight}th[aria-sort="ascending"] .sort-th-btn,th[aria-sort="descending"] .sort-th-btn{border-color:Highlight}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible,.table-wrap:focus-visible{outline:3px solid Highlight}}
  @media print{.filter-bar,.chip-bar,.skip-nav,.skip-link,header nav,.audio-btn,.copy-link-btn,.lazy-audio-slot{display:none!important}@page{margin:0.6in}body{background:#fff;color:#000;font-size:10.5pt;line-height:1.4}header{background:#fff;color:#000;border-bottom:2px solid #000;padding:0.6rem 0}header p{color:#000!important}.print-exec-note{display:block;margin:0.4rem 0 0.75rem;padding:0.45rem 0.65rem;border:1px solid #000;font-size:9.5pt}.kpis{grid-template-columns:repeat(4,1fr);gap:0.5rem;margin-bottom:0.75rem}.kpi{border:1px solid #000;border-radius:4px;padding:0.5rem;break-inside:avoid}.kpi strong{color:#000;font-size:1.15rem}.fmt-bar{border:1px solid #000;border-radius:4px;padding:0.35rem 0.5rem}.fmt-chip,.pill,.meta-tag{border:1px solid #475569;background:#fff;color:#000}.table-wrap{overflow:visible}table{border:1px solid #000}thead{display:table-header-group}th,td{padding:0.4rem;border-bottom:1px solid #64748b;font-size:9.5pt}tr{break-inside:avoid}.links a{background:none;color:#000;padding:0 0.35rem 0 0;border:0;text-decoration:underline}.doc-details-body{background:#fff;border-color:#64748b}}
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<header><div class="wrap">
  <h1>${escHtml(orgName)} — Accessible Document Pilot</h1>
  <p style="margin:0;color:#ffffff">${escHtml(tagline)}</p>
  <nav aria-label="Portal views" style="margin-top:0.85rem;display:flex;gap:0.5rem;flex-wrap:wrap">
    <a href="BEFORE_AFTER_DEMO.html" style="background:#fff;color:${accentColor};padding:0.42rem 0.85rem;border-radius:8px;font-weight:700;text-decoration:none;font-size:0.86rem">Side-by-Side &amp; Screen-Reader Viewer</a>
    <a href="REQUEST_ACCESSIBLE_COPY.html" style="background:#1e293b;color:#fff;border:1px solid rgba(255,255,255,0.65);padding:0.42rem 0.85rem;border-radius:8px;font-weight:700;text-decoration:none;font-size:0.86rem">Request Accessible Copy (28 CFR &sect; 35.160)</a>
  </nav>
</div></header>
<main id="main-content">
  <p class="print-exec-note"><strong>Executive Summary Print Edition</strong> &mdash; ${escHtml(orgName)} (${results.length} documents, ${summary.humanReviewedCount}/${results.length} human reviews recorded). Automated checks are advisory pre-screens and never certify legal WCAG, PDF/UA, Section 508, or ADA Title II conformance.</p>
  <section class="kpis" aria-label="Pilot metrics">
    <div class="kpi"><strong>${results.length}</strong><span>${unverifiedAfterCount === results.length && results.length > 0 ? 'Documents cataloged (validation pending)' : (unverifiedAfterCount > 0 ? `Documents (${unverifiedAfterCount} unverified)` : (totalFailed > 0 ? 'Public documents audited (review flagged items)' : 'Documents with no reported PDF failures'))}</span></div>
    <div class="kpi"><strong>${unverifiedAfterCount === results.length && results.length > 0 ? 'N/A' : (unverifiedAfterCount > 0 ? `${totalFailed} Known Failed` : `${totalFailed} Failed`)}</strong><span>${unverifiedAfterCount === results.length && results.length > 0 ? 'Validator results unavailable' : (unverifiedAfterCount > 0 ? `veraPDF ${escHtml(kpiPdfProfile)} (${validatorResultsCount}/${results.length} checked, ${totalPassed.toLocaleString()} passed)` : `veraPDF ${escHtml(kpiPdfProfile)} checks (${totalPassed.toLocaleString()} passed)`)}</span></div>
    ${hasAnyOrigChecks && totalOrigFailed > 0 ? `<div class="kpi"><strong>${totalOrigFailed.toLocaleString()} &rarr; ${unverifiedAfterCount === results.length ? 'N/A' : totalFailed}</strong><span>Recorded PDF/UA failures before and after${unverifiedAfterCount > 0 ? ' (partial results)' : ''}</span></div>` : ''}
    <div class="kpi"><strong>${summary.humanReviewedCount} of ${results.length}</strong><span>Human reviews recorded · ${summary.needsReviewCount} drafts need review</span></div>
  </section>
  ${formatStripItems.length > 0 ? `<div class="fmt-bar" aria-label="Available accessible formats"><strong>Format coverage:</strong>${formatStripItems.map(([lbl, cnt]) => `<span class="fmt-chip">${escHtml(lbl)}: ${cnt}</span>`).join('')}</div>` : ''}
  ${quickFilterSpecs.length > 1 ? `<div class="chip-bar" role="group" aria-label="Quick document filters">${quickFilterSpecs.map(([fid, lbl, cnt], idx) => `<button type="button" class="facet-btn" data-facet="${escHtml(fid)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${escHtml(lbl)} (${cnt})</button>`).join('')}</div>` : ''}
  <div class="filter-bar">
    <label for="docFilter"><strong>Filter documents:</strong></label>
    <input id="docFilter" type="search" placeholder="Search by title or category...">
    ${categories.length > 1 ? `<label for="catFilter"><strong>Category:</strong></label><select id="catFilter"><option value="">All categories</option>${categories.map((c) => `<option value="${escHtml(c.toLowerCase())}">${escHtml(c)}</option>`).join('')}</select>` : ''}
    <label for="sortFilter"><strong>Sort by:</strong></label>
    <select id="sortFilter">
      <option value="impact" selected>Featured / Highest Impact (Default)</option>
      <option value="pages-desc">Length: Longest First (Pages &darr;)</option>
      <option value="pages-asc">Length: Shortest First (Pages &uarr;)</option>
      <option value="features-desc">Most Technical Features</option>
      <option value="title">Title (A&ndash;Z)</option>
      <option value="title-desc">Title (Z&ndash;A)</option>
      <option value="before_desc">Baseline fails (high &rarr; low)</option>
      <option value="before_asc">Baseline fails (low &rarr; high)</option>
      <option value="after_desc">Remaining fails (high &rarr; low)</option>
      <option value="after_asc">Remaining fails (low &rarr; high)</option>
      <option value="review_first">Needs review first</option>
    </select>
    <button type="button" id="resetFilter" style="padding:0.45rem 0.75rem;border:1px solid #64748b;border-radius:8px;background:#fff;color:#0f172a;font-size:0.86rem;font-weight:600;cursor:pointer" hidden>Reset filters</button>
    <button type="button" id="exportCsvBtn" style="padding:0.45rem 0.75rem;border:1px solid #64748b;border-radius:8px;background:#fff;color:#0f172a;font-size:0.86rem;font-weight:600;cursor:pointer">Export CSV</button>
    <span id="filterCount" role="status" aria-live="polite" style="font-size:0.86rem;color:#475569">Showing ${indexResults.length} of ${indexResults.length}</span>
    <span id="audioStatus" class="sr-only" role="status" aria-live="polite"></span>
  </div>
  <div class="table-wrap" data-scroll-label="Pilot documents and accessible formats">
  <table>
    <caption>Accessible document pilot catalog (${indexResults.length} documents)</caption>
    <thead><tr><th scope="col" aria-sort="none" data-sort-col="title" data-sort-alt="title-desc"><button type="button" class="sort-th-btn" data-sort-target="title" data-sort-alt="title-desc">Document <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th><th scope="col" aria-sort="none" data-sort-col="before_desc" data-sort-alt="before_asc"><button type="button" class="sort-th-btn" data-sort-target="before_desc" data-sort-alt="before_asc">Before <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th><th scope="col" aria-sort="none" data-sort-col="after_desc" data-sort-alt="after_asc"><button type="button" class="sort-th-btn" data-sort-target="after_desc" data-sort-alt="after_asc">After <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th><th scope="col">Formats</th></tr></thead>
    <tbody id="docRows">
      ${(() => {
        const usedAnchors = new Set();
        return indexResults
          .map(
            (r, rowIdx) => {
              const docLabel = escHtml(r.title || r.id);
              const docAnchorId = makeDocAnchorId(r.id || r.title, rowIdx, usedAnchors);
              const srSuffix = `<span class="sr-only"> — ${docLabel}</span>`;
              const origFailNum = parseOptionalNonNeg(r.origFailedChecks);
              const hasOrigFail = origFailNum !== null;
              const afterFailNum = parseOptionalNonNeg(r.newFailedChecks);
              const hasAfterFail = afterFailNum !== null;
              const afterPassNum = parseOptionalNonNeg(r.newPassedChecks);
              const hasAfterPass = afterPassNum !== null;
              const pagesNum = parseOptionalNonNeg(r.pages);
              const widgetsNum = finiteNonNeg(r.livePdfWidgets ?? r.acroFormWidgets ?? r.widgets ?? 0);
              const mathNum = finiteNonNeg(r.mathMlAfCount ?? r.mathMlCount ?? r.htmlMathCount ?? 0);
              const isOcrFlag = Boolean(r.isOcr === true || r.ocrDraft === true || (r.ocr && typeof r.ocr === 'object'));
              const isMlFlag = Boolean(r.multilingual === true || finiteNonNeg(r.translationCount ?? 0) > 0);
              const axeNum = parseOptionalNonNeg(r.axeViolations);
              const axeMobNum = parseOptionalNonNeg(r.axeMobile320Violations);
              const overflowNum = parseOptionalNonNeg(r.overflow320Px);
              const s1Num = parseOptionalNonNeg(r.stage1Fails);
              const s2Num = parseOptionalNonNeg(r.stage2Fails);
              const s3Num = parseOptionalNonNeg(r.stage3Fails);
              const eaNum = parseOptionalNonNeg(r.eaFailures);
              const fidelityStatus = r.sourceFidelity
                ? ((r.sourceFidelity.htmlMatched === true && r.sourceFidelity.pdfMatched === true) ? 'matched' : 'review')
                : '';
              const pdfLabel = resolvePdfUaLabel(r);
              const fmtCount = countDocFormats(r);
              const impactScore = computeImpactScore(r);
              const featureScore = computeFeatureScore(r);
              const needsReviewFlag = r.needsReview ? '1' : '0';
              const afterCls = !hasAfterFail ? 'unverified' : (afterFailNum > 0 ? 'fail' : 'pass');
              const afterText = !hasAfterFail
                ? (hasAfterPass ? `Unverified fails / ${afterPassNum.toLocaleString()} passed` : 'Validator result unavailable')
                : (hasAfterPass ? `${afterFailNum} failed / ${afterPassNum.toLocaleString()} passed` : `${afterFailNum} failed (passed count unrecorded)`);
              const slotId = `audio-slot-${rowIdx}`;
              const featureTags = [];
              if (pagesNum !== null && pagesNum > 0) featureTags.push(`${pagesNum}p`);
              if (widgetsNum > 0) featureTags.push(`${widgetsNum} form ${widgetsNum === 1 ? 'field' : 'fields'}`);
              if (mathNum > 0) featureTags.push(`${mathNum} MathML`);
              if (isOcrFlag) featureTags.push('OCR Draft');
              if (isMlFlag) featureTags.push(r.translationCount ? `${r.translationCount} langs` : 'Multilingual');
              if (r.isSlide16x9) featureTags.push('16:9 Slides');
              if (r.abridged === true || r.sourceCoverageNote) featureTags.push(r.sourceCoverageNote ? String(r.sourceCoverageNote).slice(0, 48) : 'Summary scope');
              const qaTags = [];
              if (axeNum !== null) qaTags.push([axeNum === 0 ? 'qa-ok' : 'qa-warn', `axe: ${axeNum}`]);
              if (overflowNum !== null) qaTags.push([overflowNum <= 0 ? 'qa-ok' : 'qa-warn', overflowNum <= 0 ? '320px: 0px' : `320px: +${overflowNum}px`]);
              if (s1Num !== null && s1Num > 0) qaTags.push(['qa-warn', `S1 QA: ${s1Num}`]);
              if (s2Num !== null && s2Num > 0) qaTags.push(['qa-warn', `S2 QA: ${s2Num}`]);
              if (s3Num !== null && s3Num > 0) qaTags.push(['qa-warn', `S3 QA: ${s3Num}`]);
              if (fidelityStatus === 'review') qaTags.push(['qa-warn', 'Fidelity check needed']);
              else if (fidelityStatus === 'matched') qaTags.push(['qa-ok', 'Fidelity matched']);
              const facets = ['all'];
              if (r.needsReview) facets.push('needs_review');
              if (hasAfterFail && afterFailNum === 0) facets.push('zero_fail');
              if (r.humanReviewed) facets.push('human_reviewed');
              if (widgetsNum > 0) facets.push('forms');
              if (mathNum > 0) facets.push('math');
              if (isOcrFlag) facets.push('ocr');
              if (r.relAudio) facets.push('audio');
              if (isMlFlag) facets.push('multilingual');
              const detailItems = [];
              detailItems.push(`PDF/UA Profile: ${r.relPdf ? pdfLabel : 'No tagged PDF linked'} · ${fmtCount} ${fmtCount === 1 ? 'format' : 'formats'} available`);
              if (s1Num !== null || s2Num !== null || s3Num !== null) {
                detailItems.push(`Comprehensive QA: Stage 1 (${s1Num !== null ? `${s1Num} fail` : 'n/r'}), Stage 2 (${s2Num !== null ? `${s2Num} fail` : 'n/r'}), Stage 3 (${s3Num !== null ? `${s3Num} fail` : 'n/r'})`);
              }
              if (axeNum !== null || axeMobNum !== null || overflowNum !== null || eaNum !== null) {
                const parts = [];
                if (axeNum !== null) parts.push(`axe desktop: ${axeNum}`);
                if (axeMobNum !== null) parts.push(`axe 320px: ${axeMobNum}`);
                if (overflowNum !== null) parts.push(`320px overflow: ${overflowNum}px`);
                if (eaNum !== null) parts.push(`Equal Access: ${eaNum}`);
                detailItems.push(`Web & Reflow Checks: ${parts.join(' · ')}`);
              }
              detailItems.push(`Source Fidelity & Scope: ${fidelityStatus === 'matched' ? 'Matched (HTML & PDF)' : (fidelityStatus === 'review' ? 'Manual fidelity check required' : 'Not recorded')}${r.sourceCoverageNote ? ` · ${String(r.sourceCoverageNote).slice(0, 120)}` : (r.abridged === true ? ' · Summary / abridged scope' : '')}`);
              if (Array.isArray(r.reviewReasons) && r.reviewReasons.length) {
                detailItems.push(`Review Notes: ${r.reviewReasons.slice(0, 3).map((x) => String(x).slice(0, 120)).join('; ')}`);
              }
              return `<tr id="${escHtml(docAnchorId)}" data-doc-id="${escHtml(String(r.id || r.relHtml || r.title || ''))}" data-doc-anchor="${escHtml(docAnchorId)}" data-q="${escHtml(`${r.title || r.id} ${r.category || ''} ${featureTags.join(' ')}`.toLowerCase())}" data-cat="${escHtml(String(r.category || '').toLowerCase())}" data-facets="${escHtml(facets.join(' '))}" data-title="${escHtml(String(r.title || r.id || '').toLowerCase())}" data-orig-fails="${hasOrigFail ? origFailNum : ''}" data-after-fails="${hasAfterFail ? afterFailNum : ''}" data-after-passed="${hasAfterPass ? afterPassNum : ''}" data-pages="${pagesNum !== null ? pagesNum : ''}" data-impact="${impactScore}" data-features="${featureScore}" data-needs-review="${needsReviewFlag}" data-human-reviewed="${r.humanReviewed ? 'yes' : 'no'}" data-pdf-profile="${escHtml(r.relPdf ? pdfLabel : '')}" data-axe="${axeNum !== null ? axeNum : ''}" data-overflow320="${overflowNum !== null ? overflowNum : ''}" data-fidelity="${escHtml(fidelityStatus)}" data-fmt-count="${fmtCount}">
        <th scope="row"><strong>${docLabel}</strong>${r.category ? `<br><span style="color:#475569;font-size:0.82rem">${escHtml(r.category)}</span>` : ''}${featureTags.length ? `<div class="meta-tags">${featureTags.map((t) => `<span class="meta-tag">${escHtml(t)}</span>`).join('')}</div>` : ''}<details class="doc-details"><summary>Details &amp; QA${srSuffix}</summary><div class="doc-details-body"><ul class="doc-details-list">${detailItems.map((line) => `<li>${escHtml(line)}</li>`).join('')}</ul></div></details></th>
        <td><span class="pill ${hasOrigFail ? 'fail' : 'unverified'}">${hasOrigFail ? `${origFailNum.toLocaleString()} fails` : 'Baseline unavailable'}</span></td>
        <td><span class="pill ${afterCls}">${afterText}</span><br>${r.humanReviewed ? 'Human review recorded' : 'Human review pending'}${r.humanReviewed && r.needsReview ? ' · Further review needed' : ''}${qaTags.length ? `<div class="meta-tags">${qaTags.map(([cls, txt]) => `<span class="meta-tag ${cls}">${escHtml(txt)}</span>`).join('')}</div>` : ''}</td>
        <td class="links">
          ${r.relHtml ? `<a href="${escHtml(encodePortalRelHref(r.relHtml))}">HTML${srSuffix}</a>` : ''}
          ${r.relPdf ? `<a href="${escHtml(encodePortalRelHref(r.relPdf))}">${escHtml(pdfLabel)}${srSuffix}</a>` : ''}
          ${r.relLargePrint ? `<a href="${escHtml(encodePortalRelHref(r.relLargePrint))}">Large Print${srSuffix}</a>` : ''}
          ${r.relBrf ? `<a href="${escHtml(encodePortalRelHref(r.relBrf))}" download>Braille (.brf)${srSuffix}</a>` : ''}
          ${r.relEpub ? `<a href="${escHtml(encodePortalRelHref(r.relEpub))}" download>EPUB 3${srSuffix}</a>` : ''}
          ${r.relDocx ? `<a href="${escHtml(encodePortalRelHref(r.relDocx))}" download>Word (.docx)${srSuffix}</a>` : ''}
          ${r.relMarkdown ? `<a href="${escHtml(encodePortalRelHref(r.relMarkdown))}" download>Markdown${srSuffix}</a>` : ''}
          ${r.relAudio ? `<a href="${escHtml(encodePortalRelHref(r.relAudio))}" target="_blank" rel="noopener">Audio (MP3)<span class="sr-only"> — ${docLabel} (opens in new tab)</span></a><button type="button" class="audio-btn" data-audio-src="${escHtml(encodePortalRelHref(r.relAudio))}" data-audio-title="${docLabel}" aria-expanded="false" aria-controls="${slotId}">Listen inline${srSuffix}</button><span id="${slotId}" class="lazy-audio-slot" hidden></span>` : ''}
          ${r.relReport ? `<a href="${escHtml(encodePortalRelHref(r.relReport))}">Report${srSuffix}</a>` : ''}
          <a href="BEFORE_AFTER_DEMO.html?doc=${encodeURIComponent(String(r.id || ''))}">Side-by-Side${srSuffix}</a>
          <button type="button" class="copy-link-btn" data-doc-hash="#${escHtml(docAnchorId)}" data-doc-title="${docLabel}">Copy Link${srSuffix}</button>
        </td>
      </tr>`;
            }
          )
          .join('\n      ');
      })()}
      <tr id="emptyRow" hidden><td colspan="4" style="padding:1.5rem 1rem;text-align:center;color:#475569;font-size:0.95rem">No matching documents. Clear search or <button type="button" id="emptyResetBtn" style="padding:0.35rem 0.7rem;border:1px solid #64748b;border-radius:6px;background:#fff;color:#0f172a;font-size:0.86rem;font-weight:600;cursor:pointer">reset filters</button>.</td></tr>
    </tbody>
  </table>
  </div>
</main>
<script>
(function () {
  var qEl = document.getElementById('docFilter');
  var cEl = document.getElementById('catFilter');
  var sEl = document.getElementById('sortFilter');
  var facetBtns = Array.prototype.slice.call(document.querySelectorAll('.facet-btn[data-facet]'));
  var sortHeaders = Array.prototype.slice.call(document.querySelectorAll('th[data-sort-col]'));
  var sortThBtns = Array.prototype.slice.call(document.querySelectorAll('.sort-th-btn'));
  var rEl = document.getElementById('resetFilter');
  var exportCsvBtn = document.getElementById('exportCsvBtn');
  var emptyRow = document.getElementById('emptyRow');
  var emptyResetBtn = document.getElementById('emptyResetBtn');
  var stEl = document.getElementById('filterCount');
  var audioStEl = document.getElementById('audioStatus');
  var tbody = document.getElementById('docRows');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#docRows tr[data-q]'));
  var activeFacet = 'all';
  rows.forEach(function (tr, idx) { tr.setAttribute('data-orig-idx', String(idx)); });
  function syncAriaSort(mode) {
    sortHeaders.forEach(function (th) {
      var col = th.getAttribute('data-sort-col');
      var alt = th.getAttribute('data-sort-alt') || '';
      var ind = th.querySelector('.sort-ind');
      if (col === mode) {
        var dir = mode === 'title' ? 'ascending' : 'descending';
        th.setAttribute('aria-sort', dir);
        if (ind) ind.textContent = dir === 'ascending' ? '\\u25b2' : '\\u25bc';
      } else if (alt && alt === mode) {
        var altDir = mode === 'title-desc' ? 'descending' : 'ascending';
        th.setAttribute('aria-sort', altDir);
        if (ind) ind.textContent = altDir === 'ascending' ? '\\u25b2' : '\\u25bc';
      } else {
        th.setAttribute('aria-sort', 'none');
        if (ind) ind.textContent = '\\u2195';
      }
    });
  }
  function safeAudioSrc(raw) {
    var s = String(raw || '').trim();
    if (!s || /[\\x00-\\x1f\\x7f]/.test(s)) return '';
    var d = s;
    for (var i = 0; i < 2; i++) {
      try { var n = decodeURIComponent(d); if (n === d) break; d = n; } catch (_) { return ''; }
    }
    var c = s.replace(/\\s+/g, ''), cd = d.replace(/\\s+/g, '');
    if (/^https:\\/\\//i.test(c) && !/(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)/.test(d)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(c) || /^[a-z][a-z0-9+.-]*:/i.test(cd) || c.indexOf('//') === 0 || cd.indexOf('//') === 0 || /^[/\\\\]/.test(s) || /^[/\\\\]/.test(d) || /(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)/.test(d)) return '';
    return s;
  }
  function numAttrOrMissing(el, attr) {
    var v = el.getAttribute(attr);
    if (v === null || v === '') return -1;
    var n = Number(v);
    return isFinite(n) && n >= 0 ? n : -1;
  }
  function normalizeSort(raw) {
    var legacy = { 'default': 'impact', 'orig': 'impact', 'title-asc': 'title', 'pages_desc': 'pages-desc', 'pages_asc': 'pages-asc' };
    var v = String(raw || 'impact');
    if (legacy[v]) v = legacy[v];
    if (sEl && sEl.options && Array.prototype.some.call(sEl.options, function (o) { return o.value === v; })) return v;
    return 'impact';
  }
  function setFacet(next) {
    var valid = facetBtns.some(function (b) { return b.getAttribute('data-facet') === next; });
    activeFacet = valid ? next : 'all';
    facetBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-facet') === activeFacet ? 'true' : 'false');
    });
  }
  function syncUrl() {
    try {
      if (!window.URLSearchParams || !window.history || !window.history.replaceState || window.location.protocol === 'file:') return;
      var p = new URLSearchParams(window.location.search);
      var q = (qEl ? qEl.value : '').trim();
      var c = cEl ? cEl.value : '';
      var s = normalizeSort(sEl ? sEl.value : 'impact');
      if (q) p.set('q', q); else p.delete('q');
      if (c) p.set('cat', c); else p.delete('cat');
      if (activeFacet && activeFacet !== 'all') p.set('facet', activeFacet); else p.delete('facet');
      if (s && s !== 'impact') p.set('sort', s); else p.delete('sort');
      var qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
    } catch (_) {}
  }
  function sortRows() {
    if (!tbody || !sEl) return;
    var mode = normalizeSort(sEl.value);
    if (sEl.value !== mode) sEl.value = mode;
    var sorted = rows.slice().sort(function (a, b) {
      var cmp = 0;
      if (mode === 'title') {
        cmp = (a.getAttribute('data-title') || '').localeCompare(b.getAttribute('data-title') || '');
      } else if (mode === 'title-desc') {
        cmp = (b.getAttribute('data-title') || '').localeCompare(a.getAttribute('data-title') || '');
      } else if (mode === 'before_desc') {
        cmp = numAttrOrMissing(b, 'data-orig-fails') - numAttrOrMissing(a, 'data-orig-fails');
      } else if (mode === 'before_asc') {
        var ao = numAttrOrMissing(a, 'data-orig-fails');
        var bo = numAttrOrMissing(b, 'data-orig-fails');
        cmp = (ao < 0 ? Number.MAX_SAFE_INTEGER : ao) - (bo < 0 ? Number.MAX_SAFE_INTEGER : bo);
      } else if (mode === 'after_desc') {
        cmp = numAttrOrMissing(b, 'data-after-fails') - numAttrOrMissing(a, 'data-after-fails');
      } else if (mode === 'after_asc') {
        var af = numAttrOrMissing(a, 'data-after-fails');
        var bf = numAttrOrMissing(b, 'data-after-fails');
        cmp = (af < 0 ? Number.MAX_SAFE_INTEGER : af) - (bf < 0 ? Number.MAX_SAFE_INTEGER : bf);
      } else if (mode === 'pages-desc') {
        cmp = numAttrOrMissing(b, 'data-pages') - numAttrOrMissing(a, 'data-pages');
      } else if (mode === 'pages-asc') {
        var ap = numAttrOrMissing(a, 'data-pages');
        var bp = numAttrOrMissing(b, 'data-pages');
        cmp = (ap < 0 ? Number.MAX_SAFE_INTEGER : ap) - (bp < 0 ? Number.MAX_SAFE_INTEGER : bp);
      } else if (mode === 'features-desc') {
        cmp = (Number(b.getAttribute('data-features') || 0) - Number(a.getAttribute('data-features') || 0));
      } else if (mode === 'review_first') {
        cmp = Number(b.getAttribute('data-needs-review') || 0) - Number(a.getAttribute('data-needs-review') || 0);
      } else {
        cmp = Number(b.getAttribute('data-impact') || 0) - Number(a.getAttribute('data-impact') || 0);
        if (cmp === 0) cmp = Number(b.getAttribute('data-features') || 0) - Number(a.getAttribute('data-features') || 0);
        if (cmp === 0) cmp = numAttrOrMissing(b, 'data-after-passed') - numAttrOrMissing(a, 'data-after-passed');
      }
      if (cmp !== 0) return cmp;
      return Number(a.getAttribute('data-orig-idx') || 0) - Number(b.getAttribute('data-orig-idx') || 0);
    });
    sorted.forEach(function (tr) { tbody.appendChild(tr); });
    if (emptyRow) tbody.appendChild(emptyRow);
    syncAriaSort(mode);
  }
  function apply(skipUrl) {
    sortRows();
    var q = (qEl ? qEl.value : '').trim().toLowerCase();
    var c = cEl ? cEl.value : '';
    var s = normalizeSort(sEl ? sEl.value : 'impact');
    var sLabel = (sEl && sEl.options && sEl.selectedIndex >= 0) ? sEl.options[sEl.selectedIndex].text : 'Featured / Highest Impact (Default)';
    var shown = 0;
    rows.forEach(function (tr) {
      var okQ = !q || (tr.dataset.q || '').includes(q);
      var okC = !c || (tr.dataset.cat || '') === c;
      var rowFacets = (' ' + (tr.getAttribute('data-facets') || 'all') + ' ');
      var okF = activeFacet === 'all' || rowFacets.indexOf(' ' + activeFacet + ' ') !== -1;
      var vis = okQ && okC && okF;
      tr.hidden = !vis;
      if (vis) shown += 1;
    });
    if (rEl) rEl.hidden = !(q || c || activeFacet !== 'all' || s !== 'impact');
    if (emptyRow) emptyRow.hidden = shown > 0;
    if (stEl) stEl.textContent = 'Showing ' + shown + ' of ' + rows.length + (s !== 'impact' ? ' (sorted by ' + sLabel + ')' : '');
    if (!skipUrl) syncUrl();
    if (typeof window.__alloSyncScrollRegions === 'function') window.__alloSyncScrollRegions();
  }
  try {
    if (window.URLSearchParams) {
      var initP = new URLSearchParams(window.location.search);
      var iq = initP.get('q'), ic = initP.get('cat'), is = initP.get('sort'), ifac = initP.get('facet');
      if (iq && qEl) qEl.value = iq;
      if (ic && cEl && Array.prototype.some.call(cEl.options, function (o) { return o.value === ic; })) cEl.value = ic;
      if (ifac) setFacet(ifac);
      if (is && sEl) sEl.value = normalizeSort(is);
      if (iq || ic || is || ifac) apply(true);
    }
  } catch (_) {}
  facetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setFacet(btn.getAttribute('data-facet') || 'all');
      apply();
    });
  });
  function pauseOtherAudio(current) {
    if (!tbody) return;
    Array.prototype.forEach.call(tbody.querySelectorAll('audio'), function (a) {
      if (a !== current && !a.paused) a.pause();
    });
  }
  if (tbody) {
    tbody.addEventListener('play', function (ev) {
      if (ev.target && ev.target.tagName === 'AUDIO') pauseOtherAudio(ev.target);
    }, true);
    tbody.addEventListener('click', function (ev) {
      var copyBtn = ev.target && ev.target.closest ? ev.target.closest('.copy-link-btn') : null;
      if (copyBtn) {
        var docHash = copyBtn.getAttribute('data-doc-hash') || '';
        var docTitle = copyBtn.getAttribute('data-doc-title') || 'document';
        if (docHash && /^#doc-[a-z0-9-]+$/i.test(docHash)) {
          try {
            if (window.history && window.history.replaceState && window.location.protocol !== 'file:') {
              window.history.replaceState(null, '', window.location.pathname + window.location.search + docHash);
            } else {
              window.location.hash = docHash;
            }
          } catch (_) {}
          focusHashRow(docHash);
          var fullUrl = (window.location && window.location.href ? window.location.href.split('#')[0] : '') + docHash;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(fullUrl).then(function () {
              if (audioStEl) audioStEl.textContent = 'Copied direct link for ' + docTitle + '.';
              if (stEl) stEl.textContent = 'Copied direct link for ' + docTitle + '.';
            }).catch(function () {
              if (audioStEl) audioStEl.textContent = 'Updated address bar to ' + docHash + ' for ' + docTitle + '.';
            });
          } else if (audioStEl) {
            audioStEl.textContent = 'Updated address bar to ' + docHash + ' for ' + docTitle + '.';
          }
        }
        return;
      }
      var btn = ev.target && ev.target.closest ? ev.target.closest('.audio-btn') : null;
      if (!btn) return;
      var slotId = btn.getAttribute('aria-controls');
      var slot = slotId ? document.getElementById(slotId) : btn.nextElementSibling;
      if (!slot || !slot.classList || !slot.classList.contains('lazy-audio-slot')) return;
      var title = btn.getAttribute('data-audio-title') || 'document';
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        var existing = slot.querySelector('audio');
        if (existing) existing.pause();
        slot.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        if (audioStEl) audioStEl.textContent = 'Closed inline audio player for ' + title + '.';
        return;
      }
      if (!slot.querySelector('audio')) {
        var src = safeAudioSrc(btn.getAttribute('data-audio-src'));
        if (!src) {
          var badMsg = document.createElement('span');
          badMsg.className = 'audio-err';
          badMsg.textContent = 'Audio file link is invalid or unavailable.';
          slot.appendChild(badMsg);
          slot.hidden = false;
          btn.setAttribute('aria-expanded', 'true');
          if (audioStEl) audioStEl.textContent = 'Audio unavailable for ' + title + '.';
          return;
        }
        var audio = document.createElement('audio');
        audio.controls = true;
        audio.preload = 'none';
        audio.setAttribute('aria-label', 'Audio narration for ' + title);
        audio.addEventListener('error', function () {
          var err = slot.querySelector('.audio-err');
          if (!err) {
            err = document.createElement('span');
            err.className = 'audio-err';
            slot.appendChild(err);
          }
          err.textContent = 'Unable to load audio inline. Use the Audio (MP3) link to open directly.';
          if (audioStEl) audioStEl.textContent = 'Unable to load audio inline for ' + title + '.';
        });
        audio.src = src;
        slot.appendChild(audio);
      }
      var targetAudio = slot.querySelector('audio');
      pauseOtherAudio(targetAudio);
      slot.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      if (audioStEl) audioStEl.textContent = 'Opened inline audio player for ' + title + '.';
    });
  }
  if (qEl) {
    qEl.addEventListener('input', function () { apply(); });
    qEl.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !ev.isComposing && qEl.value) {
        qEl.value = '';
        apply();
      }
    });
  }
  if (cEl) cEl.addEventListener('change', function () { apply(); });
  if (sEl) sEl.addEventListener('change', function () { apply(); });
  sortThBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!sEl) return;
      var target = btn.getAttribute('data-sort-target') || 'impact';
      var alt = btn.getAttribute('data-sort-alt') || '';
      if (sEl.value === target && alt) sEl.value = alt;
      else if (sEl.value === alt || sEl.value === target) sEl.value = 'impact';
      else sEl.value = target;
      apply();
    });
  });
  function resetAll() {
    if (qEl) qEl.value = '';
    if (cEl) cEl.value = '';
    setFacet('all');
    if (sEl) sEl.value = 'impact';
    apply();
    if (qEl) qEl.focus();
  }
  function csvCell(val) {
    var raw = String(val == null ? '' : val);
    var dangerous = /^[=+\\-@\\t\\r]/.test(raw) || /^[ \\t]*[=+\\-@\\t\\r]/.test(raw);
    var s = raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n');
    if (dangerous) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function exportVisibleCsv() {
    var vis = Array.prototype.slice.call(document.querySelectorAll('#docRows tr[data-q]')).filter(function (tr) { return !tr.hidden; });
    if (!vis.length) {
      if (stEl) stEl.textContent = 'No visible rows to export.';
      return;
    }
    var header = ['Title', 'Category', 'Pages', 'Needs Review', 'Human Reviewed', 'PDF/UA Profile', 'Before Failed', 'After Failed', 'After Passed', 'Axe Violations', 'Mobile 320px Overflow', 'Source Fidelity', 'Format Count', 'Before Summary', 'After Summary', 'Links'];
    var lines = [header.map(csvCell).join(',')];
    for (var i = 0; i < vis.length; i++) {
      var tr = vis[i];
      var th = tr.querySelector('th[scope="row"] strong');
      var tds = tr.querySelectorAll('td');
      var linkEls = Array.prototype.slice.call(tr.querySelectorAll('.links a[href]'));
      var links = linkEls.map(function (a) { return a.getAttribute('href') || ''; }).filter(Boolean).join('; ');
      lines.push([
        th ? th.textContent.trim() : '',
        tr.getAttribute('data-cat') || '',
        tr.getAttribute('data-pages') || '',
        tr.getAttribute('data-needs-review') === '1' ? 'yes' : 'no',
        tr.getAttribute('data-human-reviewed') || 'no',
        tr.getAttribute('data-pdf-profile') || '',
        tr.getAttribute('data-orig-fails') || '',
        tr.getAttribute('data-after-fails') || '',
        tr.getAttribute('data-after-passed') || '',
        tr.getAttribute('data-axe') || '',
        tr.getAttribute('data-overflow320') || '',
        tr.getAttribute('data-fidelity') || '',
        tr.getAttribute('data-fmt-count') || '',
        tds[0] ? tds[0].textContent.trim() : '',
        tds[1] ? tds[1].textContent.trim() : '',
        links
      ].map(csvCell).join(','));
    }
    var csv = lines.join('\\r\\n') + '\\r\\n';
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'alloflow-showcase.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    if (stEl) stEl.textContent = 'Exported ' + vis.length + ' visible row(s) to CSV.';
  }
  function focusHashRow(hashStr) {
    var h = String(hashStr || (window.location ? window.location.hash : '') || '');
    if (!/^#doc-[a-z0-9-]+$/i.test(h)) return;
    var target = document.getElementById(h.slice(1));
    if (!target || target.tagName !== 'TR') return;
    if (target.hidden) {
      if (qEl) qEl.value = '';
      if (cEl) cEl.value = '';
      setFacet('all');
      apply(true);
    }
    rows.forEach(function (tr) { tr.classList.remove('doc-highlighted'); });
    target.classList.add('doc-highlighted');
    var det = target.querySelector('details.doc-details');
    if (det) det.open = true;
    try { if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ block: 'center' }); } catch (_) {}
  }
  window.addEventListener('hashchange', function () { focusHashRow(window.location.hash); });
  if (window.location && window.location.hash) focusHashRow(window.location.hash);
  if (rEl) rEl.addEventListener('click', resetAll);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAll);
  if (exportCsvBtn) exportCsvBtn.addEventListener('click', exportVisibleCsv);
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || !qEl) return;
    var t = ev.target;
    var tag = t && t.tagName ? t.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    ev.preventDefault();
    qEl.focus();
  });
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
</html>`;
    indexPath = path.join(outputDir, 'index.html');
    writeFileAtomic(indexPath, indexHtml);
    if (writeStartHereHtml) {
      startHerePath = path.join(outputDir, '00_START_HERE.html');
      writeFileAtomic(startHerePath, indexHtml);
    }
  }

  const backHref = opts.backHref ? sanitizePortalHref(opts.backHref) || 'index.html' : 'index.html';
  const requestHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' file: data: blob:; base-uri 'none'; form-action 'none'">
<title>Request an Accessible Copy — ${escHtml(orgName)}</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:760px;margin:2rem auto;padding:0 1.25rem;line-height:1.6;color:#0f172a;background:#f8fafc}
  a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}
  nav.skip-nav{position:relative}
  .skip-link{position:absolute;left:-9999px;top:0;background:${accentColor};color:#fff;padding:0.6rem 1rem;font-weight:700}
  .skip-link:focus{left:0.5rem;top:0.5rem}
  main{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:1.5rem}
  label{display:block;font-weight:700;margin:0.85rem 0 0.25rem}
  input,select,textarea{width:100%;padding:0.5rem;border:1px solid #64748b;border-radius:6px;font-size:0.95rem;font-family:inherit;color:#0f172a;background:#fff}
  textarea{min-height:140px;margin-top:0.5rem;font-family:ui-monospace,Consolas,monospace;font-size:0.86rem}
  button,.action-link{display:inline-block;margin-top:0.9rem;margin-right:0.5rem;padding:0.6rem 1.1rem;background:${accentColor};color:#fff;border:0;border-radius:8px;font-weight:700;font-size:0.92rem;cursor:pointer;text-decoration:none}
  .secondary{background:#fff;color:${accentColor};border:1px solid ${accentColor}}
  .summary-box{margin-top:1.25rem;padding-top:1rem;border-top:1px solid #cbd5e1}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){button,.action-link{border:2px solid ButtonText}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid Highlight}}
  @media print{body{background:#fff;margin:0}.skip-link,button,.action-link{display:none!important}main{border:0;padding:0}}
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<main id="main-content">
  <p><a href="${escHtml(backHref)}">&larr; Back to ${escHtml(orgName)} Pilot Hub</a></p>
  <h1>Request an Accessible Copy (28 CFR &sect; 35.160)</h1>
  <p>Generate a self-contained request summary for any ${escHtml(orgName)} document in Braille (.brf), PDF/UA-2, EPUB 3, Large Print, Audio, or translated HTML. Everything stays in your browser; nothing is transmitted by this page.</p>
  <noscript><p style="padding:0.75rem 1rem;border:1px solid #b45309;background:#fffbeb;color:#78350f;border-radius:8px"><strong>JavaScript required for local ticket generation:</strong> This offline page blocks form network submission (<code>form-action 'none'</code>). Enable JavaScript or send your request directly to ${contactEmail ? `<code>${escHtml(contactEmail)}</code>` : 'your organization&rsquo;s accessibility office'}.</p></noscript>
  <form id="reqForm" data-local-only>
    <label for="docTitle">Document Title or URL</label>
    <input id="docTitle" type="text" autocomplete="off" required>
    <label for="reqFmt">Preferred Format</label>
    <select id="reqFmt">
      <option>Accessible Semantic HTML</option>
      <option>Tagged PDF/UA-2</option>
      <option>UEB Braille (.brf)</option>
      <option>EPUB 3 e-Book</option>
      <option>Audio Read-Along (MP3)</option>
      <option>Large Print</option>
    </select>
    <label for="reqContact">Email or Phone</label>
    <span id="reqContactHint" style="display:block;font-size:0.84rem;color:#475569;margin-bottom:0.2rem">Enter an email address (e.g., name@example.org) or phone number where we can send your copy.</span>
    <input id="reqContact" type="text" autocomplete="off" aria-describedby="reqContactHint" required>
    <label for="reqNotes">Additional Needs or Language (optional)</label>
    <input id="reqNotes" type="text" autocomplete="off" placeholder="e.g., Spanish, Grade 2 Braille, fillable form">
    <button type="submit" disabled>Generate Request Summary</button>
  </form>
  <section id="summaryBox" class="summary-box" hidden aria-labelledby="summaryHeading">
    <h2 id="summaryHeading" style="margin:0 0 0.35rem;font-size:1.1rem">Ready-to-Send Request Summary</h2>
    <p id="confirm" role="status" aria-live="polite" style="margin:0 0 0.5rem;color:#475569;font-size:0.9rem"></p>
    <label for="reqSummary">Copy or download this ticket text</label>
    <textarea id="reqSummary" readonly></textarea>
    <div>
      <button type="button" id="copyReqBtn" class="secondary">Copy Summary</button>
      <button type="button" id="dlReqBtn" class="secondary">Download (.txt)</button>
      ${contactEmail ? `<a id="mailtoReqLink" class="action-link" href="mailto:${escHtml(contactEmail)}">Open blank email</a>` : ''}
    </div>
  </section>
</main>
<script>
(function () {
  var orgName = ${escapeJsonForHtmlScript(orgName)};
  var contactEmail = ${escapeJsonForHtmlScript(contactEmail)};
  var form = document.getElementById('reqForm');
  var box = document.getElementById('summaryBox');
  var out = document.getElementById('reqSummary');
  var confirm = document.getElementById('confirm');
  var copyBtn = document.getElementById('copyReqBtn');
  var dlBtn = document.getElementById('dlReqBtn');
  var mailLink = document.getElementById('mailtoReqLink');
  try {
    if (window.URLSearchParams) {
      var reqParams = new URLSearchParams(window.location.search);
      var prefillDoc = reqParams.get('doc');
      var titleEl = document.getElementById('docTitle');
      if (prefillDoc && titleEl && !titleEl.value) {
        titleEl.value = String(prefillDoc).slice(0, 240);
      }
    }
  } catch (_) {}
  if (form && box && out && confirm) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var docTitle = (document.getElementById('docTitle').value || '').trim();
      var fmt = document.getElementById('reqFmt').value || '';
      var contact = (document.getElementById('reqContact').value || '').trim();
      var notes = (document.getElementById('reqNotes').value || '').trim();
      var lines = [
        'Accessible Format Request (ADA Title II — 28 CFR § 35.160)',
        'Organization: ' + orgName,
        'Document: ' + docTitle,
        'Preferred Format: ' + fmt,
        'Requester Contact: ' + contact,
      ];
      if (notes) lines.push('Additional Notes / Language: ' + notes);
      lines.push('Generated: ' + new Date().toISOString());
      var text = lines.join('\\n') + '\\n';
      out.value = text;
      box.hidden = false;
      confirm.textContent = contactEmail
        ? 'Request summary generated locally. Copy the text you want to share, then open a blank email to ' + contactEmail + '.'
        : 'Request summary generated locally. Copy or download this summary and send it to your organization\\'s accessibility inbox.';
      // Keep optional contact details in the local summary. A copied link
      // or navigation record should only have the fixed subject.
      if (mailLink && contactEmail) mailLink.href = 'mailto:' + encodeURIComponent(contactEmail) + '?subject=Accessible%20format%20request';
      out.focus();
    });
    form.querySelector('button[type="submit"]').disabled = false;
  }
  if (copyBtn && out && confirm) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(out.value).then(function () {
          confirm.textContent = 'Request summary copied to clipboard.';
        }).catch(function () {
          out.select();
          confirm.textContent = 'Select and copy the summary text above.';
        });
      } else {
        out.select();
        confirm.textContent = 'Select and copy the summary text above.';
      }
    });
  }
  if (dlBtn && out && confirm) {
    dlBtn.addEventListener('click', function () {
      var blob = new Blob([out.value], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'accessible-copy-request.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      confirm.textContent = 'Downloaded accessible-copy-request.txt.';
    });
  }
})();
</script>
</body>
</html>`;
  const requestPath = path.join(outputDir, 'REQUEST_ACCESSIBLE_COPY.html');
  writeFileAtomic(requestPath, requestHtml);

  const compareHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-src 'self' https:; connect-src 'self'; base-uri 'none'; form-action 'none'">
<title>Side-by-Side Viewer — ${escHtml(orgName)}</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;padding:1.5rem;background:#f8fafc;color:#0f172a;line-height:1.55}
  nav.skip-nav{position:relative}
  .skip-link{position:absolute;left:-9999px;top:0;background:${accentColor};color:#fff;padding:0.6rem 1rem;font-weight:700;z-index:10}
  .skip-link:focus{left:0.5rem;top:0.5rem}
  a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}
  .toolbar{display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;margin:1rem 0}
  select,button{padding:0.45rem 0.7rem;border:1px solid #64748b;border-radius:7px;background:#fff;color:#0f172a;font-size:0.9rem;cursor:pointer;max-width:100%}
  select{min-width:0}
  button[aria-pressed="true"]{background:${accentColor};color:#fff;border-color:${accentColor}}
  .meta-strip{display:flex;flex-wrap:wrap;gap:0.4rem 0.75rem;align-items:center;margin:0 0 0.75rem;padding:0.55rem 0.85rem;background:#fff;border:1px solid #cbd5e1;border-radius:8px;font-size:0.84rem;color:#334155}
  .meta-pill{display:inline-block;padding:0.12rem 0.5rem;border-radius:999px;background:#f1f5f9;color:#1e293b;font-weight:600;border:1px solid #cbd5e1}
  .meta-pill.warn{background:#fef3c7;color:#78350f;border-color:#d97706}
  .meta-dl{display:inline-flex;align-items:center;padding:0.14rem 0.55rem;border-radius:999px;background:#eef2ff;color:#1e3a8a;border:1px solid #c7d2fe;font-weight:600;text-decoration:none;font-size:0.82rem}
  .meta-dl:hover{background:#e0e7ff}
  .split{display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;min-height:560px}
  .pane-head{display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;margin-bottom:0.35rem}
  @media(max-width:900px){.split{grid-template-columns:1fr}}
  iframe{width:100%;height:560px;border:1px solid #cbd5e1;border-radius:8px;background:#fff}
  .badge{display:inline-block;padding:0.2rem 0.6rem;border-radius:999px;font-size:0.82rem;font-weight:700}
  .badge.pass{background:#dcfce7;color:#166534}
  .badge.fail{background:#fee2e2;color:#991b1b}
  .badge.unverified{background:#fef3c7;color:#78350f;border:1px solid #d97706}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.badge,.meta-strip,.meta-pill,.meta-dl,iframe{border:1px solid CanvasText}a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid Highlight}}
  @media print{.skip-nav,.skip-link,.toolbar button{display:none!important}body{background:#fff;padding:0}}
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<main id="main-content">
  <p><a href="${escHtml(backHref)}">&larr; Back to ${escHtml(orgName)} Pilot Hub</a></p>
  <h1>Side-by-Side &amp; Full Screen-Reader Viewer — ${escHtml(orgName)}</h1>
  <div class="toolbar">
    <label for="docSel"><strong>Document:</strong></label>
    <select id="docSel"></select>
    <button type="button" id="prevDocBtn" aria-label="Previous document">&larr; Prev</button>
    <button type="button" id="nextDocBtn" aria-label="Next document">Next &rarr;</button>
    <button type="button" id="modeHtml" aria-pressed="true">Accessible HTML</button>
    <button type="button" id="modePdf" aria-pressed="false">Tagged PDF/UA</button>
    <button type="button" id="modeSr" aria-pressed="false" hidden>Screen-Reader Transcript</button>
    <span id="scoreBadge" class="badge unverified" hidden></span>
    <span id="status" role="status" aria-live="polite">Loading showcase_summary.json...</span>
  </div>
  <div id="docMetaStrip" class="meta-strip" hidden aria-label="Selected document verification details"></div>
  <p style="margin:0 0 0.75rem;font-size:0.86rem;color:#475569">Note: HTML preview frames disable embedded scripts for security while PDF frames render with your browser&rsquo;s built-in PDF viewer; use <strong>Open directly</strong> to test interactive controls such as low-vision reading toolbars.</p>
  <div class="split">
    <div>
      <div class="pane-head"><strong>Original Document</strong><a id="leftOpen" href="#" hidden target="_blank" rel="noopener">Open directly</a></div>
      <iframe id="leftFrame" title="Original document preview"></iframe>
    </div>
    <div>
      <div class="pane-head"><strong>Remediated Preview</strong><a id="rightOpen" href="#" hidden target="_blank" rel="noopener">Open directly</a></div>
      <iframe id="rightFrame" title="Remediated accessible document preview" sandbox="allow-same-origin allow-downloads"></iframe>
    </div>
  </div>
</main>
<script id="showcase-data" type="application/json">${escapeJsonForHtmlScript(summary)}</script>
<script>
function safeSrc(raw) {
  var s = String(raw || '').trim();
  if (!s || /[\\x00-\\x1f\\x7f]/.test(s)) return 'about:blank';
  var d = s;
  for (var i = 0; i < 2; i++) {
    try { var n = decodeURIComponent(d); if (n === d) break; d = n; } catch (_) { return 'about:blank'; }
  }
  if (/[\\x00-\\x1f\\x7f]/.test(d)) return 'about:blank';
  var compact = s.replace(/\\s+/g, '');
  var compactDec = d.replace(/\\s+/g, '');
  if (/^https:\\/\\//i.test(compact)) {
    return /(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)/.test(d) ? 'about:blank' : s;
  }
  if (
    /^[a-z][a-z0-9+.-]*:/i.test(compact) ||
    /^[a-z][a-z0-9+.-]*:/i.test(compactDec) ||
    compact.indexOf('//') === 0 ||
    compactDec.indexOf('//') === 0 ||
    /^[/\\\\]/.test(s) ||
    /^[/\\\\]/.test(d) ||
    /(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)/.test(s) ||
    /(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)/.test(d)
  ) return 'about:blank';
  var pPart = s, qPart = '', hPart = '';
  var hi = pPart.lastIndexOf('#');
  if (hi !== -1) {
    var bh = pPart.slice(0, hi), ah = pPart.slice(hi + 1);
    var isFrag = hi === 0 || (ah.indexOf('/') === -1 && ah.indexOf('?') === -1 && !/\\.[a-z0-9]{2,5}$/i.test(ah) && (/\\.[a-z0-9]{1,8}(?:\\?[^#]*)?$/i.test(bh) || bh.slice(-1) === '/'));
    if (isFrag) { hPart = pPart.slice(hi); pPart = bh; }
  }
  var qi = pPart.lastIndexOf('?');
  if (qi !== -1 && pPart.slice(qi + 1).indexOf('/') === -1) { qPart = pPart.slice(qi); pPart = pPart.slice(0, qi); }
  return pPart.split('/').map(function (seg) {
    return seg.replace(/%(?![0-9A-Fa-f]{2})|[^A-Za-z0-9\\-._~!$&'()*+,;=:@%]/g, function (ch) { return encodeURIComponent(ch); });
  }).join('/') + qPart + hPart;
}
function isPdfUrl(u) {
  return typeof u === 'string' && u !== 'about:blank' && /\\.pdf(?:[?#]|$)/i.test(u);
}
function applyFrameTarget(frameEl, openEl, target) {
  if (!frameEl) return;
  if (isPdfUrl(target)) {
    frameEl.removeAttribute('sandbox');
  } else {
    frameEl.setAttribute('sandbox', 'allow-same-origin allow-downloads');
  }
  frameEl.src = target;
  if (openEl) {
    openEl.hidden = (target === 'about:blank');
    openEl.href = target;
  }
}
function loadShowcaseSummary() {
  var inlineEl = document.getElementById('showcase-data');
  var fallback = null;
  if (inlineEl && inlineEl.textContent) {
    try { fallback = JSON.parse(inlineEl.textContent, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
  }
  if (window.location && window.location.protocol === 'file:' && fallback) {
    return Promise.resolve(fallback);
  }
  return fetch('showcase_summary.json').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).catch(function () {
    if (fallback) return fallback;
    throw new Error('Could not load showcase_summary.json');
  });
}
loadShowcaseSummary().then(function (d) {
  var docs = d.results || [];
  var sel = document.getElementById('docSel');
  var prevBtn = document.getElementById('prevDocBtn');
  var nextBtn = document.getElementById('nextDocBtn');
  var btnHtml = document.getElementById('modeHtml');
  var btnPdf = document.getElementById('modePdf');
  var btnSr = document.getElementById('modeSr');
  var badge = document.getElementById('scoreBadge');
  var metaStrip = document.getElementById('docMetaStrip');
  var mode = 'html';
  document.getElementById('status').textContent = d.totalDocs + ' documents loaded for side-by-side comparison.';
  docs.forEach(function (item) {
    var opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = item.title || item.id;
    sel.appendChild(opt);
  });
  function setMode(next) {
    mode = next;
    btnHtml.setAttribute('aria-pressed', mode === 'html' ? 'true' : 'false');
    btnPdf.setAttribute('aria-pressed', mode === 'pdf' ? 'true' : 'false');
    btnSr.setAttribute('aria-pressed', mode === 'sr' ? 'true' : 'false');
    show(sel.value);
  }
  function syncCompareUrl(id) {
    try {
      if (!window.URLSearchParams || !window.history || !window.history.replaceState || window.location.protocol === 'file:') return;
      var p = new URLSearchParams(window.location.search);
      if (id) p.set('doc', id); else p.delete('doc');
      if (mode && mode !== 'html') p.set('mode', mode); else p.delete('mode');
      var qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
    } catch (_) {}
  }
  function renderDocMeta(cur) {
    if (!metaStrip) return;
    while (metaStrip.firstChild) metaStrip.removeChild(metaStrip.firstChild);
    var pills = [];
    if (typeof cur.pages === 'number' && isFinite(cur.pages) && cur.pages > 0) pills.push([cur.pages + (cur.pages === 1 ? ' page' : ' pages'), false]);
    if (cur.pdfUaProfile) pills.push([String(cur.pdfUaProfile), false]);
    if (typeof cur.axeViolations === 'number' && isFinite(cur.axeViolations)) pills.push(['axe: ' + cur.axeViolations, cur.axeViolations > 0]);
    if (typeof cur.overflow320Px === 'number' && isFinite(cur.overflow320Px)) pills.push([cur.overflow320Px <= 0 ? '320px reflow: 0px' : ('320px reflow: +' + cur.overflow320Px + 'px'), cur.overflow320Px > 0]);
    if (typeof cur.stage1Fails === 'number' && cur.stage1Fails > 0) pills.push(['Stage 1 QA: ' + cur.stage1Fails + ' fail(s)', true]);
    if (typeof cur.stage2Fails === 'number' && cur.stage2Fails > 0) pills.push(['Stage 2 QA: ' + cur.stage2Fails + ' fail(s)', true]);
    if (cur.sourceFidelity && (cur.sourceFidelity.htmlMatched === false || cur.sourceFidelity.pdfMatched === false)) pills.push(['Source fidelity review needed', true]);
    if (cur.sourceCoverageNote) pills.push([String(cur.sourceCoverageNote), true]);
    pills.forEach(function (pair) {
      var sp = document.createElement('span');
      sp.className = 'meta-pill' + (pair[1] ? ' warn' : '');
      sp.textContent = pair[0];
      metaStrip.appendChild(sp);
    });
    var dlFormats = [
      [cur.relEpub, 'Download EPUB 3', 'EPUB 3'],
      [cur.relDocx, 'Download Word (.docx)', 'Word (.docx)'],
    ];
    dlFormats.forEach(function (entry) {
      var safeHref = safeSrc(entry[0]);
      if (!safeHref || safeHref === 'about:blank') return;
      var dl = document.createElement('a');
      dl.className = 'meta-dl';
      dl.href = safeHref;
      dl.setAttribute('download', '');
      dl.textContent = entry[1];
      dl.setAttribute('aria-label', entry[1] + ' for ' + String(cur.title || cur.id || 'selected document'));
      metaStrip.appendChild(dl);
    });
    var reqLink = document.createElement('a');
    reqLink.href = 'REQUEST_ACCESSIBLE_COPY.html?doc=' + encodeURIComponent(String(cur.title || cur.id || ''));
    reqLink.textContent = 'Request alternate format';
    reqLink.style.marginInlineStart = 'auto';
    reqLink.style.fontWeight = '600';
    metaStrip.appendChild(reqLink);
    metaStrip.hidden = false;
  }
  function show(id, skipUrl) {
    var curIdx = docs.findIndex(function (x) { return x.id === id; });
    if (curIdx < 0) curIdx = 0;
    var cur = docs[curIdx];
    if (!cur) return;
    sel.value = cur.id;
    if (prevBtn) prevBtn.disabled = (docs.length <= 1);
    if (nextBtn) nextBtn.disabled = (docs.length <= 1);
    btnSr.hidden = !cur.relBeforeAfter;
    if (mode === 'sr' && !cur.relBeforeAfter) {
      mode = 'html';
      btnHtml.setAttribute('aria-pressed', 'true');
      btnPdf.setAttribute('aria-pressed', 'false');
      btnSr.setAttribute('aria-pressed', 'false');
    }
    var leftTarget = safeSrc(cur.localOriginal || cur.sourceUrl);
    applyFrameTarget(document.getElementById('leftFrame'), document.getElementById('leftOpen'), leftTarget);
    var rightTarget = safeSrc(mode === 'sr' ? cur.relBeforeAfter : (mode === 'pdf' ? (cur.relPdf || cur.relHtml) : (cur.relHtml || cur.relPdf)));
    applyFrameTarget(document.getElementById('rightFrame'), document.getElementById('rightOpen'), rightTarget);
    if (cur.origFailedChecks != null || cur.newPassedChecks != null || cur.newFailedChecks != null) {
      var hasFailNum = typeof cur.newFailedChecks === 'number' && isFinite(cur.newFailedChecks) && cur.newFailedChecks >= 0;
      var hasPassNum = typeof cur.newPassedChecks === 'number' && isFinite(cur.newPassedChecks) && cur.newPassedChecks >= 0;
      badge.className = 'badge ' + (!hasFailNum ? 'unverified' : (cur.newFailedChecks > 0 ? 'fail' : 'pass'));
      badge.hidden = false;
      badge.textContent = (cur.origFailedChecks != null ? (cur.origFailedChecks + ' baseline fails -> ') : '')
        + (hasFailNum ? cur.newFailedChecks + ' failed' : 'unverified failed count')
        + (hasPassNum ? ' / ' + cur.newPassedChecks + ' passed' : '')
        + (cur.humanReviewed === true ? ' · Human review recorded' : ' · Human review pending')
        + (cur.humanReviewed === true && cur.needsReview ? ' · Further review needed' : '');
    } else {
      badge.hidden = true;
    }
    renderDocMeta(cur);
    if (!skipUrl) syncCompareUrl(cur.id);
  }
  btnHtml.addEventListener('click', function () { setMode('html'); });
  btnPdf.addEventListener('click', function () { setMode('pdf'); });
  btnSr.addEventListener('click', function () { setMode('sr'); });
  sel.addEventListener('change', function () { show(sel.value); });
  if (prevBtn) prevBtn.addEventListener('click', function () {
    if (!docs.length) return;
    var i = docs.findIndex(function (x) { return x.id === sel.value; });
    var nextIdx = (i <= 0 ? docs.length - 1 : i - 1);
    show(docs[nextIdx].id);
  });
  if (nextBtn) nextBtn.addEventListener('click', function () {
    if (!docs.length) return;
    var i = docs.findIndex(function (x) { return x.id === sel.value; });
    var nextIdx = (i < 0 || i >= docs.length - 1 ? 0 : i + 1);
    show(docs[nextIdx].id);
  });
  var initParams = new URLSearchParams(location.search);
  var initMode = initParams.get('mode');
  if (initMode === 'pdf' || initMode === 'sr') {
    mode = initMode;
    btnHtml.setAttribute('aria-pressed', 'false');
    btnPdf.setAttribute('aria-pressed', mode === 'pdf' ? 'true' : 'false');
    btnSr.setAttribute('aria-pressed', mode === 'sr' ? 'true' : 'false');
  }
  show(initParams.get('doc'), true);
}).catch(function () {
  var st = document.getElementById('status');
  if (st) st.textContent = 'Unable to load document catalog.';
});
</script>
</body>
</html>`;
  const comparePath = path.join(outputDir, 'BEFORE_AFTER_DEMO.html');
  writeFileAtomic(comparePath, compareHtml);

  const homeHref = writeIndexHtml ? 'index.html' : backHref;
  const notFoundHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Page Not Found (404) — ${escHtml(orgName)}</title>
<style>
  :root{--brand:${accentColor};--ink:#0f172a;--muted:#475569;--border:#cbd5e1;--bg:#f8fafc;--focus:#0b57d0;--focus-dark:#ffd166;}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--ink);line-height:1.6}
  a:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  header a:focus-visible,.skip-link:focus{outline:3px solid var(--focus-dark);outline-offset:2px}
  nav.skip-nav{position:relative}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--brand);color:#fff;padding:0.6rem 1rem;font-weight:700;z-index:10;text-decoration:none}
  .skip-link:focus{left:0.5rem;top:0.5rem}
  header{background:var(--brand);color:#fff;padding:1.75rem 1.25rem}
  header .wrap,main,footer .wrap{max-width:760px;margin:0 auto}
  header h1{margin:0.2rem 0 0.35rem;font-size:1.75rem;line-height:1.2}
  .kicker{margin:0;font-size:0.82rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#ffffff}
  main{padding:1.5rem 1.25rem 2.5rem}
  .card{background:#fff;border:1px solid var(--border);border-radius:12px;padding:1.25rem 1.35rem}
  .btn-row{display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1rem}
  .btn{display:inline-flex;align-items:center;min-height:40px;padding:0.5rem 1rem;border-radius:8px;font-weight:700;text-decoration:none;border:1px solid var(--brand);background:var(--brand);color:#fff}
  .btn.secondary{background:#fff;color:var(--brand)}
  footer{border-top:1px solid var(--border);padding:1rem 1.25rem;color:var(--muted);font-size:0.86rem}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.btn,.card{border:2px solid CanvasText}a:focus-visible{outline:3px solid Highlight}}
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<header>
  <div class="wrap">
    <p class="kicker">${escHtml(orgName)} &middot; AlloFlow Accessibility Pilot</p>
    <h1>Page Not Found (404)</h1>
  </div>
</header>
<main id="main-content">
  <section class="card" aria-labelledby="not-found-h">
    <h2 id="not-found-h" style="margin-top:0">This link is unavailable or has been retired</h2>
    <p>The requested resource could not be found in the <strong>${escHtml(orgName)}</strong> accessibility showcase. It may have been renamed, moved, or removed from this package.</p>
    <div class="btn-row">
      <a class="btn" href="${escHtml(homeHref)}">Return to ${escHtml(orgName)} Accessibility Pilot</a>
      <a class="btn secondary" href="REQUEST_ACCESSIBLE_COPY.html">Request an Accessible Copy</a>
    </div>${contactEmail ? `\n    <p style="margin-top:1rem;font-size:0.9rem;color:#334155">Need assistance? Contact <a href="mailto:${escHtml(contactEmail)}">${escHtml(contactEmail)}</a>.</p>` : ''}
  </section>
</main>
<footer>
  <div class="wrap">
    <p>Automated checks never certify legal WCAG, Section 508, PDF/UA, or ADA Title II conformance. Human assistive-technology review is required before publication.</p>
  </div>
</footer>
</body>
</html>`;
  const notFoundPath = path.join(outputDir, '404.html');
  writeFileAtomic(notFoundPath, notFoundHtml);

  let headersPath = null;
  let robotsPath = null;
  if (writeDeployHeaders) {
    const headerLines = [
      '/*',
      ...(allowIndexing ? [] : ['  X-Robots-Tag: noindex, nofollow']),
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: no-referrer',
      '  X-Frame-Options: SAMEORIGIN',
      '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
      '',
    ];
    headersPath = path.join(outputDir, '_headers');
    writeFileAtomic(headersPath, headerLines.join('\n'));
    if (!allowIndexing) {
      robotsPath = path.join(outputDir, 'robots.txt');
      writeFileAtomic(robotsPath, 'User-agent: *\nDisallow: /\n');
    }
  }

  return { indexPath, startHerePath, comparePath, requestPath, notFoundPath, summaryPath, headersPath, robotsPath, totalDocs: results.length, totalOrigFailed, totalPassed, totalFailed, formatCounts };
}

/**
 * Reusable Multi-Kit Portfolio Rollup Portal Builder.
 * Deterministically aggregates one or more showcase kits' `showcase_summary.json` files
 * into an accessible cross-kit rollup portal with exact dynamic artifact sizes, format
 * coverage, honest human-review & scope-disclosure counts, and optional self-contained
 * `SHA256SUMS.txt` hashing ONLY regular files inside `outputDir` (never `../` escapes).
 */
function buildPortfolioRollupPortal(opts = {}) {
  const outputDir = opts.outputDir;
  if (!outputDir) throw new Error('buildPortfolioRollupPortal requires outputDir.');
  const portfolioName = String(opts.portfolioName || 'Accessibility Pilot Portfolio');
  const tagline = String(
    opts.tagline ||
      'Deterministic cross-kit accessibility rollup. Automated checks never certify legal WCAG, PDF/UA, Section 508, or ADA Title II conformance; human assistive-technology review is required before publication.'
  );
  const accentColor = sanitizeAccentColor(opts.accentColor);
  const allowIndexing = opts.allowIndexing === true;
  const writeDeployHeaders = opts.writeDeployHeaders !== false;
  const writeStartHereHtml = opts.writeStartHereHtml !== false;
  const writeSha256Sums = opts.writeSha256Sums === true;
  const robotsMeta = allowIndexing ? '' : '\n<meta name="robots" content="noindex, nofollow">';
  const referrerMeta = '\n<meta name="referrer" content="no-referrer">';
  const contactEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(String(opts.contactEmail || '').trim())
    ? String(opts.contactEmail).trim()
    : '';
  const rawKits = Array.isArray(opts.kits) ? opts.kits : [];
  fs.mkdirSync(outputDir, { recursive: true });

  const kits = [];
  const allDocs = [];
  const totals = {
    kitCount: 0,
    totalDocs: 0,
    totalPages: 0,
    totalOrigFailed: 0,
    totalFailed: 0,
    totalPassed: 0,
    zeroFailureCount: 0,
    humanReviewedCount: 0,
    needsReviewCount: 0,
    abridgedCount: 0,
    spotlightFiles: 0,
    formatCounts: { html: 0, pdf: 0, largePrint: 0, brf: 0, epub: 0, docx: 0, markdown: 0, audio: 0, beforeAfter: 0, report: 0 },
  };
  const seenSchemas = new Set();

  for (let i = 0; i < rawKits.length; i += 1) {
    const spec = typeof rawKits[i] === 'string' ? { dir: rawKits[i] } : (rawKits[i] && typeof rawKits[i] === 'object' ? rawKits[i] : {});
    const kitDir = spec.dir ? path.resolve(String(spec.dir)) : null;
    const summaryFile = spec.summaryPath
      ? path.resolve(String(spec.summaryPath))
      : (kitDir ? path.join(kitDir, 'showcase_summary.json') : null);
    let parsed = null;
    if (summaryFile && fs.existsSync(summaryFile)) {
      const ls = fs.lstatSync(summaryFile);
      if (ls.isSymbolicLink() || !ls.isFile()) {
        throw new Error('Refusing to read symlink or non-file showcase_summary.json: ' + summaryFile);
      }
      if (ls.size > 32 * 1024 * 1024) {
        throw new Error('showcase_summary.json exceeds 32 MiB cap: ' + summaryFile);
      }
      parsed = safeJsonParse(fs.readFileSync(summaryFile, 'utf8'));
    } else if (spec.summary && typeof spec.summary === 'object') {
      parsed = spec.summary;
    }
    if (!parsed || typeof parsed !== 'object') continue;
    if (typeof parsed.schema === 'string' && parsed.schema.trim()) seenSchemas.add(parsed.schema.trim());
    const kitId = String(spec.id || (kitDir ? path.basename(kitDir) : `kit-${i + 1}`));
    const kitName = String(spec.name || parsed.orgName || kitId);
    const rawRelHref = spec.relHref !== undefined ? String(spec.relHref) : '';
    const safeKitHref = rawRelHref ? encodePortalRelHref(rawRelHref) : '';
    const kitResults = (Array.isArray(parsed.results) ? parsed.results : []).map(sanitizeResultEntry);
    const kitFormats = { html: 0, pdf: 0, largePrint: 0, brf: 0, epub: 0, docx: 0, markdown: 0, audio: 0, beforeAfter: 0, report: 0 };
    let kitPages = 0;
    let kitOrigFailed = 0;
    let kitFailed = 0;
    let kitPassed = 0;
    let kitZeroFail = 0;
    let kitHumanReviewed = 0;
    let kitNeedsReview = 0;
    let kitAbridged = 0;
    let kitSpotlight = 0;

    for (const r of kitResults) {
      const p = finiteNonNeg(r.pages);
      const of = finiteNonNeg(r.origFailedChecks);
      const nf = finiteNonNeg(r.newFailedChecks);
      const np = finiteNonNeg(r.newPassedChecks);
      kitPages += p;
      kitOrigFailed += of;
      kitFailed += nf;
      kitPassed += np;
      if (parseOptionalNonNeg(r.newFailedChecks) === 0) kitZeroFail += 1;
      if (r.humanReviewed) kitHumanReviewed += 1;
      if (r.needsReview) kitNeedsReview += 1;
      if (r.abridged === true || r.sourceCoverageNote) kitAbridged += 1;
      const fmts = [
        ['html', r.relHtml], ['pdf', r.relPdf], ['largePrint', r.relLargePrint],
        ['brf', r.relBrf], ['epub', r.relEpub], ['docx', r.relDocx],
        ['markdown', r.relMarkdown], ['audio', r.relAudio],
        ['beforeAfter', r.relBeforeAfter], ['report', r.relReport],
      ];
      for (const [k, val] of fmts) {
        if (val) {
          kitFormats[k] += 1;
          totals.formatCounts[k] += 1;
        }
      }
      kitSpotlight += [r.relDocx, r.relEpub, r.relMarkdown, r.relBrf, r.relAudio].filter(Boolean).length;
      allDocs.push({
        kitId,
        kitName,
        id: String(r.id || ''),
        title: String(r.title || r.id || ''),
        category: String(r.category || ''),
        pages: parseOptionalNonNeg(r.pages),
        origFailedChecks: parseOptionalNonNeg(r.origFailedChecks),
        newFailedChecks: parseOptionalNonNeg(r.newFailedChecks),
        newPassedChecks: parseOptionalNonNeg(r.newPassedChecks),
        pdfUaProfile: r.relPdf ? resolvePdfUaLabel(r) : '',
        humanReviewed: Boolean(r.humanReviewed),
        needsReview: Boolean(r.needsReview),
        abridged: Boolean(r.abridged === true || r.sourceCoverageNote),
        formatCount: countDocFormats(r),
      });
    }

    totals.kitCount += 1;
    totals.totalDocs += kitResults.length;
    totals.totalPages += kitPages;
    totals.totalOrigFailed += kitOrigFailed;
    totals.totalFailed += kitFailed;
    totals.totalPassed += kitPassed;
    totals.zeroFailureCount += kitZeroFail;
    totals.humanReviewedCount += kitHumanReviewed;
    totals.needsReviewCount += kitNeedsReview;
    totals.abridgedCount += kitAbridged;
    totals.spotlightFiles += kitSpotlight;

    kits.push({
      id: kitId,
      name: kitName,
      relHref: safeKitHref,
      docCount: kitResults.length,
      totalPages: kitPages,
      totalOrigFailed: kitOrigFailed,
      totalFailed: kitFailed,
      totalPassed: kitPassed,
      zeroFailureCount: kitZeroFail,
      humanReviewedCount: kitHumanReviewed,
      needsReviewCount: kitNeedsReview,
      abridgedCount: kitAbridged,
      spotlightFiles: kitSpotlight,
      formatCounts: kitFormats,
    });
  }

  // Build formula-safe RFC 4180 CSV first so exact byte/KiB size is known before rendering HTML.
  const csvHeader = ['Kit', 'Document ID', 'Title', 'Category', 'Pages', 'PDF/UA Profile', 'Before Failed', 'After Failed', 'After Passed', 'Human Reviewed', 'Needs Review', 'Summary Scope', 'Format Count'];
  const csvLines = [csvHeader.map(csvCellNode).join(',')];
  for (const d of allDocs) {
    csvLines.push([
      d.kitName, d.id, d.title, d.category,
      d.pages !== null ? d.pages : '',
      d.pdfUaProfile,
      d.origFailedChecks !== null ? d.origFailedChecks : '',
      d.newFailedChecks !== null ? d.newFailedChecks : '',
      d.newPassedChecks !== null ? d.newPassedChecks : '',
      d.humanReviewed ? 'yes' : 'no',
      d.needsReview ? 'yes' : 'no',
      d.abridged ? 'yes' : 'no',
      d.formatCount,
    ].map(csvCellNode).join(','));
  }
  const csvText = csvLines.join('\r\n') + '\r\n';
  const csvPath = path.join(outputDir, 'portfolio_audit_ledger.csv');
  writeFileAtomic(csvPath, csvText);
  const csvBytes = Buffer.byteLength(csvText, 'utf8');

  const manifest = {
    schema: 'alloflow.portfolio_rollup.v1',
    generatedAt: new Date().toISOString(),
    portfolioName,
    complianceClaim: false,
    advisoryOnly: true,
    humanReviewRequired: true,
    distinctSchemasObserved: Array.from(seenSchemas).sort(),
    totals,
    artifacts: {
      auditLedgerCsv: { file: 'portfolio_audit_ledger.csv', bytes: csvBytes, kib: Number((csvBytes / 1024).toFixed(1)) },
    },
    kits,
    documents: allDocs,
  };
  const manifestText = JSON.stringify(manifest, null, 2) + '\n';
  const manifestPath = path.join(outputDir, 'portfolio_manifest.json');
  writeFileAtomic(manifestPath, manifestText);
  const manifestBytes = Buffer.byteLength(manifestText, 'utf8');

  const fmtSummaryPills = [
    ['HTML', totals.formatCounts.html],
    ['Tagged PDF', totals.formatCounts.pdf],
    ['Large Print', totals.formatCounts.largePrint],
    ['EPUB 3', totals.formatCounts.epub],
    ['Braille (.brf)', totals.formatCounts.brf],
    ['Word (.docx)', totals.formatCounts.docx],
    ['Markdown', totals.formatCounts.markdown],
    ['Audio (MP3)', totals.formatCounts.audio],
  ].filter(([, c]) => c > 0);

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${escHtml(portfolioName)} — AlloFlow Portfolio Rollup</title>
<style>
  :root{--brand:${accentColor};--ink:#0f172a;--muted:#475569;--border:#cbd5e1;--bg:#f8fafc;--focus:#0b57d0;--focus-dark:#ffd166;}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--ink);line-height:1.55}
  nav.skip-nav{position:relative}
  .skip-link{position:absolute;left:-9999px;top:0;background:var(--brand);color:#fff;padding:0.6rem 1rem;font-weight:700;z-index:10;text-decoration:none}
  .skip-link:focus{left:0.5rem;top:0.5rem;outline:3px solid var(--focus-dark);outline-offset:2px}
  a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,.table-wrap:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  header{background:var(--brand);color:#fff;padding:1.75rem 1.25rem}
  .wrap,main,footer .wrap{max-width:1120px;margin:0 auto}
  main{padding:1.5rem 1.25rem 3rem}
  .kpis,.kit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:1rem;margin-bottom:1.25rem}
  .kpi,.kit-card{background:#fff;border:1px solid var(--border);border-radius:10px;padding:1rem}
  .kpi strong{display:block;font-size:1.45rem;color:var(--brand)}
  .kpi span,.kit-meta{font-size:0.85rem;color:var(--muted)}
  .kit-card h3{margin:0 0 0.35rem;font-size:1.05rem;color:var(--brand)}
  .fmt-bar{display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;margin:0 0 1.25rem;padding:0.65rem 0.9rem;background:#fff;border:1px solid var(--border);border-radius:10px;font-size:0.84rem}
  .fmt-chip{display:inline-block;padding:0.15rem 0.55rem;border-radius:999px;background:#f1f5f9;color:#1e293b;font-weight:600;border:1px solid #cbd5e1}
  .filter-bar{display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;margin:0 0 0.9rem}
  .filter-bar input,.filter-bar select{padding:0.45rem 0.7rem;border:1px solid #64748b;border-radius:8px;font-size:0.9rem;background:#fff;color:var(--ink);max-width:100%}
  .filter-bar input{flex:1 1 200px;min-width:0}
  .table-wrap{width:100%;overflow-x:auto}
  table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--border)}
  caption{caption-side:top;text-align:left;font-weight:700;padding:0.5rem 0}
  th,td{padding:0.7rem;border-bottom:1px solid var(--border);text-align:left;font-size:0.9rem;vertical-align:top}
  th{background:#f1f5f9}
  tbody th[scope="row"]{background:#fff;font-weight:600}
  tbody tr[hidden]{display:none}
  .pill{display:inline-block;padding:0.15rem 0.5rem;border-radius:999px;font-size:0.76rem;font-weight:700}
  .pass{background:#dcfce7;color:#166534}.fail{background:#fee2e2;color:#991b1b}.warn{background:#fef3c7;color:#78350f;border:1px solid #d97706}
  footer{border-top:1px solid var(--border);padding:1.25rem;font-size:0.84rem;color:var(--muted)}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.kpi,.kit-card,.fmt-chip,.pill{border:1px solid CanvasText}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,.table-wrap:focus-visible{outline:3px solid Highlight}}
  @media print{.skip-nav,.filter-bar{display:none!important}body{background:#fff}header{background:#fff;color:#000;border-bottom:2px solid #000}tr{break-inside:avoid}}
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<header><div class="wrap">
  <h1>${escHtml(portfolioName)}</h1>
  <p style="margin:0;color:#ffffff">${escHtml(tagline)}</p>
</div></header>
<main id="main-content">
  <section class="kpis" aria-label="Portfolio totals">
    <div class="kpi"><strong>${totals.kitCount} ${totals.kitCount === 1 ? 'Kit' : 'Kits'} &middot; ${totals.totalDocs.toLocaleString()} Docs</strong><span>${totals.totalPages.toLocaleString()} source pages &middot; ${totals.spotlightFiles.toLocaleString()} alt-format spotlight files</span></div>
    <div class="kpi"><strong>${totals.totalFailed.toLocaleString()} Failed</strong><span>${totals.totalPassed.toLocaleString()} passed checks (${totals.zeroFailureCount}/${totals.totalDocs} zero-fail automated)</span></div>
    <div class="kpi"><strong>${totals.humanReviewedCount} of ${totals.totalDocs}</strong><span>Human reviews recorded &middot; ${totals.needsReviewCount} drafts pending review${totals.abridgedCount ? ` &middot; ${totals.abridgedCount} summary-scope disclosed` : ''}</span></div>
    <div class="kpi"><strong>${(manifestBytes / 1024).toFixed(1)} KiB / ${(csvBytes / 1024).toFixed(1)} KiB</strong><span><a href="portfolio_manifest.json">Manifest JSON</a> &middot; <a href="portfolio_audit_ledger.csv" download>Audit CSV</a> (${seenSchemas.size} schema${seenSchemas.size === 1 ? '' : 's'})</span></div>
  </section>
  ${fmtSummaryPills.length ? `<div class="fmt-bar" aria-label="Portfolio format coverage"><strong>Portfolio format coverage:</strong>${fmtSummaryPills.map(([lbl, cnt]) => `<span class="fmt-chip">${escHtml(lbl)}: ${cnt.toLocaleString()}</span>`).join('')}</div>` : ''}
  <section aria-labelledby="kits-h">
    <h2 id="kits-h">Included Showcase Kits (${kits.length})</h2>
    <div class="kit-grid">
      ${kits.map((k) => `<article class="kit-card">
        <h3>${k.relHref ? `<a href="${escHtml(k.relHref)}">${escHtml(k.name)}</a>` : escHtml(k.name)}</h3>
        <p class="kit-meta">${k.docCount.toLocaleString()} docs &middot; ${k.totalPages.toLocaleString()} pages &middot; ${k.totalFailed.toLocaleString()} failed / ${k.totalPassed.toLocaleString()} passed &middot; ${k.humanReviewedCount}/${k.docCount} human reviewed${k.abridgedCount ? ` &middot; ${k.abridgedCount} summary-scope` : ''}</p>
      </article>`).join('\n      ')}
    </div>
  </section>
  <section aria-labelledby="all-docs-h">
    <h2 id="all-docs-h">Cross-Kit Document Index (${allDocs.length.toLocaleString()})</h2>
    <div class="filter-bar">
      <label for="pfSearch"><strong>Search:</strong></label>
      <input id="pfSearch" type="search" placeholder="Filter by title, kit, or category...">
      ${kits.length > 1 ? `<label for="pfKit"><strong>Kit:</strong></label><select id="pfKit"><option value="">All kits</option>${kits.map((k) => `<option value="${escHtml(k.id)}">${escHtml(k.name)} (${k.docCount})</option>`).join('')}</select>` : ''}
      <span id="pfCount" role="status" aria-live="polite" style="font-size:0.86rem;color:#475569">Showing ${allDocs.length} of ${allDocs.length}</span>
    </div>
    <div class="table-wrap" data-scroll-label="Cross-kit document verification index">
      <table>
        <caption>All portfolio documents across ${kits.length} showcase kit(s)</caption>
        <thead><tr><th scope="col">Document</th><th scope="col">Kit</th><th scope="col">Automated PDF/UA</th><th scope="col">Review Status</th><th scope="col">Formats</th></tr></thead>
        <tbody id="pfRows">
          ${allDocs.map((d) => {
            const hasAfter = d.newFailedChecks !== null;
            const cls = !hasAfter ? 'warn' : (d.newFailedChecks > 0 ? 'fail' : 'pass');
            const afterLbl = !hasAfter ? 'Unverified' : `${d.newFailedChecks} failed / ${d.newPassedChecks != null ? d.newPassedChecks.toLocaleString() : '0'} passed`;
            return `<tr data-q="${escHtml(`${d.title} ${d.kitName} ${d.category}`.toLowerCase())}" data-kit="${escHtml(d.kitId)}">
            <th scope="row">${escHtml(d.title)}${d.category ? `<br><span style="font-weight:400;font-size:0.8rem;color:#475569">${escHtml(d.category)}</span>` : ''}</th>
            <td>${escHtml(d.kitName)}</td>
            <td><span class="pill ${cls}">${escHtml(afterLbl)}</span></td>
            <td>${d.humanReviewed ? 'Human review recorded' : 'Human review pending'}${d.abridged ? ' &middot; Summary scope' : ''}</td>
            <td>${d.formatCount} ${d.formatCount === 1 ? 'format' : 'formats'}${d.pdfUaProfile ? ` (${escHtml(d.pdfUaProfile)})` : ''}</td>
          </tr>`;
          }).join('\n          ')}
        </tbody>
      </table>
    </div>
  </section>
</main>
<footer><div class="wrap">
  <p>Advisory rollup generated locally by AlloFlow. Automated checks never certify legal WCAG, Section 508, PDF/UA, or ADA Title II conformance.${contactEmail ? ` Contact: <a href="mailto:${escHtml(contactEmail)}">${escHtml(contactEmail)}</a>.` : ''}</p>
</div></footer>
<script>
(function () {
  var qEl = document.getElementById('pfSearch');
  var kEl = document.getElementById('pfKit');
  var stEl = document.getElementById('pfCount');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#pfRows tr[data-q]'));
  function apply() {
    var q = (qEl ? qEl.value : '').trim().toLowerCase();
    var k = kEl ? kEl.value : '';
    var shown = 0;
    rows.forEach(function (tr) {
      var vis = (!q || (tr.getAttribute('data-q') || '').indexOf(q) !== -1) && (!k || tr.getAttribute('data-kit') === k);
      tr.hidden = !vis;
      if (vis) shown += 1;
    });
    if (stEl) stEl.textContent = 'Showing ' + shown + ' of ' + rows.length;
    if (typeof window.__alloSyncScrollRegions === 'function') window.__alloSyncScrollRegions();
  }
  if (qEl) qEl.addEventListener('input', apply);
  if (kEl) kEl.addEventListener('change', apply);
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
</html>`;

  const indexPath = path.join(outputDir, 'index.html');
  writeFileAtomic(indexPath, indexHtml);
  let startHerePath = null;
  if (writeStartHereHtml) {
    startHerePath = path.join(outputDir, '00_START_HERE.html');
    writeFileAtomic(startHerePath, indexHtml);
  }

  const notFoundHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Page Not Found (404) — ${escHtml(portfolioName)}</title>
<style>
  :root{--brand:${accentColor};--ink:#0f172a;--muted:#475569;--border:#cbd5e1;--bg:#f8fafc;--focus:#0b57d0;--focus-dark:#ffd166;}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--ink);line-height:1.6}
  nav.skip-nav{position:relative}.skip-link{position:absolute;left:-9999px;top:0;background:var(--brand);color:#fff;padding:0.6rem 1rem;font-weight:700;text-decoration:none}
  .skip-link:focus{left:0.5rem;top:0.5rem;outline:3px solid var(--focus-dark);outline-offset:2px}
  a:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  header{background:var(--brand);color:#fff;padding:1.75rem 1.25rem}
  header .wrap,main{max-width:760px;margin:0 auto}
  .kicker{margin:0;font-size:0.82rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#ffffff}
  main{padding:1.5rem 1.25rem 2.5rem}
  .card{background:#fff;border:1px solid var(--border);border-radius:12px;padding:1.25rem}
  .btn{display:inline-flex;align-items:center;min-height:40px;padding:0.5rem 1rem;border-radius:8px;font-weight:700;text-decoration:none;background:var(--brand);color:#fff}
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<header><div class="wrap"><p class="kicker">${escHtml(portfolioName)}</p><h1>Page Not Found (404)</h1></div></header>
<main id="main-content"><section class="card" aria-labelledby="nf-h"><h2 id="nf-h" style="margin-top:0">This link is unavailable</h2><p>Return to the portfolio hub to browse all included showcase kits.</p><p><a class="btn" href="index.html">Return to ${escHtml(portfolioName)}</a></p></section></main>
</body>
</html>`;
  const notFoundPath = path.join(outputDir, '404.html');
  writeFileAtomic(notFoundPath, notFoundHtml);

  let headersPath = null;
  let robotsPath = null;
  if (writeDeployHeaders) {
    headersPath = path.join(outputDir, '_headers');
    writeFileAtomic(headersPath, [
      '/*',
      ...(allowIndexing ? [] : ['  X-Robots-Tag: noindex, nofollow']),
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: no-referrer',
      '  X-Frame-Options: SAMEORIGIN',
      '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
      '',
    ].join('\n'));
    if (!allowIndexing) {
      robotsPath = path.join(outputDir, 'robots.txt');
      writeFileAtomic(robotsPath, 'User-agent: *\nDisallow: /\n');
    }
  }

  let sha256SumsPath = null;
  let hashedFilesCount = 0;
  if (writeSha256Sums) {
    const outReal = fs.realpathSync(outputDir);
    const relFiles = [];
    const walk = (dir) => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ent.name === 'SHA256SUMS.txt' || ent.name.startsWith('.')) continue;
        const abs = path.join(dir, ent.name);
        const ls = fs.lstatSync(abs);
        if (ls.isSymbolicLink()) continue;
        if (ls.isDirectory()) walk(abs);
        else if (ls.isFile()) {
          const rel = path.relative(outReal, fs.realpathSync(abs)).replace(/\\/g, '/');
          if (!rel.startsWith('..') && !path.isAbsolute(rel)) relFiles.push([rel, abs]);
        }
      }
    };
    walk(outReal);
    relFiles.sort((a, b) => a[0].localeCompare(b[0], 'en'));
    const sumLines = relFiles.map(([rel, abs]) => `${sha256FileNoFollow(abs)}  ${rel}`);
    sha256SumsPath = path.join(outputDir, 'SHA256SUMS.txt');
    writeFileAtomic(sha256SumsPath, sumLines.join('\n') + '\n');
    hashedFilesCount = sumLines.length;
  }

  return {
    indexPath,
    startHerePath,
    notFoundPath,
    manifestPath,
    csvPath,
    headersPath,
    robotsPath,
    sha256SumsPath,
    hashedFilesCount,
    totals,
    kits,
  };
}

module.exports = {
  sanitizePortalHref,
  encodePortalRelHref,
  resolvePdfUaLabel,
  makeDocAnchorId,
  computeImpactScore,
  computeFeatureScore,
  buildOrganizationShowcasePortal,
  buildPortfolioRollupPortal,
};
