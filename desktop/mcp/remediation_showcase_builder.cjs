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
    results,
  };
  const summaryPath = path.join(outputDir, 'showcase_summary.json');
  writeFileAtomic(summaryPath, JSON.stringify(summary, null, 2));

  let indexPath = null;
  if (writeIndexHtml) {
    const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self'; base-uri 'none'; form-action 'none'">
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
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin-bottom:1.25rem}
  .kpi{background:#fff;border:1px solid var(--border);border-radius:10px;padding:1rem}
  .kpi strong{display:block;font-size:1.5rem;color:var(--brand)}
  .kpi span{font-size:0.86rem;color:var(--muted)}
  .filter-bar{margin-bottom:1rem;display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center}
  .filter-bar input,.filter-bar select{padding:0.45rem 0.7rem;border:1px solid #64748b;border-radius:8px;font-size:0.9rem;background:#fff;color:var(--ink)}
  .filter-bar input{min-width:240px}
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
  .links a{display:inline-flex;align-items:center;min-height:26px;margin:0.15rem 0.35rem 0.15rem 0;padding:0.25rem 0.55rem;border-radius:6px;background:#eef2ff;color:#1e3a8a;text-decoration:none;font-weight:600;font-size:0.82rem}
  .audio-btn{display:inline-flex;align-items:center;min-height:26px;margin:0.15rem 0.35rem 0.15rem 0;padding:0.25rem 0.55rem;border-radius:6px;border:1px solid #1e3a8a;background:#fff;color:#1e3a8a;font-weight:600;font-size:0.82rem;cursor:pointer}
  .lazy-audio-slot audio{display:block;margin-top:0.35rem;max-width:260px;height:36px}
  .audio-err{display:block;margin-top:0.25rem;font-size:0.8rem;color:#991b1b;font-weight:600}
  tbody tr[hidden]{display:none}
  .sort-th-btn{font:inherit;color:inherit;background:transparent;border:1px solid transparent;padding:0.15rem 0.25rem;margin:-0.15rem -0.25rem;border-radius:4px;cursor:pointer;display:inline-flex;align-items:center;gap:0.3rem;text-align:start;min-height:26px}
  .sort-th-btn:hover{text-decoration:underline}
  .sort-ind{font-size:0.85em;color:#334155}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.pill,.links a,#exportCsvBtn,#resetFilter{border:1px solid CanvasText}th[aria-sort="ascending"] .sort-th-btn,th[aria-sort="descending"] .sort-th-btn{border-color:Highlight}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,.table-wrap:focus-visible{outline:3px solid Highlight}}
  @media print{.filter-bar,.skip-link,header nav{display:none!important}body{background:#fff}header{background:#fff;color:#000;border-bottom:2px solid #000}header p{color:#000!important}tr{break-inside:avoid}}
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
  <section class="kpis" aria-label="Pilot metrics">
    <div class="kpi"><strong>${results.length}</strong><span>${unverifiedAfterCount === results.length && results.length > 0 ? 'Documents cataloged (validation pending)' : (unverifiedAfterCount > 0 ? `Documents (${unverifiedAfterCount} unverified)` : (totalFailed > 0 ? 'Public documents audited (review flagged items)' : 'Documents with no reported PDF failures'))}</span></div>
    <div class="kpi"><strong>${unverifiedAfterCount === results.length && results.length > 0 ? 'N/A' : (unverifiedAfterCount > 0 ? `${totalFailed} Known Failed` : `${totalFailed} Failed`)}</strong><span>${unverifiedAfterCount === results.length && results.length > 0 ? 'Validator results unavailable' : (unverifiedAfterCount > 0 ? `veraPDF PDF/UA-2 (${validatorResultsCount}/${results.length} checked, ${totalPassed.toLocaleString()} passed)` : `veraPDF PDF/UA-2 checks (${totalPassed.toLocaleString()} passed)`)}</span></div>
    ${hasAnyOrigChecks && totalOrigFailed > 0 ? `<div class="kpi"><strong>${totalOrigFailed.toLocaleString()} &rarr; ${unverifiedAfterCount === results.length ? 'N/A' : totalFailed}</strong><span>Recorded PDF/UA failures before and after${unverifiedAfterCount > 0 ? ' (partial results)' : ''}</span></div>` : ''}
    <div class="kpi"><strong>${summary.humanReviewedCount} of ${results.length}</strong><span>Human reviews recorded · ${summary.needsReviewCount} drafts need review</span></div>
  </section>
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
      <option value="before_desc">Baseline fails (high &rarr; low)</option>
      <option value="after_desc">Remaining fails (high &rarr; low)</option>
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
    <thead><tr><th scope="col" aria-sort="none" data-sort-col="title"><button type="button" class="sort-th-btn" data-sort-target="title">Document <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th><th scope="col" aria-sort="none" data-sort-col="before_desc"><button type="button" class="sort-th-btn" data-sort-target="before_desc">Before <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th><th scope="col" aria-sort="none" data-sort-col="after_desc"><button type="button" class="sort-th-btn" data-sort-target="after_desc">After <span class="sort-ind" aria-hidden="true">&#8597;</span></button></th><th scope="col">Formats</th></tr></thead>
    <tbody id="docRows">
      ${indexResults
        .map(
          (r, rowIdx) => {
            const docLabel = escHtml(r.title || r.id);
            const srSuffix = `<span class="sr-only"> — ${docLabel}</span>`;
            const origFailNum = parseOptionalNonNeg(r.origFailedChecks);
            const hasOrigFail = origFailNum !== null;
            const afterFailNum = parseOptionalNonNeg(r.newFailedChecks);
            const hasAfterFail = afterFailNum !== null;
            const afterPassNum = parseOptionalNonNeg(r.newPassedChecks);
            const hasAfterPass = afterPassNum !== null;
            const pagesNum = parseOptionalNonNeg(r.pages);
            const impactScore = computeImpactScore(r);
            const featureScore = computeFeatureScore(r);
            const needsReviewFlag = r.needsReview ? '1' : '0';
            const afterCls = !hasAfterFail ? 'unverified' : (afterFailNum > 0 ? 'fail' : 'pass');
            const afterText = !hasAfterFail
              ? (hasAfterPass ? `Unverified fails / ${afterPassNum.toLocaleString()} passed` : 'Validator result unavailable')
              : (hasAfterPass ? `${afterFailNum} failed / ${afterPassNum.toLocaleString()} passed` : `${afterFailNum} failed (passed count unrecorded)`);
            const slotId = `audio-slot-${rowIdx}`;
            return `<tr data-q="${escHtml(`${r.title || r.id} ${r.category || ''}`.toLowerCase())}" data-cat="${escHtml(String(r.category || '').toLowerCase())}" data-title="${escHtml(String(r.title || r.id || '').toLowerCase())}" data-orig-fails="${hasOrigFail ? origFailNum : ''}" data-after-fails="${hasAfterFail ? afterFailNum : ''}" data-after-passed="${hasAfterPass ? afterPassNum : ''}" data-pages="${pagesNum !== null ? pagesNum : ''}" data-impact="${impactScore}" data-features="${featureScore}" data-needs-review="${needsReviewFlag}">
        <th scope="row"><strong>${docLabel}</strong>${r.category ? `<br><span style="color:#475569;font-size:0.82rem">${escHtml(r.category)}</span>` : ''}</th>
        <td><span class="pill ${hasOrigFail ? 'fail' : 'unverified'}">${hasOrigFail ? `${origFailNum.toLocaleString()} fails` : 'Baseline unavailable'}</span></td>
        <td><span class="pill ${afterCls}">${afterText}</span><br>${r.humanReviewed ? 'Human review recorded' : 'Human review pending'}${r.humanReviewed && r.needsReview ? ' · Further review needed' : ''}</td>
        <td class="links">
          ${r.relHtml ? `<a href="${escHtml(r.relHtml)}">HTML${srSuffix}</a>` : ''}
          ${r.relPdf ? `<a href="${escHtml(r.relPdf)}">PDF/UA-2${srSuffix}</a>` : ''}
          ${r.relLargePrint ? `<a href="${escHtml(r.relLargePrint)}">Large Print${srSuffix}</a>` : ''}
          ${r.relBrf ? `<a href="${escHtml(r.relBrf)}" download>Braille (.brf)${srSuffix}</a>` : ''}
          ${r.relEpub ? `<a href="${escHtml(r.relEpub)}" download>EPUB 3${srSuffix}</a>` : ''}
          ${r.relDocx ? `<a href="${escHtml(r.relDocx)}" download>Word (.docx)${srSuffix}</a>` : ''}
          ${r.relMarkdown ? `<a href="${escHtml(r.relMarkdown)}" download>Markdown${srSuffix}</a>` : ''}
          ${r.relAudio ? `<a href="${escHtml(r.relAudio)}" target="_blank" rel="noopener">Audio (MP3)<span class="sr-only"> — ${docLabel} (opens in new tab)</span></a><button type="button" class="audio-btn" data-audio-src="${escHtml(r.relAudio)}" data-audio-title="${docLabel}" aria-expanded="false" aria-controls="${slotId}">Listen inline${srSuffix}</button><span id="${slotId}" class="lazy-audio-slot" hidden></span>` : ''}
          ${r.relReport ? `<a href="${escHtml(r.relReport)}">Report${srSuffix}</a>` : ''}
          <a href="BEFORE_AFTER_DEMO.html?doc=${encodeURIComponent(String(r.id || ''))}">Side-by-Side${srSuffix}</a>
        </td>
      </tr>`;
          }
        )
        .join('\n      ')}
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
  rows.forEach(function (tr, idx) { tr.setAttribute('data-orig-idx', String(idx)); });
  function syncAriaSort(mode) {
    sortHeaders.forEach(function (th) {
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
  function syncUrl() {
    try {
      if (!window.URLSearchParams || !window.history || !window.history.replaceState || window.location.protocol === 'file:') return;
      var p = new URLSearchParams(window.location.search);
      var q = (qEl ? qEl.value : '').trim();
      var c = cEl ? cEl.value : '';
      var s = normalizeSort(sEl ? sEl.value : 'impact');
      if (q) p.set('q', q); else p.delete('q');
      if (c) p.set('cat', c); else p.delete('cat');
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
      } else if (mode === 'before_desc') {
        cmp = numAttrOrMissing(b, 'data-orig-fails') - numAttrOrMissing(a, 'data-orig-fails');
      } else if (mode === 'after_desc') {
        cmp = numAttrOrMissing(b, 'data-after-fails') - numAttrOrMissing(a, 'data-after-fails');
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
      var vis = okQ && okC;
      tr.hidden = !vis;
      if (vis) shown += 1;
    });
    if (rEl) rEl.hidden = !(q || c || s !== 'impact');
    if (emptyRow) emptyRow.hidden = shown > 0;
    if (stEl) stEl.textContent = 'Showing ' + shown + ' of ' + rows.length + (s !== 'impact' ? ' (sorted by ' + sLabel + ')' : '');
    if (!skipUrl) syncUrl();
    if (typeof window.__alloSyncScrollRegions === 'function') window.__alloSyncScrollRegions();
  }
  try {
    if (window.URLSearchParams) {
      var initP = new URLSearchParams(window.location.search);
      var iq = initP.get('q'), ic = initP.get('cat'), is = initP.get('sort');
      if (iq && qEl) qEl.value = iq;
      if (ic && cEl && Array.prototype.some.call(cEl.options, function (o) { return o.value === ic; })) cEl.value = ic;
      if (is && sEl) sEl.value = normalizeSort(is);
      if (iq || ic || is) apply(true);
    }
  } catch (_) {}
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
      sEl.value = (sEl.value === target) ? 'impact' : target;
      apply();
    });
  });
  function resetAll() {
    if (qEl) qEl.value = '';
    if (cEl) cEl.value = '';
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
    var header = ['Title', 'Category', 'Pages', 'Needs Review', 'Before Failed', 'After Failed', 'Before Summary', 'After Summary', 'Links'];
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
        tr.getAttribute('data-orig-fails') || '',
        tr.getAttribute('data-after-fails') || '',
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
  }

  const backHref = opts.backHref ? sanitizePortalHref(opts.backHref) || 'index.html' : 'index.html';
  const requestHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta}${referrerMeta}
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self'; base-uri 'none'; form-action 'none'">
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
  <form id="reqForm">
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
    <input id="reqContact" type="text" autocomplete="email" aria-describedby="reqContactHint" required>
    <label for="reqNotes">Additional Needs or Language (optional)</label>
    <input id="reqNotes" type="text" autocomplete="off" placeholder="e.g., Spanish, Grade 2 Braille, fillable form">
    <button type="submit">Generate Request Summary</button>
  </form>
  <section id="summaryBox" class="summary-box" hidden aria-labelledby="summaryHeading">
    <h2 id="summaryHeading" style="margin:0 0 0.35rem;font-size:1.1rem">Ready-to-Send Request Summary</h2>
    <p id="confirm" role="status" aria-live="polite" style="margin:0 0 0.5rem;color:#475569;font-size:0.9rem"></p>
    <label for="reqSummary">Copy or download this ticket text</label>
    <textarea id="reqSummary" readonly></textarea>
    <div>
      <button type="button" id="copyReqBtn" class="secondary">Copy Summary</button>
      <button type="button" id="dlReqBtn" class="secondary">Download (.txt)</button>
      ${contactEmail ? `<a id="mailtoReqLink" class="action-link" href="mailto:${escHtml(contactEmail)}">Open Email Draft</a>` : ''}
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
        ? 'Request summary generated locally. Copy, download, or open an email draft to ' + contactEmail + '.'
        : 'Request summary generated locally. Copy or download this summary and send it to your organization\\'s accessibility inbox.';
      if (mailLink && contactEmail) {
        mailLink.href = 'mailto:' + encodeURIComponent(contactEmail)
          + '?subject=' + encodeURIComponent('Accessible Format Request: ' + docTitle)
          + '&body=' + encodeURIComponent(text);
      }
      out.focus();
    });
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
  select,button{padding:0.45rem 0.7rem;border:1px solid #64748b;border-radius:7px;background:#fff;color:#0f172a;font-size:0.9rem;cursor:pointer}
  button[aria-pressed="true"]{background:${accentColor};color:#fff;border-color:${accentColor}}
  .split{display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;min-height:560px}
  .pane-head{display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;margin-bottom:0.35rem}
  @media(max-width:900px){.split{grid-template-columns:1fr}}
  iframe{width:100%;height:560px;border:1px solid #cbd5e1;border-radius:8px;background:#fff}
  .badge{display:inline-block;padding:0.2rem 0.6rem;border-radius:999px;font-size:0.82rem;font-weight:700}
  .badge.pass{background:#dcfce7;color:#166534}
  .badge.fail{background:#fee2e2;color:#991b1b}
  .badge.unverified{background:#fef3c7;color:#78350f;border:1px solid #d97706}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.badge,iframe{border:1px solid CanvasText}a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid Highlight}}
  @media print{.skip-link,.toolbar button{display:none!important}body{background:#fff;padding:0}}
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
    <button type="button" id="modeHtml" aria-pressed="true">Accessible HTML</button>
    <button type="button" id="modePdf" aria-pressed="false">Tagged PDF/UA</button>
    <button type="button" id="modeSr" aria-pressed="false" hidden>Screen-Reader Transcript</button>
    <span id="scoreBadge" class="badge unverified" hidden></span>
    <span id="status" role="status" aria-live="polite">Loading showcase_summary.json...</span>
  </div>
  <p style="margin:0 0 0.75rem;font-size:0.86rem;color:#475569">Note: Preview frames intentionally disable embedded scripts for security; use <strong>Open directly</strong> to test interactive controls such as low-vision reading toolbars.</p>
  <div class="split">
    <div>
      <div class="pane-head"><strong>Original Document</strong><a id="leftOpen" href="#" hidden target="_blank" rel="noopener">Open directly</a></div>
      <iframe id="leftFrame" title="Original document preview" sandbox="allow-same-origin allow-downloads"></iframe>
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
  return s;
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
  var btnHtml = document.getElementById('modeHtml');
  var btnPdf = document.getElementById('modePdf');
  var btnSr = document.getElementById('modeSr');
  var badge = document.getElementById('scoreBadge');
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
  function show(id, skipUrl) {
    var cur = docs.find(function (x) { return x.id === id; }) || docs[0];
    if (!cur) return;
    sel.value = cur.id;
    btnSr.hidden = !cur.relBeforeAfter;
    if (mode === 'sr' && !cur.relBeforeAfter) {
      mode = 'html';
      btnHtml.setAttribute('aria-pressed', 'true');
      btnPdf.setAttribute('aria-pressed', 'false');
      btnSr.setAttribute('aria-pressed', 'false');
    }
    var leftTarget = safeSrc(cur.localOriginal || cur.sourceUrl);
    var leftFrame = document.getElementById('leftFrame');
    var leftOpen = document.getElementById('leftOpen');
    leftFrame.src = leftTarget;
    if (leftOpen) { leftOpen.hidden = (leftTarget === 'about:blank'); leftOpen.href = leftTarget; }
    var rightTarget = safeSrc(mode === 'sr' ? cur.relBeforeAfter : (mode === 'pdf' ? (cur.relPdf || cur.relHtml) : (cur.relHtml || cur.relPdf)));
    var rightFrame = document.getElementById('rightFrame');
    var rightOpen = document.getElementById('rightOpen');
    rightFrame.src = rightTarget;
    if (rightOpen) { rightOpen.hidden = (rightTarget === 'about:blank'); rightOpen.href = rightTarget; }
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
    if (!skipUrl) syncCompareUrl(cur.id);
  }
  btnHtml.addEventListener('click', function () { setMode('html'); });
  btnPdf.addEventListener('click', function () { setMode('pdf'); });
  btnSr.addEventListener('click', function () { setMode('sr'); });
  sel.addEventListener('change', function () { show(sel.value); });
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
  .kicker{margin:0;font-size:0.82rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#fde68a}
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

  return { indexPath, comparePath, requestPath, notFoundPath, summaryPath, headersPath, robotsPath, totalDocs: results.length, totalOrigFailed, totalPassed, totalFailed };
}

module.exports = {
  sanitizePortalHref,
  computeImpactScore,
  computeFeatureScore,
  buildOrganizationShowcasePortal,
};
