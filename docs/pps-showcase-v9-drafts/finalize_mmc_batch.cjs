#!/usr/bin/env node
/**
 * AlloFlow — PPS 2-Step MMC Bilingual Review Batch Finalizer (v9 Hardened Draft)
 *
 * Fixes verified against v8:
 *   1. Supports 3-letter language codes (e.g., `ach` = Acholi) in filename fallback regexes.
 *   2. Fail-closed gate on `fidelityFails > 0` (holds edits that drop/alter numbers, URLs, or structure).
 *   3. Symmetric interactive/audio chrome stripping on BOTH `enHtml` and reviewed HTML before
 *      fidelity comparison (eliminates false positives from `data-allo-audio-bar` entities).
 *   4. Escapes all dynamic fields written into BATCH_FINALIZATION_LOG.html.
 *   5. Validates `meta.slug` against path traversal and verifies code against ALL_12_LANGS.
 *   6. Replaces stale `data-allo-audio-bar` after human wording edits with a regeneration notice.
 *
 * Usage:
 *   node finalize_mmc_batch.cjs [--dry-run] [--allow-fidelity-override] [--alloflow-dir <path-to-desktop/mcp>]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ML_ROOT = __dirname;
const DROP_DIR = path.join(ML_ROOT, 'mmc_reviewed_drop');
const PROCESSED_DIR = path.join(DROP_DIR, 'processed');
const LOG_HTML = path.join(DROP_DIR, 'BATCH_FINALIZATION_LOG.html');

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const ALLOW_FIDELITY_OVERRIDE = args.includes('--allow-fidelity-override');
const dirIdx = args.indexOf('--alloflow-dir');
const CUSTOM_MCP_DIR = dirIdx >= 0 && args[dirIdx + 1] ? args[dirIdx + 1] : '';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function resolveMcpDir() {
  const candidates = [
    CUSTOM_MCP_DIR,
    process.env.ALLOFLOW_MCP_DIR,
    path.resolve(ML_ROOT, '..', '..', 'desktop', 'mcp'),
    path.resolve(ML_ROOT, '..', '..', 'UDL-Tool-Updated', 'desktop', 'mcp'),
    'C:\\Users\\cabba\\OneDrive\\Desktop\\UDL-Tool-Updated\\desktop\\mcp',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'multilingual_translation_kit.cjs'))) return c;
  }
  return null;
}

function parseReviewedMeta(html, filename, allowedLangCodes) {
  const fnMatch = filename.match(/^(.+?)_([a-z]{2,3})_BILINGUAL_REVIEWED\.html$/i);
  const slugMatch = html.match(/data-allo-doc-slug="([^"]+)"/i);
  const langMatch = html.match(/<html[^>]*\blang="([a-z]{2,3}(?:-[A-Za-z]+)?)"/i);
  const reviewerMatch =
    html.match(/data-allo-reviewer="([^"]+)"/i) ||
    html.match(/Reviewed by:\s*([^<\n]+)/i);
  const dateMatch =
    html.match(/data-allo-reviewed-at="([^"]+)"/i) ||
    html.match(/Reviewed on:\s*([^<\n]+)/i);
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);

  const slug = (slugMatch ? slugMatch[1] : (fnMatch ? fnMatch[1] : '')).trim() || null;
  let lang = (langMatch ? langMatch[1] : (fnMatch ? fnMatch[2] : '')).trim().toLowerCase().split('-')[0] || null;
  if (lang && allowedLangCodes && !allowedLangCodes.has(lang)) {
    const fnLang = fnMatch ? fnMatch[2].toLowerCase() : null;
    lang = fnLang && allowedLangCodes.has(fnLang) ? fnLang : null;
  }
  const reviewer = reviewerMatch ? reviewerMatch[1].trim() : 'MMC Bilingual Reviewer';
  const reviewedAt = dateMatch ? dateMatch[1].trim() : new Date().toISOString().slice(0, 10);
  const title = titleMatch ? titleMatch[1].trim() : slug || filename;
  return { slug, lang, reviewer, reviewedAt, title };
}

function isSafeDocSlug(slug) {
  if (!slug || typeof slug !== 'string') return false;
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(slug)) return false;
  const resolvedRoot = path.resolve(ML_ROOT);
  const resolvedDoc = path.resolve(ML_ROOT, slug);
  return resolvedDoc.startsWith(resolvedRoot + path.sep);
}

function stripInteractiveAndAudioChrome(html) {
  return html
    .replace(/<nav\b[^>]*data-allo-lang-switcher[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<style\b[^>]*data-allo-lang-switcher-css[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<section\b[^>]*data-allo-bilingual-review[^>]*>[\s\S]*?<\/section>/gi, '')
    .replace(/<section\b[^>]*data-allo-audio-bar[^>]*>[\s\S]*?<\/section>/gi, '')
    .replace(/<aside\b[^>]*data-allo-bi-en-pane[^>]*>[\s\S]*?<\/aside>/gi, '')
    .replace(/<style\b[^>]*data-allo-bi-css[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script\b[^>]*data-allo-bi-js[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<div\b[^>]*data-allo-translation-note[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<div\b[^>]*data-allo-human-reviewed[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<div\b[^>]*data-allo-audio-pending[^>]*>[\s\S]*?<\/div>/gi, '');
}

function injectReviewedBanner(html, reviewer, reviewedAt, audioNeedsRegen) {
  const safeRev = escapeHtml(reviewer);
  const safeDate = escapeHtml(reviewedAt);
  const banner = `<div data-allo-human-reviewed="true" role="status" style="margin:0 0 1rem;padding:0.65rem 0.9rem;background:#ecfdf5;border:1px solid #86efac;border-left:4px solid #16a34a;border-radius:6px;font:600 0.9rem/1.45 system-ui,-apple-system,sans-serif;color:#14532d;">Human Reviewed &amp; Signed Off by ${safeRev} (${safeDate})</div>`;
  const audioNote = audioNeedsRegen
    ? `\n<div data-allo-audio-pending="true" role="note" style="margin:0 0 1rem;padding:0.55rem 0.85rem;background:#fffbeb;border:1px solid #fcd34d;border-left:4px solid #b45309;border-radius:6px;font:500 0.86rem/1.4 system-ui,-apple-system,sans-serif;color:#78350f;">Optional audio read-along MP3 is pending regeneration from this reviewed wording.</div>`
    : '';
  const block = banner + audioNote;
  if (/<main\b[^>]*>/i.test(html)) {
    return html.replace(/(<main\b[^>]*>)/i, `$1\n${block}`);
  }
  return html.replace(/(<body\b[^>]*>)/i, `$1\n${block}`);
}

function writeLogHtml(entries) {
  const rows = entries.map((e) => {
    const badge = e.status === 'PUBLISHED'
      ? '<span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:999px;font-weight:700;">PUBLISHED</span>'
      : e.status === 'DRY_RUN_PASS'
      ? '<span style="background:#e0f2fe;color:#075985;padding:2px 8px;border-radius:999px;font-weight:700;">DRY RUN PASS</span>'
      : '<span style="background:#fee2e2;color:#991b1b;padding:2px 8px;border-radius:999px;font-weight:700;">HELD</span>';
    return `<tr><td>${escapeHtml(e.file)}</td><td>${escapeHtml(e.slug || '—')}</td><td>${escapeHtml(e.lang || '—')}</td><td>${escapeHtml(e.reviewer || '—')}</td><td>${badge}</td><td>${escapeHtml(e.detail || '')}</td></tr>`;
  }).join('\n');
  const doc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
<title>PPS MMC Batch Finalization Log</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:1100px;margin:2rem auto;padding:0 1rem;color:#0f172a}table{width:100%;border-collapse:collapse;font-size:0.9rem}th,td{border:1px solid #cbd5e1;padding:0.5rem 0.65rem;text-align:left}th{background:#f1f5f9}</style>
</head>
<body>
<h1>PPS MMC Bilingual Review — Batch Finalization Log</h1>
<p>Generated: ${escapeHtml(new Date().toISOString())} &middot; Mode: ${DRY_RUN ? 'Dry Run' : 'Live Publish'}${ALLOW_FIDELITY_OVERRIDE ? ' (Fidelity override enabled)' : ''}</p>
<table>
<thead><tr><th scope="col">Drop File</th><th scope="col">Document Slug</th><th scope="col">Lang</th><th scope="col">Reviewer</th><th scope="col">Status</th><th scope="col">Verification Details</th></tr></thead>
<tbody>${rows || '<tr><td colspan="6">No *_BILINGUAL_REVIEWED.html files were present in mmc_reviewed_drop/.</td></tr>'}</tbody>
</table>
</body>
</html>`;
  fs.writeFileSync(LOG_HTML, doc, 'utf8');
}

function loadPlaywrightFromMcp(mcpDir, chromPdf) {
  if (chromPdf && typeof chromPdf.loadPlaywright === 'function') return chromPdf.loadPlaywright();
  const candidates = [
    path.join(mcpDir, 'runtime', 'node_modules', 'playwright-core'),
    path.join(mcpDir, 'runtime', 'node_modules', 'playwright'),
    path.resolve(mcpDir, '..', '..', 'node_modules', 'playwright-core'),
    path.resolve(mcpDir, '..', '..', 'node_modules', 'playwright'),
    'playwright-core',
    'playwright',
  ];
  for (const modPath of candidates) {
    try {
      return require(modPath);
    } catch (err) {
      if (err && err.code !== 'MODULE_NOT_FOUND') throw err;
    }
  }
  throw new Error(`Could not locate playwright-core or playwright relative to ${mcpDir}. Install Playwright or pass --alloflow-dir pointing at the AlloFlow repo's desktop/mcp folder.`);
}

async function main() {
  fs.mkdirSync(DROP_DIR, { recursive: true });
  fs.mkdirSync(PROCESSED_DIR, { recursive: true });

  const dropFiles = fs.readdirSync(DROP_DIR)
    .filter((f) => f.toLowerCase().endsWith('.html') && f.toLowerCase() !== 'batch_finalization_log.html')
    .sort();

  if (dropFiles.length === 0) {
    console.log('No reviewed HTML files found in mmc_reviewed_drop/.');
    console.log('Drop *_BILINGUAL_REVIEWED.html files into: ' + DROP_DIR);
    writeLogHtml([]);
    return;
  }

  const mcpDir = resolveMcpDir();
  if (!mcpDir) {
    console.error('Could not locate AlloFlow desktop/mcp directory. Pass --alloflow-dir <path> or set ALLOFLOW_MCP_DIR.');
    process.exit(1);
  }

  const kit = require(path.join(mcpDir, 'multilingual_translation_kit.cjs'));
  const chromPdf = require(path.join(mcpDir, 'remediation_chromium_pdf.cjs'));
  const driver = require(path.join(mcpDir, 'remediation_headless_driver.cjs'));
  const ALL_12_LANGS = kit.PPS_MAJOR_LANGUAGES.map((l) => ({
    code: l.code,
    href: `accessible_${l.code}.html`,
    pdfHref: `tagged_pdf_ua2_${l.code}.pdf`,
  }));
  const allowedLangCodes = new Set(ALL_12_LANGS.map((l) => l.code));

  let browser = null;
  const dInstance = driver.createDriver ? driver.createDriver() : driver;
  const results = [];

  try {
    if (!DRY_RUN) {
      const pw = loadPlaywrightFromMcp(mcpDir, chromPdf);
      browser = await pw.chromium.launch({
        headless: true,
        args: (chromPdf.CHROMIUM_PRIVACY_ARGS || []).slice(),
      });
    }

    for (const file of dropFiles) {
      const fullPath = path.join(DROP_DIR, file);
      const rawHtml = fs.readFileSync(fullPath, 'utf8');
      const meta = parseReviewedMeta(rawHtml, file, allowedLangCodes);
      if (!meta.slug || !meta.lang) {
        results.push({ file, slug: meta.slug, lang: meta.lang, reviewer: meta.reviewer, status: 'HELD', detail: 'Could not detect valid document slug or supported language code (2–3 letter) from filename/HTML.' });
        continue;
      }
      if (!isSafeDocSlug(meta.slug)) {
        results.push({ file, slug: meta.slug, lang: meta.lang, reviewer: meta.reviewer, status: 'HELD', detail: 'Rejected unsafe document slug (path traversal guard).' });
        continue;
      }
      const docDir = path.join(ML_ROOT, meta.slug);
      const enHtmlPath = path.join(docDir, 'accessible_en.html');
      if (!fs.existsSync(enHtmlPath)) {
        results.push({ file, slug: meta.slug, lang: meta.lang, reviewer: meta.reviewer, status: 'HELD', detail: `Target folder not found: ${meta.slug}` });
        continue;
      }

      const rawEnHtml = fs.readFileSync(enHtmlPath, 'utf8');
      const hadAudioBar = /data-allo-audio-bar/i.test(rawHtml);
      const cleanEnHtml = stripInteractiveAndAudioChrome(rawEnHtml);
      const cleanHtml = stripInteractiveAndAudioChrome(rawHtml);
      const acc = kit.checkTranslationAccuracy(cleanEnHtml, cleanHtml, meta.lang);
      const failFindings = (acc.findings || []).filter((f) => f.severity === 'error' || f.severity === 'fail');
      const fidelityFails = failFindings.length;
      const failDetail = failFindings.map((f) => `${f.code}: ${f.detail}`).join('; ');

      if (fidelityFails > 0 && !ALLOW_FIDELITY_OVERRIDE) {
        results.push({
          file,
          slug: meta.slug,
          lang: meta.lang,
          reviewer: meta.reviewer,
          status: 'HELD',
          detail: `Fidelity gate blocked publish (${fidelityFails} error(s): ${failDetail}). Live PDF/HTML NOT overwritten.`,
        });
        continue;
      }

      if (DRY_RUN) {
        results.push({
          file,
          slug: meta.slug,
          lang: meta.lang,
          reviewer: meta.reviewer,
          status: 'DRY_RUN_PASS',
          detail: `Fidelity: ${acc.status} (0 blocking errors, ${acc.warnCount || 0} warning(s)). Would render tagged_pdf_ua2_${meta.lang}.pdf & validate via veraPDF.${hadAudioBar ? ' Audio bar would be marked pending regeneration.' : ''}`,
        });
        continue;
      }

      const printSafeHtml = injectReviewedBanner(cleanHtml, meta.reviewer, meta.reviewedAt, false).replace(
        /<\/head>/i,
        '<style data-allo-print-ua2>@media print{thead{display:table-row-group;}}</style></head>'
      );
      const outPdfPath = path.join(docDir, `tagged_pdf_ua2_${meta.lang}.pdf`);
      const tmpPdfPath = path.join(docDir, `tagged_pdf_ua2_${meta.lang}.HOLD_FOR_CHECK.pdf`);

      const pdfRes = await chromPdf.renderHtmlToTaggedPdf(browser, printSafeHtml, {
        title: meta.title,
        lang: meta.lang,
        pdfuaPart: 2,
      });
      fs.writeFileSync(tmpPdfPath, pdfRes.bytes);

      const vRes = await dInstance.validatePdfUaCli({ filePath: tmpPdfPath, profile: 'ua2' });
      const failedChecks = vRes.failedChecks != null ? vRes.failedChecks : (vRes.compliant ? 0 : 1);

      if (failedChecks > 0) {
        results.push({
          file,
          slug: meta.slug,
          lang: meta.lang,
          reviewer: meta.reviewer,
          status: 'HELD',
          detail: `veraPDF PDF/UA-2 reported ${failedChecks} failed check(s); saved to HOLD_FOR_CHECK.pdf without overwriting live PDF.`,
        });
        continue;
      }

      fs.renameSync(tmpPdfPath, outPdfPath);

      let finalHtml = injectReviewedBanner(cleanHtml, meta.reviewer, meta.reviewedAt, hadAudioBar);
      finalHtml = kit.injectLanguageSwitcherBar(finalHtml, {
        currentLang: meta.lang,
        availableLangs: ALL_12_LANGS,
        pdfHref: `tagged_pdf_ua2_${meta.lang}.pdf`,
      });
      finalHtml = kit.injectBilingualReviewEditor(finalHtml, {
        currentLang: meta.lang,
        sourceEnglishHref: 'accessible_en.html',
        docSlug: meta.slug,
      });
      fs.writeFileSync(path.join(docDir, `accessible_${meta.lang}.html`), finalHtml, 'utf8');

      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      fs.renameSync(fullPath, path.join(PROCESSED_DIR, `${stamp}_${file}`));

      results.push({
        file,
        slug: meta.slug,
        lang: meta.lang,
        reviewer: meta.reviewer,
        status: 'PUBLISHED',
        detail: `veraPDF PDF/UA-2: 0 failed (${vRes.passedChecks || 0} passed) · Fidelity: ${acc.status}${hadAudioBar ? ' · Audio marked pending regeneration' : ''}`,
      });
      console.log(`[PUBLISHED] ${meta.slug} (${meta.lang}) — 0 failed veraPDF checks`);
    }
  } finally {
    if (browser) await browser.close();
  }

  writeLogHtml(results);
  console.log(`Done. Processed ${results.length} file(s). Log written to: ${LOG_HTML}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
