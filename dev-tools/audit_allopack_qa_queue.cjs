#!/usr/bin/env node
'use strict';
// Zero-dependency CLI summarizing the Allopack educator human-QA queue from image-and-draft-coverage.json.
const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_INPUT = path.join('docs', 'allopack-quality-2026-12-15', 'image-and-draft-coverage.json');
const VISUAL_CODES = new Set([
  'native-visual-review-pending',
  'image-description-review-required',
  'image-visual-review-required'
]);

function inferGradeBand(filePath) {
  const base = path.basename(String(filePath || '')).toLowerCase();
  const m = /grade(\d+)(?:_(\d+))?/.exec(base);
  if (!m) {
    if (/\bprek\b|\bkindergarten\b|_k_/.test(base)) return 'K-2';
    return 'Unspecified';
  }
  const low = Number(m[1]);
  const high = m[2] ? Number(m[2]) : low;
  if (low <= 2) return 'K-2';
  if (low <= 5) return high >= 6 ? '3-8' : '3-5';
  if (low <= 8) return high >= 9 ? '6-12' : '6-8';
  return '9-12';
}

function parseArgs(argv) {
  const opts = { input: DEFAULT_INPUT, format: 'text', priorityOnly: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.format = 'json';
    else if (a === '--markdown' || a === '--md') opts.format = 'markdown';
    else if (a === '--priority-only') opts.priorityOnly = true;
    else if (a === '--input' && argv[i + 1]) {
      opts.input = argv[++i];
    }
  }
  return opts;
}

function analyzeCoverage(data) {
  const rows = Array.isArray(data && data.rows) ? data.rows : [];
  const p1 = [];
  const p2 = [];
  const p2Exact = [];
  const p3 = [];
  let nativeVisualPendingCount = 0;
  let embeddedImagePlacements = 0;
  let uniqueImagesSum = 0;
  const byGradeBand = Object.create(null);

  for (const row of rows) {
    const file = String(row.file || '');
    const draftWarn = Array.isArray(row.draftValidator && row.draftValidator.warningCodes)
      ? row.draftValidator.warningCodes
      : [];
    const mediaWarn = Array.isArray(row.mediaValidator && row.mediaValidator.warningCodes)
      ? row.mediaValidator.warningCodes
      : [];
    const allWarn = new Set([...draftWarn, ...mediaWarn]);
    const placements = Number(row.embeddedImagePlacements) || 0;
    const uniq = Number(row.uniqueImages) || 0;
    const reviewStatus = String(row.reviewStatus || '');
    const band = inferGradeBand(file);

    embeddedImagePlacements += placements;
    uniqueImagesSum += uniq;

    if (draftWarn.includes('source-fidelity-review-required')) {
      p1.push({ file, gradeBand: band, embeddedImagePlacements: placements, warningCodes: draftWarn });
    }
    if (/educator review pending/i.test(reviewStatus)) {
      p2.push({ file, gradeBand: band, reviewStatus, embeddedImagePlacements: placements });
      if (reviewStatus === 'Educator review pending') {
        p2Exact.push(file);
      }
    }
    if ([...allWarn].some((c) => VISUAL_CODES.has(c))) {
      p3.push({ file, gradeBand: band, embeddedImagePlacements: placements, uniqueImages: uniq });
      if (!byGradeBand[band]) {
        byGradeBand[band] = { packs: 0, embeddedImagePlacements: 0, uniqueImages: 0 };
      }
      byGradeBand[band].packs += 1;
      byGradeBand[band].embeddedImagePlacements += placements;
      byGradeBand[band].uniqueImages += uniq;
    }
    if (draftWarn.includes('native-visual-review-pending')) {
      nativeVisualPendingCount += 1;
    }
  }

  return {
    date: String((data && data.date) || ''),
    profile: String((data && data.profile) || 'native'),
    totalPacks: Number((data && data.files) || rows.length),
    embeddedImagePlacements,
    uniqueImages: uniqueImagesSum,
    nativeVisualReviewPendingPacks: nativeVisualPendingCount,
    priority1SourceFidelity: {
      count: p1.length,
      packs: p1
    },
    priority2ReviewStatusPending: {
      count: p2.length,
      exactStatusCount: p2Exact.length,
      packs: p2
    },
    priority3VisualReviewPending: {
      count: p3.length,
      nativeVisualReviewPendingCount: nativeVisualPendingCount,
      embeddedImagePlacements,
      uniqueImages: uniqueImagesSum,
      byGradeBand,
      packs: p3
    }
  };
}

function formatReport(report, opts) {
  if (opts.format === 'json') {
    const out = opts.priorityOnly
      ? {
          date: report.date,
          profile: report.profile,
          totalPacks: report.totalPacks,
          priority1SourceFidelity: report.priority1SourceFidelity,
          priority2ReviewStatusPending: report.priority2ReviewStatusPending,
          priority3Summary: {
            count: report.priority3VisualReviewPending.count,
            nativeVisualReviewPendingCount: report.priority3VisualReviewPending.nativeVisualReviewPendingCount,
            embeddedImagePlacements: report.priority3VisualReviewPending.embeddedImagePlacements,
            uniqueImages: report.priority3VisualReviewPending.uniqueImages,
            byGradeBand: report.priority3VisualReviewPending.byGradeBand
          }
        }
      : report;
    return JSON.stringify(out, null, 2);
  }

  const lines = [];
  if (opts.format === 'markdown') {
    lines.push(`# Allopack Educator Human-QA Queue (${report.date || 'snapshot'})`);
    lines.push('');
    lines.push(`- **Total packs:** ${report.totalPacks} (\`${report.profile}\` profile)`);
    lines.push(`- **Priority 1 — Source fidelity review:** ${report.priority1SourceFidelity.count}`);
    for (const p of report.priority1SourceFidelity.packs) lines.push(`  - \`${p.file}\``);
    lines.push(`- **Priority 2 — Educator review pending:** ${report.priority2ReviewStatusPending.count} (${report.priority2ReviewStatusPending.exactStatusCount} exact label)`);
    for (const p of report.priority2ReviewStatusPending.packs) lines.push(`  - \`${p.file}\` — ${p.reviewStatus}`);
    lines.push(`- **Priority 3 — Visual / description review:** ${report.priority3VisualReviewPending.count} packs (${report.priority3VisualReviewPending.nativeVisualReviewPendingCount} \`native-visual-review-pending\`, ${report.embeddedImagePlacements} placements, ${report.uniqueImages} unique images summed per pack)`);
    lines.push('');
    lines.push('| Grade Band | Packs | Image Placements | Unique Images (sum) |');
    lines.push('| --- | ---: | ---: | ---: |');
    for (const band of Object.keys(report.priority3VisualReviewPending.byGradeBand).sort()) {
      const g = report.priority3VisualReviewPending.byGradeBand[band];
      lines.push(`| ${band} | ${g.packs} | ${g.embeddedImagePlacements} | ${g.uniqueImages} |`);
    }
    if (!opts.priorityOnly) {
      lines.push('');
      lines.push('## Priority 3 Pack List');
      for (const p of report.priority3VisualReviewPending.packs) lines.push(`- \`${p.file}\` (${p.gradeBand}, ${p.embeddedImagePlacements} placements)`);
    }
    return lines.join('\n');
  }

  lines.push(`Allopack Human-QA Queue (${report.date || 'snapshot'}, ${report.totalPacks} packs, profile=${report.profile})`);
  lines.push(`Priority 1 (source-fidelity-review-required): ${report.priority1SourceFidelity.count}`);
  for (const p of report.priority1SourceFidelity.packs) lines.push(`  - ${p.file}`);
  lines.push(`Priority 2 (educator review pending): ${report.priority2ReviewStatusPending.count} (${report.priority2ReviewStatusPending.exactStatusCount} exact)`);
  for (const p of report.priority2ReviewStatusPending.packs) lines.push(`  - ${p.file} [${p.reviewStatus}]`);
  lines.push(`Priority 3 (visual/description review): ${report.priority3VisualReviewPending.count} packs (${report.priority3VisualReviewPending.nativeVisualReviewPendingCount} native-visual-review-pending, ${report.embeddedImagePlacements} image placements, ${report.uniqueImages} unique images summed)`);
  for (const band of Object.keys(report.priority3VisualReviewPending.byGradeBand).sort()) {
    const g = report.priority3VisualReviewPending.byGradeBand[band];
    lines.push(`  - ${band}: ${g.packs} packs, ${g.embeddedImagePlacements} placements, ${g.uniqueImages} unique`);
  }
  if (!opts.priorityOnly) {
    lines.push('Priority 3 packs:');
    for (const p of report.priority3VisualReviewPending.packs) lines.push(`  - ${p.file} (${p.gradeBand}, ${p.embeddedImagePlacements})`);
  }
  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const raw = fs.readFileSync(opts.input, 'utf8');
  const data = JSON.parse(raw);
  const report = analyzeCoverage(data);
  process.stdout.write(formatReport(report, opts) + '\n');
}

if (require.main === module) {
  main();
}

module.exports = { analyzeCoverage, formatReport, inferGradeBand };
