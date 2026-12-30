import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const DROP_RUN_CLI = path.join(REPO_ROOT, 'dev-tools/day2_drop_run.cjs');

let tmpRoot = '';

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

beforeEach(() => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w29-remediate-'));
});

afterEach(() => {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
});

describe('Wave 29 Phase 2A: Turnkey Day-2 Auto-Remediation & Stale Rebuild', () => {
  it('runs day2_drop_run.cjs --remediate end-to-end (and honors --dry-run without mutating state)', () => {
    const helpOut = execFileSync(process.execPath, [DROP_RUN_CLI, '--help'], { encoding: 'utf8' });
    expect(helpOut).toContain('--remediate');
    expect(helpOut).toContain('--rebuild-stale');
    expect(helpOut).toContain('--allow-local-ocr');

    Queue.initWorkspace(tmpRoot);
    fs.writeFileSync(
      path.join(tmpRoot, 'inbox', 'flyer_2026.html'),
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Flyer</title></head><body><main><h1>P R O C L A M A T I O N</h1><p>Open house.</p></main></body></html>',
      'utf8'
    );
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'memo_2026.md'), '# Memo\n\nActive guidance.', 'utf8');

    // First ingest without remediating, then preview --remediate --dry-run (no mutation).
    execFileSync(process.execPath, [DROP_RUN_CLI, '--root', tmpRoot, '--json'], { encoding: 'utf8' });
    const dryRes = JSON.parse(execFileSync(process.execPath, [DROP_RUN_CLI, '--root', tmpRoot, '--remediate', '--dry-run', '--json'], { encoding: 'utf8' }));
    expect(dryRes.ok).toBe(true);
    expect(dryRes.dryRun).toBe(true);
    expect(dryRes.remediation.plannedCount).toBe(2);
    expect(dryRes.remediation.ran).toBe(false);
    const stateAfterDry = Queue.loadState(tmpRoot);
    expect(stateAfterDry.items.every((it) => !it.derivedArtifacts || !it.derivedArtifacts.html)).toBe(true);

    // Execute real --remediate run.
    const liveRes = JSON.parse(execFileSync(process.execPath, [DROP_RUN_CLI, '--root', tmpRoot, '--remediate', '--json'], { encoding: 'utf8' }));
    expect(liveRes.ok).toBe(true);
    expect(liveRes.remediatedCount).toBe(2);
    expect(liveRes.auditLogValid).toBe(true);

    const state = Queue.loadState(tmpRoot);
    const flyer = state.items.find((it) => it.sourceRelPath === 'flyer_2026.html');
    expect(flyer.qualityGate).toBe('READY_FOR_HUMAN_QA');
    expect(flyer.needsHumanReview).toBe(true);
    expect(flyer.complianceClaim).toBe(false);
    expect(flyer.derivedArtifacts.html.status).toBe('CURRENT');
    const draftHtml = fs.readFileSync(path.join(tmpRoot, flyer.derivedArtifacts.html.path), 'utf8');
    expect(draftHtml).toContain('PROCLAMATION');

    const csv = fs.readFileSync(path.join(tmpRoot, 'CMS_PUBLISH_MANIFEST.csv'), 'utf8');
    expect(csv).toContain('"READY_FOR_HUMAN_QA","NO"');
    const logRaw = fs.readFileSync(path.join(tmpRoot, Queue.AUDIT_LOG_FILE), 'utf8');
    expect(logRaw).toContain('"REMEDIATION_EXECUTED"');
    expect(Queue.verifyAuditLogChain(tmpRoot).valid).toBe(true);
  });

  it('rebuilds stale derived artifacts with fresh hashes and clears stale flags only for regenerated kinds', async () => {
    Queue.initWorkspace(tmpRoot);
    const htmlPath = path.join(tmpRoot, 'inbox', 'policy_2026.html');
    const v1 = '<!doctype html><html lang="en"><body><h1>Policy v1</h1><p>Original.</p></body></html>';
    fs.writeFileSync(htmlPath, v1, 'utf8');
    const ing = await Queue.scanAndIngest(tmpRoot);
    const id = ing.ingested[0].id;
    const h1 = sha256(v1);

    Queue.registerDerivedArtifact(tmpRoot, { id, kind: 'html', artifactPath: `drafts/${id}.html`, artifactSha256: h1, sourceHtmlSha256: h1 });
    Queue.registerDerivedArtifact(tmpRoot, { id, kind: 'taggedPdf', artifactPath: `drafts/${id}.pdf`, artifactSha256: 'a'.repeat(64), sourceHtmlSha256: h1 });
    Queue.registerDerivedArtifact(tmpRoot, { id, kind: 'brf', artifactPath: `drafts/${id}.brf`, artifactSha256: 'b'.repeat(64), sourceHtmlSha256: h1 });

    Queue.recordReviewDecision(tmpRoot, { id, stage: 'drafter', decision: 'approved', reviewer: 'Alice' });
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'reviewer', decision: 'approved', reviewer: 'Bob' });
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'legal_approver', decision: 'approved', reviewer: 'Carol' });

    // Edit source HTML -> triggers stale invalidation & reverts legal approval.
    const v2 = '<!doctype html><html lang="en"><body><h1>Policy v2</h1><p>Edited wording.</p></body></html>';
    fs.writeFileSync(htmlPath, v2, 'utf8');
    const h2 = sha256(v2);
    const staleCheck = Queue.detectAndInvalidateStaleArtifacts(tmpRoot, id);
    expect(staleCheck.invalidated).toHaveLength(1);
    expect(staleCheck.invalidated[0].nextGate).toBe('NEEDS_RE_APPROVAL');

    // Rebuild ONLY taggedPdf (leaving brf stale!) to confirm selective clearing.
    const partial = await Queue.remediateQueuedItems(tmpRoot, {
      ids: [id],
      rebuildStale: true,
      runner: async () => ({
        qualityGate: 'APPROVED_FOR_PUBLISH', // Must be capped fail-closed!
        artifacts: [
          { kind: 'html', artifactPath: `drafts/${id}.html`, artifactSha256: h2, sourceHtmlSha256: h2 },
          { kind: 'taggedPdf', artifactPath: `drafts/${id}.pdf`, artifactSha256: 'c'.repeat(64), sourceHtmlSha256: h2 },
        ],
        reasons: ['partial_stale_rebuild'],
      }),
    });
    expect(partial.processed).toHaveLength(1);
    expect(partial.processed[0].nextGate).toBe('NEEDS_RE_APPROVAL');
    expect(partial.processed[0].remainingStale).toEqual(['brf']);

    // Now rebuild brf too -> clears remaining stale flag cleanly.
    const full = await Queue.remediateQueuedItems(tmpRoot, {
      ids: [id],
      rebuildStale: true,
      runner: async () => ({
        artifacts: [
          { kind: 'brf', artifactPath: `drafts/${id}.brf`, artifactSha256: 'd'.repeat(64), sourceHtmlSha256: h2 },
        ],
        reasons: ['brf_rebuilt'],
      }),
    });
    expect(full.processed[0].remainingStale).toEqual([]);
    expect(full.processed[0].nextGate).toBe('NEEDS_LEGAL_APPROVAL');
    const item = Queue.loadState(tmpRoot).items[0];
    expect(item.hasStaleArtifacts).toBe(false);
    expect(item.derivedArtifacts.taggedPdf.status).toBe('CURRENT');
    expect(item.derivedArtifacts.taggedPdf.sha256).toBe('c'.repeat(64));
    expect(item.derivedArtifacts.brf.status).toBe('CURRENT');
    expect(item.derivedArtifacts.brf.sha256).toBe('d'.repeat(64));

    const logRaw = fs.readFileSync(path.join(tmpRoot, Queue.AUDIT_LOG_FILE), 'utf8');
    expect(logRaw).toContain('"STALE_REBUILD_EXECUTED"');
    expect(Queue.verifyAuditLogChain(tmpRoot).valid).toBe(true);
  });

  it('keeps OCR_PENDING untouched without allowLocalOcr and holds OCR_DRAFT_NEEDS_PROOFREAD blocked until human sign-off', async () => {
    Queue.initWorkspace(tmpRoot);
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'legacy_scan_2026.pdf'), '%PDF-1.4\n<< /Subtype /Image >>\n%%EOF\n', 'latin1');
    const ing = await Queue.scanAndIngest(tmpRoot);
    const id = ing.ingested[0].id;
    expect(ing.ingested[0].qualityGate).toBe('OCR_PENDING');

    let ocrCalled = false;
    const noOcr = await Queue.remediateQueuedItems(tmpRoot, {
      allowLocalOcr: false,
      ocrRunner: async () => { ocrCalled = true; return { ok: true, qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD' }; },
    });
    expect(ocrCalled).toBe(false);
    expect(noOcr.processed).toHaveLength(0);
    expect(noOcr.skipped.some((s) => s.id === id && s.reason === 'ocr_pending_allow_local_ocr_false')).toBe(true);
    expect(Queue.loadState(tmpRoot).items[0].qualityGate).toBe('OCR_PENDING');

    const withOcr = await Queue.remediateQueuedItems(tmpRoot, {
      allowLocalOcr: true,
      ocrRunner: async () => {
        ocrCalled = true;
        return {
          ok: true,
          qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD',
          html: '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>OCR Draft</title></head><body><main><h1>Draft OCR</h1><p>Verified text.</p></main></body></html>',
          reasons: ['ocr_draft_eng_conf_91%_human_proofread_required'],
        };
      },
    });
    expect(ocrCalled).toBe(true);
    expect(withOcr.processed).toHaveLength(1);
    expect(withOcr.processed[0].nextGate).toBe('OCR_DRAFT_NEEDS_PROOFREAD');

    const csv = fs.readFileSync(path.join(tmpRoot, 'CMS_PUBLISH_MANIFEST.csv'), 'utf8');
    expect(csv).toContain('"OCR_DRAFT_NEEDS_PROOFREAD","NO"');
    expect(csv).toContain('human proofreading');
    const html = fs.readFileSync(path.join(tmpRoot, 'REVIEW_QUEUE.html'), 'utf8');
    expect(html).toContain('data-gate="OCR_DRAFT_NEEDS_PROOFREAD"');
    expect(html).toContain('badge-ocr-draft');

    // Drafter approval keeps OCR_DRAFT_NEEDS_PROOFREAD blocked; legal_approver cannot skip ahead.
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'drafter', decision: 'approved', reviewer: 'Dana' });
    expect(Queue.loadState(tmpRoot).items[0].qualityGate).toBe('OCR_DRAFT_NEEDS_PROOFREAD');
    expect(() => Queue.recordReviewDecision(tmpRoot, { id, stage: 'legal_approver', decision: 'approved', reviewer: 'Eli' })).toThrow();

    // After human reviewer proofreads, legal_approver can complete final sign-off.
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'reviewer', decision: 'approved', reviewer: 'Frank' });
    expect(Queue.loadState(tmpRoot).items[0].qualityGate).toBe('NEEDS_LEGAL_APPROVAL');
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'legal_approver', decision: 'approved', reviewer: 'Grace' });
    expect(Queue.loadState(tmpRoot).items[0].qualityGate).toBe('APPROVED_FOR_PUBLISH');

    const chain = Queue.verifyAuditLogChain(tmpRoot);
    expect(chain.valid).toBe(true);
    expect(chain.count).toBeGreaterThanOrEqual(5);
  });
});
