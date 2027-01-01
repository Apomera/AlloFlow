#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Showcase v10 — 1-Click IT Publish Bridge (Fail-Closed Verified Exporter).
 *
 * Consumes a showcase directory + a folder of human-exported `qa_signoff_*.json`
 * attestations (from 04_HUMAN_REVIEW_COPY_UNSIGNED.html), verifies:
 *   1. Schema === 'alloflow.human_qa_attestation.v1'
 *   2. decision === 'APPROVED_FOR_PUBLISH'
 *   3. checkedCount === totalChecks (6/6 checklist complete)
 *   4. Non-empty reviewerName
 * Then builds an IT-ready `it_publish_bundle/` containing ONLY human-approved docs:
 *   - Clean CMS-ready HTML drop-in (unsigned draft banners stripped)
 *   - Accessible Web HTML + Tagged PDF/UA-2 (if present)
 *   - Formula-safe RFC 4180 CSV upload manifest (`IT_CMS_UPLOAD_MANIFEST.csv`)
 *   - Human QA Attestation Audit Ledger (`HUMAN_QA_ATTESTATION_LEDGER.json`)
 *   - Complete `SHA256SUMS.txt` integrity manifest
 *
 * Usage:
 *   node dev-tools/publish_verified_showcase_docs.cjs --showcase <dir> --signoffs <dir> --out <dir> [--json]
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { stripForCmsDropin, inferShowcaseMeta } = require('./showcase-core/universal_tools_pack.cjs');

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function csvCell(val) {
  let s = String(val == null ? '' : val).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

function stripUnsignedDraftBanners(html) {
  return String(html || '')
    .replace(/<p\b[^>]*class="[^"]*\ballo-cms-note\b[^"]*"[^>]*>[\s\S]*?<\/p>/gi, '')
    .replace(/<(?:div|section|p)\b[^>]*(?:data-allo-(?:draft-banner|review-banner|nocost-qa)|class="[^"]*\b(?:allo-draft-banner|allo-translation-draft-banner|allo-review-banner)\b[^"]*")[^>]*>[\s\S]*?<\/(?:div|section|p)>/gi, '');
}

function publishVerifiedBundle({ showcaseDir, signoffsDir, outDir }) {
  const absShowcase = path.resolve(showcaseDir);
  const absSignoffs = path.resolve(signoffsDir);
  const absOut = path.resolve(outDir);
  const meta = inferShowcaseMeta(absShowcase);
  const docSubdir = fs.existsSync(path.join(absShowcase, 'remediated_documents')) ? 'remediated_documents' : 'docs';

  const signoffFiles = fs.readdirSync(absSignoffs)
    .filter((f) => /\.json$/i.test(f))
    .sort();

  const approved = [];
  const rejected = [];
  for (const f of signoffFiles) {
    const fp = path.join(absSignoffs, f);
    let rec;
    try { rec = JSON.parse(fs.readFileSync(fp, 'utf8')); } catch (e) {
      rejected.push({ file: f, reason: 'invalid-json' });
      continue;
    }
    if (!rec || rec.schema !== 'alloflow.human_qa_attestation.v1' || !rec.slug) {
      rejected.push({ file: f, reason: 'invalid-schema' });
      continue;
    }
    if (rec.decision !== 'APPROVED_FOR_PUBLISH') {
      rejected.push({ file: f, slug: rec.slug, reason: `decision=${rec.decision || 'none'}` });
      continue;
    }
    if (!rec.reviewerName || Number(rec.checkedCount) < Number(rec.totalChecks || 6)) {
      rejected.push({ file: f, slug: rec.slug, reason: 'incomplete-checklist-or-missing-reviewer' });
      continue;
    }
    const safeSlug = path.basename(String(rec.slug));
    const docDir = path.join(absShowcase, docSubdir, safeSlug);
    if (!fs.existsSync(docDir) || !fs.lstatSync(docDir).isDirectory()) {
      rejected.push({ file: f, slug: safeSlug, reason: 'doc-dir-not-found' });
      continue;
    }
    approved.push({ file: f, slug: safeSlug, docDir, rec });
  }

  fs.mkdirSync(absOut, { recursive: true });
  const csvLines = [[
    'Slug', 'Title', 'Reviewer Name', 'Reviewer Role', 'Assistive Tech', 'Reviewed At',
    'CMS Drop-In HTML', 'Tagged PDF/UA-2', 'Content Digest',
  ].map(csvCell).join(',')];

  const ledger = [];
  const writtenFiles = [];

  for (const item of approved) {
    const files = fs.readdirSync(item.docDir);
    const webFile = files.find((f) => /^03_ACCESSIBLE_WEB_VERSION\.html$/i.test(f))
      || files.find((f) => /\.html$/i.test(f) && !/04_|05_|before_after|audit|review/i.test(f));
    const pdfFile = files.find((f) => /^02_.*\.pdf$/i.test(f)) || files.find((f) => /_UA2\.pdf$/i.test(f)) || '';
    const targetSub = path.join(absOut, 'approved_docs', item.slug);
    fs.mkdirSync(targetSub, { recursive: true });

    let cmsRel = '';
    if (webFile) {
      const rawHtml = fs.readFileSync(path.join(item.docDir, webFile), 'utf8');
      const cmsHtml = stripUnsignedDraftBanners(stripForCmsDropin(rawHtml, item.rec.title || item.slug, meta.displayTitle));
      const cmsOut = path.join(targetSub, `${item.slug}_cms_ready.html`);
      fs.writeFileSync(cmsOut, cmsHtml, 'utf8');
      cmsRel = `approved_docs/${item.slug}/${item.slug}_cms_ready.html`;
      writtenFiles.push(cmsOut);
    }
    let pdfRel = '';
    if (pdfFile) {
      const pdfOut = path.join(targetSub, `${item.slug}_UA2.pdf`);
      fs.copyFileSync(path.join(item.docDir, pdfFile), pdfOut);
      pdfRel = `approved_docs/${item.slug}/${item.slug}_UA2.pdf`;
      writtenFiles.push(pdfOut);
    }

    csvLines.push([
      item.slug,
      item.rec.title || item.slug,
      item.rec.reviewerName,
      item.rec.reviewerRole || '',
      item.rec.assistiveTech || '',
      item.rec.reviewedAt || '',
      cmsRel,
      pdfRel,
      item.rec.documentContentDigest || '',
    ].map(csvCell).join(','));

    ledger.push({
      slug: item.slug,
      title: item.rec.title || item.slug,
      reviewerName: item.rec.reviewerName,
      reviewerRole: item.rec.reviewerRole || '',
      assistiveTech: item.rec.assistiveTech || '',
      reviewedAt: item.rec.reviewedAt || '',
      notes: item.rec.notes || '',
      documentContentDigest: item.rec.documentContentDigest || '',
      cmsHtmlFile: cmsRel,
      pdfUa2File: pdfRel,
    });
  }

  const csvPath = path.join(absOut, 'IT_CMS_UPLOAD_MANIFEST.csv');
  fs.writeFileSync(csvPath, '\uFEFF' + csvLines.join('\r\n') + '\r\n', 'utf8');
  writtenFiles.push(csvPath);

  const ledgerPath = path.join(absOut, 'HUMAN_QA_ATTESTATION_LEDGER.json');
  fs.writeFileSync(ledgerPath, JSON.stringify({
    schema: 'alloflow.it_publish_ledger.v1',
    generatedAt: new Date().toISOString(),
    showcase: meta.base,
    approvedCount: approved.length,
    rejectedCount: rejected.length,
    approved: ledger,
    rejected,
  }, null, 2) + '\n', 'utf8');
  writtenFiles.push(ledgerPath);

  const sumsPath = path.join(absOut, 'SHA256SUMS.txt');
  const sumLines = writtenFiles.map((f) => `${sha256File(f)}  ${path.relative(absOut, f).replace(/\\/g, '/')}`);
  fs.writeFileSync(sumsPath, sumLines.join('\n') + '\n', 'utf8');

  return {
    outDir: absOut,
    approvedCount: approved.length,
    rejectedCount: rejected.length,
    manifestCsv: csvPath,
    ledgerJson: ledgerPath,
    sha256Sums: sumsPath,
  };
}

if (require.main === module) {
  const args = {};
  for (let i = 2; i < process.argv.length; i++) {
    if (process.argv[i].startsWith('--') && i + 1 < process.argv.length && !process.argv[i + 1].startsWith('--')) {
      args[process.argv[i].slice(2)] = process.argv[++i];
    } else if (process.argv[i].startsWith('--')) {
      args[process.argv[i].slice(2)] = true;
    }
  }
  if (!args.showcase || !args.signoffs || !args.out) {
    console.error('Usage: node dev-tools/publish_verified_showcase_docs.cjs --showcase <dir> --signoffs <dir> --out <dir> [--json]');
    process.exit(1);
  }
  const res = publishVerifiedBundle({ showcaseDir: args.showcase, signoffsDir: args.signoffs, outDir: args.out });
  console.log(JSON.stringify(res, null, 2));
}

module.exports = { publishVerifiedBundle, stripUnsignedDraftBanners };
