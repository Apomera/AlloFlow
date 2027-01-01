#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Pre-Human OCR QA Showcase Enricher (Zero-Egress, Local-First).
 *
 * Walks a showcase's `remediated_documents/` (and `docs/`), targeting OCR/vision/
 * needs-human-fix docs by default (or all docs with `--all`), runs
 * `desktop/mcp/ocr_pre_review_qa.cjs` against each doc's `03_ACCESSIBLE_WEB_VERSION.html`
 * (strictly READ-ONLY — NEVER modifies public reading pages!), injects the accessible
 * strict-CSP `<section data-allo-ocr-qa="1">` Pre-Human OCR QA Spot-Check Panel into
 * review workbenches / review reports (`05_REVIEW_WORKBENCH.html`, `04_REVIEW_REPORT.html`,
 * `04_HUMAN_REVIEW_COPY_UNSIGNED.html`, `05_ACCESSIBILITY_CHECK_REPORT.html`), and
 * emits `ocr_pre_review_summary.json`.
 *
 * Usage:
 *   node dev-tools/enrich_showcase_ocr_qa.cjs --dir <showcase-dir> [--all] [--dry-run] [--out-summary <path>] [--skip-sums]
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const REPO_ROOT = path.resolve(__dirname, '..');
const OcrQa = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'ocr_pre_review_qa.cjs'));

const REVIEW_TARGET_CANDIDATES = [
  '05_REVIEW_WORKBENCH.html',
  '04_REVIEW_REPORT.html',
  '04_HUMAN_REVIEW_COPY_UNSIGNED.html',
  '05_ACCESSIBILITY_CHECK_REPORT.html',
];

function collectDocDirs(showcaseDir) {
  const out = [];
  for (const sub of ['remediated_documents', 'docs']) {
    const sp = path.join(showcaseDir, sub);
    if (!fs.existsSync(sp) || !fs.lstatSync(sp).isDirectory()) continue;
    for (const ent of fs.readdirSync(sp, { withFileTypes: true })) {
      if (!ent.isSymbolicLink() && ent.isDirectory()) out.push(path.join(sp, ent.name));
    }
  }
  return out.sort();
}

function findPublicHtml(docDir) {
  const files = fs.readdirSync(docDir);
  const slugHtml = `${path.basename(docDir).toLowerCase()}.html`;
  return files.find((f) => /^03_ACCESSIBLE_WEB_VERSION\.html$/i.test(f))
    || files.find((f) => /^0[13]_.*(?:ACCESSIBLE|REMEDIATED).*\.html$/i.test(f))
    || files.find((f) => f.toLowerCase() === slugHtml)
    || null;
}

function isTargetDocForOcrQa(docDir, opts = {}) {
  if (opts.all) return { selected: true, reason: 'all' };
  const valPath = path.join(docDir, '03_VALIDATION_SUMMARY.json');
  if (fs.existsSync(valPath)) {
    try {
      const v = JSON.parse(fs.readFileSync(valPath, 'utf8'));
      const gate = String(v.gateStatus || v.qualityGate || '').toUpperCase();
      const raw = JSON.stringify(v);
      if (gate === 'OCR_DRAFT_NEEDS_PROOFREAD' || gate === 'NEEDS_HUMAN_FIX') {
        return { selected: true, reason: gate };
      }
      if (/ocr|vision|scanned|proofread|needs_human_fix/i.test(raw)) {
        return { selected: true, reason: 'ocr_or_vision_metadata' };
      }
      return { selected: false, reason: gate || 'ready' };
    } catch (_) {}
  }
  return { selected: false, reason: 'no_validation_summary' };
}

function refreshSha256Sums(showcaseDir) {
  const sumsPath = path.join(showcaseDir, 'SHA256SUMS.txt');
  if (!fs.existsSync(sumsPath)) return 0;
  const files = [];
  const stack = [showcaseDir];
  while (stack.length) {
    const cur = stack.pop();
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.isSymbolicLink()) continue;
      const fp = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        if (['.git', 'node_modules', '.wrangler'].includes(ent.name)) continue;
        stack.push(fp);
      } else if (ent.isFile() && fp !== sumsPath && !/\.tmp-\d+-\d+$/.test(ent.name)) {
        files.push(fp);
      }
    }
  }
  files.sort((a, b) => a.localeCompare(b));
  const lines = files.map((fp) => `${crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex')}  ${path.relative(showcaseDir, fp).replace(/\\/g, '/')}`);
  fs.writeFileSync(sumsPath, lines.join('\n') + '\n', 'utf8');
  return lines.length;
}

function enrichShowcaseOcrQa(showcaseDir, opts = {}) {
  const absDir = path.resolve(showcaseDir);
  const docs = collectDocDirs(absDir);
  const dryRun = Boolean(opts.dryRun);
  const scanned = [];
  const flaggedDocs = [];
  let enrichedFiles = 0;
  let skippedDocs = 0;

  const totalsByCode = {};
  const totalsByCategory = {
    high_stakes_entities: 0,
    table_geometry: 0,
    script_and_ocr_tokens: 0,
    dual_engine_tsv: 0,
  };
  let totalHigh = 0;
  let totalMedium = 0;
  let totalFlags = 0;

  for (const docDir of docs) {
    const sel = isTargetDocForOcrQa(docDir, opts);
    if (!sel.selected) {
      skippedDocs++;
      continue;
    }
    const pubFile = findPublicHtml(docDir);
    if (!pubFile) {
      skippedDocs++;
      continue;
    }
    const pubHtml = fs.readFileSync(path.join(docDir, pubFile), 'utf8');
    // Look for optional sidecar Tesseract TSV if present
    const tsvCand = path.join(docDir, 'ocr_tesseract.tsv');
    const report = OcrQa.analyzeOcrPreReview(pubHtml, {
      ...(fs.existsSync(tsvCand) ? { tesseractTsvPath: tsvCand } : {}),
    });

    const slug = path.basename(docDir);
    scanned.push({ slug, reason: sel.reason, status: report.status, highCount: report.highCount, mediumCount: report.mediumCount, totalFlags: report.totalFlags });

    totalHigh += report.highCount;
    totalMedium += report.mediumCount;
    totalFlags += report.totalFlags;
    for (const [k, v] of Object.entries(report.countsByCategory || {})) {
      totalsByCategory[k] = (totalsByCategory[k] || 0) + v;
    }
    for (const f of report.findings || []) {
      totalsByCode[f.code] = (totalsByCode[f.code] || 0) + 1;
    }

    if (report.totalFlags > 0) {
      flaggedDocs.push({
        slug,
        selectionReason: sel.reason,
        lang: report.lang,
        highCount: report.highCount,
        mediumCount: report.mediumCount,
        totalFlags: report.totalFlags,
        sampleFindings: report.findings.slice(0, 6).map((f) => ({
          severity: f.severity,
          category: f.category,
          code: f.code,
          token: f.token || null,
          detail: f.detail,
        })),
      });
    }

    if (!dryRun) {
      // Inject ONLY into review workbench / review report files — NEVER into public reading pages!
      for (const cand of REVIEW_TARGET_CANDIDATES) {
        const targetPath = path.join(docDir, cand);
        if (!fs.existsSync(targetPath)) continue;
        const orig = fs.readFileSync(targetPath, 'utf8');
        const next = OcrQa.injectOcrPreReviewPanel(orig, report, { headingTag: 'h2' });
        if (next !== orig) {
          fs.writeFileSync(targetPath, next, 'utf8');
          enrichedFiles++;
        }
      }
    }
  }

  flaggedDocs.sort((a, b) => (b.highCount - a.highCount) || (b.totalFlags - a.totalFlags));

  const summary = {
    schema: 'alloflow.showcase_ocr_pre_review_summary.v1',
    complianceClaim: false,
    generatedAt: new Date().toISOString(),
    showcase: path.basename(absDir),
    dryRun,
    totalDocsInShowcase: docs.length,
    docsScanned: scanned.length,
    docsSkipped: skippedDocs,
    docsWithFlags: flaggedDocs.length,
    totalHigh,
    totalMedium,
    totalFlags,
    totalsByCategory,
    totalsByCode,
    enrichedReviewFiles: enrichedFiles,
    flaggedDocs,
  };

  if (!dryRun) {
    const outSummaryPath = opts.outSummary ? path.resolve(opts.outSummary) : path.join(absDir, 'ocr_pre_review_summary.json');
    fs.writeFileSync(outSummaryPath, JSON.stringify(summary, null, 2) + '\n', 'utf8');
    if (enrichedFiles > 0 && !opts.skipSums) {
      refreshSha256Sums(absDir);
    }
  }

  return summary;
}

function main() {
  const opts = { dirs: [], all: false, dryRun: false, skipSums: false, outSummary: null };
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i];
    if (a === '--dir' && i + 1 < process.argv.length) opts.dirs.push(process.argv[++i]);
    else if (a.startsWith('--dir=')) opts.dirs.push(a.slice(6));
    else if (a === '--all') opts.all = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--skip-sums') opts.skipSums = true;
    else if (a === '--out-summary' && i + 1 < process.argv.length) opts.outSummary = process.argv[++i];
    else if (!a.startsWith('-')) opts.dirs.push(a);
  }
  if (!opts.dirs.length) {
    console.error('Usage: node dev-tools/enrich_showcase_ocr_qa.cjs [--dir] <showcase-dir> [--all] [--dry-run] [--out-summary <path>] [--skip-sums]');
    process.exit(1);
  }
  for (const d of opts.dirs) {
    const s = enrichShowcaseOcrQa(d, opts);
    console.log(JSON.stringify({
      showcase: s.showcase,
      dryRun: s.dryRun,
      totalDocsInShowcase: s.totalDocsInShowcase,
      docsScanned: s.docsScanned,
      docsWithFlags: s.docsWithFlags,
      totalHigh: s.totalHigh,
      totalMedium: s.totalMedium,
      totalFlags: s.totalFlags,
      totalsByCategory: s.totalsByCategory,
      totalsByCode: s.totalsByCode,
      enrichedReviewFiles: s.enrichedReviewFiles,
      topFlaggedDocs: s.flaggedDocs.slice(0, 12),
    }, null, 2));
  }
}

if (require.main === module) main();
module.exports = { enrichShowcaseOcrQa, isTargetDocForOcrQa };
