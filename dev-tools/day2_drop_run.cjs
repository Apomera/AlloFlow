#!/usr/bin/env node
'use strict';

/**
 * Turnkey 1-command Day-2 drop runner for non-technical staff.
 * Runs: init (if needed) -> ingest -> stale-artifact check -> render
 * Produces REVIEW_QUEUE.html + CMS_PUBLISH_MANIFEST.csv and prints plain-English next steps.
 *
 * Usage:
 *   node dev-tools/day2_drop_run.cjs --root <dir> [--remediate] [--rebuild-stale] [--allow-local-ocr] [--full-pipeline] [--enable-decision-model] [--dry-run] [--json]
 */

const fs = require('node:fs');
const path = require('node:path');
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');

function parseArgs(argv) {
  const opts = {
    root: process.cwd(),
    dryRun: false,
    json: false,
    help: false,
    remediate: false,
    rebuildStale: false,
    allowLocalOcr: false,
    fullPipeline: false,
    exportCompanions: false,
    enableDecisionModel: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--remediate') opts.remediate = true;
    else if (a === '--rebuild-stale') opts.rebuildStale = true;
    else if (a === '--allow-local-ocr') opts.allowLocalOcr = true;
    else if (a === '--full-pipeline') opts.fullPipeline = true;
    else if (a === '--export-companions') opts.exportCompanions = true;
    else if (a === '--enable-decision-model') opts.enableDecisionModel = true;
    else if (a === '--root' && argv[i + 1]) opts.root = argv[++i];
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log([
      'AlloFlow Day-2 Turnkey Drop Runner (offline, zero-egress by default)',
      '',
      'Usage: node dev-tools/day2_drop_run.cjs --root <dir> [--remediate] [--rebuild-stale] [--allow-local-ocr] [--full-pipeline] [--enable-decision-model] [--dry-run] [--json]',
      'Steps: 1) init (if needed)  2) ingest inbox/  3) check stale artifacts  4) optional auto-remediate/full-pipeline  5) render HTML + CSV',
      '',
      'Opt-in Flags:',
      '  --remediate              Run offline auto-remediation (de-kerning / table rescue) on newly queued items',
      '  --rebuild-stale          Rebuild items flagged STALE_REGENERATION_REQUIRED (clears stale only for regenerated kinds)',
      '  --allow-local-ocr        Allow offline local Tesseract OCR routing on OCR_PENDING items (never fabricates text)',
      '  --full-pipeline          Chain auto-rescue -> speech walkthrough -> optional Chromium PDF/UA-2 & checks',
      '  --enable-decision-model  Opt in to configured decision model for non-FERPA docs (FERPA ALWAYS forced offline)',
      '',
      Queue.ADVISORY_DISCLAIMER,
    ].join('\n'));
    return;
  }

  const rootDir = path.resolve(opts.root);
  const needsInit = !fs.existsSync(path.join(rootDir, 'inbox')) || !fs.existsSync(path.join(rootDir, 'queue_state.json'));
  if (needsInit && !opts.dryRun) {
    Queue.initWorkspace(rootDir);
  } else if (needsInit && opts.dryRun) {
    const emptyPayload = {
      ok: true,
      dryRun: true,
      initialized: false,
      rootDir,
      message: 'Workspace not initialized yet; run without --dry-run to create folders and ingest documents.',
    };
    if (opts.json) console.log(JSON.stringify(emptyPayload, null, 2));
    else console.log(emptyPayload.message);
    return;
  }

  const ingestRes = await Queue.scanAndIngest(rootDir, {
    dryRun: opts.dryRun,
    enableDecisionModel: opts.enableDecisionModel,
  });
  const staleRes = opts.dryRun
    ? { invalidated: [] }
    : Queue.detectAndInvalidateStaleArtifacts(rootDir);

  let remRes = null;
  if (opts.remediate || opts.rebuildStale || opts.fullPipeline) {
    remRes = await Queue.remediateQueuedItems(rootDir, {
      dryRun: opts.dryRun,
      rebuildStale: opts.rebuildStale || opts.fullPipeline,
      allowLocalOcr: opts.allowLocalOcr,
      fullPipeline: opts.fullPipeline,
      liveChromiumPdf: opts.fullPipeline,
      enableLiveChecks: opts.fullPipeline,
      exportCompanions: opts.exportCompanions,
      enableDecisionModel: opts.enableDecisionModel,
    });
  }

  if (!opts.dryRun) {
    const state = Queue.loadState(rootDir);
    Queue.writeQueueArtifacts(rootDir, state);
  }

  const chainRes = opts.dryRun ? { valid: true, count: 0 } : Queue.verifyAuditLogChain(rootDir);
  const counts = (remRes && remRes.counts) || staleRes.counts || ingestRes.counts;

  const nextSteps = [];
  if (counts.OCR_PENDING > 0) nextSteps.push(`Route ${counts.OCR_PENDING} OCR_PENDING file(s) for verified OCR or native transcription (no text fabricated).`);
  if (counts.OCR_DRAFT_NEEDS_PROOFREAD > 0) nextSteps.push(`Proofread ${counts.OCR_DRAFT_NEEDS_PROOFREAD} OCR_DRAFT_NEEDS_PROOFREAD file(s) before human sign-off.`);
  if (counts.REQUIRES_RE_EXTRACTION > 0) nextSteps.push(`Re-extract ${counts.REQUIRES_RE_EXTRACTION} REQUIRES_RE_EXTRACTION file(s) before human sign-off.`);
  if (counts.staleDocs > 0) nextSteps.push(`Regenerate derived PDF/audio/BRF/EPUB outputs for ${counts.staleDocs} item(s) marked STALE_REGENERATION_REQUIRED.`);
  if (counts.NEEDS_HUMAN_QA > 0 || counts.READY_FOR_HUMAN_QA > 0) nextSteps.push(`Complete drafter and reviewer QA checks for ${(counts.NEEDS_HUMAN_QA || 0) + (counts.READY_FOR_HUMAN_QA || 0)} document(s).`);
  if (counts.NEEDS_LEGAL_APPROVAL > 0) nextSteps.push(`Obtain legal_approver sign-off for ${counts.NEEDS_LEGAL_APPROVAL} document(s).`);
  if (counts.APPROVED_FOR_PUBLISH > 0) nextSteps.push(`Upload ${counts.APPROVED_FOR_PUBLISH} APPROVED_FOR_PUBLISH document(s) using CMS_PUBLISH_MANIFEST.csv.`);
  if (nextSteps.length === 0) nextSteps.push(`Drop public PDF, DOCX, HTML, or Markdown files into ${path.join(rootDir, 'inbox')} and re-run this command.`);

  const remediatedCount = remRes ? remRes.processed.filter((p) => p.action === 'remediate').length : 0;
  const staleRebuiltCount = remRes ? remRes.processed.filter((p) => p.action === 'rebuild_stale').length : 0;
  const ocrRoutedCount = remRes ? remRes.processed.filter((p) => p.action === 'ocr_route').length : 0;

  const curState = opts.dryRun ? { items: ingestRes.ingested || [] } : Queue.loadState(rootDir);
  const scoredItems = (curState.items || []).filter((it) => Number.isFinite(Number(it.riskScore)));
  const riskSummary = {
    scoredCount: scoredItems.length,
    highRiskCount: scoredItems.filter((it) => Number(it.riskScore) >= 2.6).length,
    maxRiskScore: scoredItems.length ? Math.max(...scoredItems.map((it) => Number(it.riskScore))) : 0,
  };

  const payload = {
    ok: true,
    rootDir,
    dryRun: opts.dryRun,
    initializedNow: needsInit,
    fullPipeline: opts.fullPipeline,
    enableDecisionModel: opts.enableDecisionModel,
    ingestedCount: ingestRes.ingested.length,
    duplicateCount: ingestRes.duplicates.length,
    skippedCount: ingestRes.skipped.length,
    rejectedCount: ingestRes.rejected.length,
    staleInvalidatedCount: staleRes.invalidated.length,
    remediatedCount,
    staleRebuiltCount,
    ocrRoutedCount,
    riskSummary,
    ...(remRes ? {
      remediation: {
        ran: !opts.dryRun,
        dryRun: opts.dryRun,
        fullPipeline: opts.fullPipeline,
        plannedCount: remRes.planned.length,
        processedCount: remRes.processed.length,
        skippedCount: remRes.skipped.length,
        errorCount: remRes.errors.length,
      },
    } : {}),
    auditLogValid: chainRes.valid,
    counts,
    nextSteps,
  };

  if (opts.json) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log([
      `AlloFlow Day-2 Drop Run ${opts.dryRun ? '(Dry Run) ' : ''}Complete — ${rootDir}`,
      `  New files ingested: ${payload.ingestedCount} | Duplicates skipped: ${payload.duplicateCount} | Rejected: ${payload.rejectedCount}`,
      `  Stale artifacts invalidated: ${payload.staleInvalidatedCount} | Audit log chain valid: ${chainRes.valid}`,
      ...(remRes ? [`  Remediation: planned=${remRes.planned.length} | remediated=${remediatedCount} | staleRebuilt=${staleRebuiltCount} | ocrRouted=${ocrRoutedCount} | skipped=${remRes.skipped.length} | errors=${remRes.errors.length}`] : []),
      `  Dashboard: ${path.join(rootDir, 'REVIEW_QUEUE.html')}`,
      `  CMS CSV:   ${path.join(rootDir, 'CMS_PUBLISH_MANIFEST.csv')}`,
      'Next steps:',
      ...nextSteps.map((s, i) => `  ${i + 1}. ${s}`),
    ].join('\n'));
  }
}

main().catch((err) => {
  console.error(err && err.message ? err.message : String(err));
  process.exit(1);
});
