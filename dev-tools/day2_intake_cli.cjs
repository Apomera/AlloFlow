#!/usr/bin/env node
'use strict';

/**
 * CLI for the AlloFlow Day-2 Accessibility Intake Queue & CMS Manifest Engine.
 *
 * Commands:
 *   init        [--root <dir>] [--json]
 *   ingest      [--root <dir>] [--dry-run] [--json]
 *   decide      [--root <dir>] --id <id> --stage <drafter|reviewer|legal_approver> --decision <approved|rejected|needs_rework> --reviewer <name> [--role <role>] [--notes <text>] [--json]
 *   stale-check [--root <dir>] [--id <id>] [--json]
 *   verify-log  [--root <dir>] [--json]
 *   render      [--root <dir>] [--json]
 *   status      [--root <dir>] [--json]
 */

const path = require('node:path');
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');

function parseArgs(argv) {
  const opts = {
    command: '',
    root: process.cwd(),
    json: false,
    dryRun: false,
    id: '',
    stage: 'reviewer',
    decision: '',
    reviewer: '',
    role: '',
    notes: '',
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--root' && argv[i + 1]) opts.root = argv[++i];
    else if (a === '--id' && argv[i + 1]) opts.id = argv[++i];
    else if (a === '--stage' && argv[i + 1]) opts.stage = argv[++i];
    else if (a === '--decision' && argv[i + 1]) opts.decision = argv[++i];
    else if (a === '--reviewer' && argv[i + 1]) opts.reviewer = argv[++i];
    else if (a === '--role' && argv[i + 1]) opts.role = argv[++i];
    else if (a === '--notes' && argv[i + 1]) opts.notes = argv[++i];
    else if (!opts.command && !a.startsWith('-')) opts.command = a;
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  return opts;
}

function printHelp() {
  console.log([
    'AlloFlow Day-2 Accessibility Intake Queue CLI (offline, zero-egress)',
    '',
    'Usage:',
    '  node dev-tools/day2_intake_cli.cjs <command> [options]',
    '',
    'Commands:',
    '  init        Create inbox/, drafts/, approved/, rejected/, archive_on_request/, state, HTML & CSV',
    '  ingest      Scan inbox/ (SHA-256 dedup, fail-closed gate, symlink/traversal guard)',
    '  decide      Record 3-stage attestation (drafter -> reviewer -> legal_approver)',
    '  stale-check Detect changed HTML sources and invalidate stale derived artifacts',
    '  verify-log  Verify tamper-evident SHA-256 hash chain in audit_log.jsonl',
    '  render      Regenerate REVIEW_QUEUE.html and CMS_PUBLISH_MANIFEST.csv from queue_state.json',
    '  status      Print queue counts and connector boundary summary',
    '',
    'Options:',
    '  --root <dir>        Workspace directory (default: cwd)',
    '  --dry-run           Preview ingest without modifying state or artifacts',
    '  --json              Emit machine-readable JSON output',
    '  --id <doc-id>       Queue item ID (for decide / stale-check)',
    '  --stage <val>       drafter | reviewer | legal_approver (default: reviewer)',
    '  --decision <val>    approved | rejected | needs_rework (for decide)',
    '  --reviewer <name>   Reviewer full name (for decide)',
    '  --role <role>       Reviewer role (defaults to stage)',
    '  --notes <text>      Review notes / rationale (for decide)',
    '',
    'Connector Boundary:',
    '  Offline today: ' + Queue.CONNECTOR_BOUNDARY.offlineToday.join('; '),
    '  Requires credentials later: ' + Queue.CONNECTOR_BOUNDARY.requiresCredentialsLater.join('; '),
    '',
    Queue.ADVISORY_DISCLAIMER,
  ].join('\n'));
}

function emit(payload, asJson, textLines) {
  if (asJson) console.log(JSON.stringify(payload, null, 2));
  else console.log(textLines.join('\n'));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.command) {
    printHelp();
    process.exit(opts.help ? 0 : 1);
  }
  const rootDir = path.resolve(opts.root);

  if (opts.command === 'init') {
    const res = Queue.initWorkspace(rootDir);
    emit(
      { ok: true, command: 'init', rootDir: res.rootDir, dirs: Queue.WORKSPACE_DIRS, counts: res.counts },
      opts.json,
      [
        `Initialized Day-2 intake workspace at: ${res.rootDir}`,
        `Folders: ${Queue.WORKSPACE_DIRS.join(', ')}`,
        `Queue items: ${res.counts.total}`,
      ]
    );
    return;
  }

  if (opts.command === 'ingest') {
    const res = await Queue.scanAndIngest(rootDir, { dryRun: opts.dryRun });
    emit(
      {
        ok: true,
        command: 'ingest',
        dryRun: res.dryRun,
        ingestedCount: res.ingested.length,
        duplicateCount: res.duplicates.length,
        skippedCount: res.skipped.length,
        rejectedCount: res.rejected.length,
        ingested: res.ingested.map((it) => ({ id: it.id, sourceRelPath: it.sourceRelPath, triageTier: it.triageTier, qualityGate: it.qualityGate })),
        duplicates: res.duplicates,
        skipped: res.skipped,
        rejected: res.rejected,
        counts: res.counts,
      },
      opts.json,
      [
        `Ingest ${res.dryRun ? '(dry run) ' : ''}complete for ${res.rootDir}`,
        `Ingested: ${res.ingested.length} | Duplicates skipped: ${res.duplicates.length} | Unsupported skipped: ${res.skipped.length} | Rejected: ${res.rejected.length}`,
        `Totals: ${JSON.stringify(res.counts)}`,
      ]
    );
    return;
  }

  if (opts.command === 'decide') {
    const res = Queue.recordReviewDecision(rootDir, {
      id: opts.id,
      stage: opts.stage,
      decision: opts.decision,
      reviewer: opts.reviewer,
      role: opts.role,
      notes: opts.notes,
    });
    emit(
      {
        ok: true,
        command: 'decide',
        id: res.item.id,
        stage: opts.stage,
        decision: res.item.decision,
        qualityGate: res.item.qualityGate,
        reviewer: res.item.reviewer,
        reviewedAt: res.item.reviewedAt,
        decisionRecordPath: res.decisionRecordPath,
        counts: res.counts,
      },
      opts.json,
      [
        `Recorded ${opts.stage}:${res.item.decision} for ${res.item.id} -> ${res.item.qualityGate}`,
        `Actor: ${res.item.reviewer} (${res.item.role}) @ ${res.item.reviewedAt}`,
        `Record: ${res.decisionRecordPath}`,
      ]
    );
    return;
  }

  if (opts.command === 'stale-check') {
    const res = Queue.detectAndInvalidateStaleArtifacts(rootDir, opts.id || null);
    emit(
      { ok: true, command: 'stale-check', rootDir, invalidated: res.invalidated, counts: res.counts },
      opts.json,
      [`Stale check complete: ${res.invalidated.length} item(s) invalidated.`]
    );
    return;
  }

  if (opts.command === 'verify-log') {
    const res = Queue.verifyAuditLogChain(rootDir);
    emit(
      { ok: res.valid, command: 'verify-log', rootDir, ...res },
      opts.json,
      [res.valid ? `Audit log chain valid (${res.count} entries).` : `Audit log chain BROKEN at seq ${res.brokenAtSeq}: ${res.reason}`]
    );
    if (!res.valid) process.exit(1);
    return;
  }

  if (opts.command === 'render') {
    const state = Queue.loadState(rootDir);
    Queue.writeQueueArtifacts(rootDir, state);
    emit(
      { ok: true, command: 'render', rootDir, totalItems: state.items.length },
      opts.json,
      [`Rendered REVIEW_QUEUE.html and CMS_PUBLISH_MANIFEST.csv (${state.items.length} item(s)) in ${rootDir}`]
    );
    return;
  }

  if (opts.command === 'status') {
    const state = Queue.loadState(rootDir);
    const counts = state.items.reduce((acc, it) => {
      acc.total += 1;
      acc[it.qualityGate] = (acc[it.qualityGate] || 0) + 1;
      return acc;
    }, { total: 0 });
    emit(
      {
        ok: true,
        command: 'status',
        rootDir,
        updatedAt: state.updatedAt,
        counts,
        auditLogChain: Queue.verifyAuditLogChain(rootDir),
        connectorBoundary: Queue.CONNECTOR_BOUNDARY,
        disclaimer: Queue.ADVISORY_DISCLAIMER,
      },
      opts.json,
      [
        `Day-2 Intake Queue Status (${rootDir})`,
        `Updated: ${state.updatedAt} | Counts: ${JSON.stringify(counts)}`,
        `Offline today: ${Queue.CONNECTOR_BOUNDARY.offlineToday.length} capabilities`,
        `Requires credentials later: ${Queue.CONNECTOR_BOUNDARY.requiresCredentialsLater.join(' | ')}`,
      ]
    );
    return;
  }

  throw new Error(`Unknown command: ${opts.command}`);
}

main().catch((err) => {
  console.error(err && err.message ? err.message : String(err));
  process.exit(1);
});
