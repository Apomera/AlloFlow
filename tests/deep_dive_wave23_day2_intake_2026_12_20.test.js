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
const CLI_PATH = path.join(REPO_ROOT, 'dev-tools/day2_intake_cli.cjs');
const DROP_RUN_PATH = path.join(REPO_ROOT, 'dev-tools/day2_drop_run.cjs');

let tmpRoot = '';

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

beforeEach(() => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-day2-intake-'));
});

afterEach(() => {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
});

describe('Wave 23: Day-2 Intake Queue, 3-Stage Sign-Off & Turnkey Runner', () => {
  it('initializes workspace directories and baseline artifacts', () => {
    const res = Queue.initWorkspace(tmpRoot);
    for (const dir of Queue.WORKSPACE_DIRS) {
      expect(fs.statSync(path.join(tmpRoot, dir)).isDirectory()).toBe(true);
    }
    expect(fs.existsSync(path.join(tmpRoot, 'queue_state.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpRoot, 'REVIEW_QUEUE.html'))).toBe(true);
    expect(fs.existsSync(path.join(tmpRoot, 'CMS_PUBLISH_MANIFEST.csv'))).toBe(true);
    expect(res.counts.total).toBe(0);
  });

  it('deduplicates identical SHA-256 drops, caps auto-approve fail-closed, and honors dry-run', async () => {
    Queue.initWorkspace(tmpRoot);
    const body = '<!doctype html><html lang="en"><body><h1>2026-27 Family Handbook</h1><p>Active guide.</p></body></html>';
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'handbook_a.html'), body, 'utf8');
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'handbook_dup.html'), body, 'utf8');
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'ignore.exe'), 'nope', 'utf8');

    const dry = await Queue.scanAndIngest(tmpRoot, { dryRun: true });
    expect(dry.ingested).toHaveLength(1);
    expect(dry.duplicates).toHaveLength(1);
    expect(dry.skipped).toHaveLength(1);
    expect(Queue.loadState(tmpRoot).items).toHaveLength(0);

    const live = await Queue.scanAndIngest(tmpRoot, {
      processor: async () => ({ qualityGate: 'APPROVED_FOR_PUBLISH', reasons: ['attempted_auto_approve'] }),
    });
    expect(live.ingested).toHaveLength(1);
    expect(live.ingested[0].triageTier).toBe('T1_ACTIVE_VITAL');
    expect(live.ingested[0].qualityGate).toBe('NEEDS_HUMAN_QA');
    expect(live.ingested[0].needsHumanReview).toBe(true);
    expect(live.ingested[0].complianceClaim).toBe(false);
    expect(Queue.loadState(tmpRoot).items).toHaveLength(1);
  });

  it('rejects path traversal, file:// URIs, absolute paths, and symlinks', async () => {
    Queue.initWorkspace(tmpRoot);
    expect(() => Queue.validateSafeRelativePath('../secret.pdf')).toThrow(/traversal/i);
    expect(() => Queue.validateSafeRelativePath('file:///etc/passwd')).toThrow(/file:/i);
    expect(() => Queue.validateSafeRelativePath('file:/etc/passwd')).toThrow(/file:/i);
    expect(() => Queue.validateSafeRelativePath('C:secret.pdf')).toThrow(/drive-relative/i);
    expect(() => Queue.validateSafeRelativePath('  /abs/path.pdf')).toThrow(/absolute/i);
    expect(() => Queue.validateSafeRelativePath('/abs/path.pdf')).toThrow(/absolute/i);
    expect(() => Queue.validateSafeRelativePath('a\0b.pdf')).toThrow(/NUL/i);

    const outsideDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-outside-'));
    try {
      const outsidePdf = path.join(outsideDir, 'outside.pdf');
      fs.writeFileSync(outsidePdf, '%PDF-1.4\n%%EOF\n', 'latin1');
      let symlinkCreated = false;
      try {
        fs.symlinkSync(outsidePdf, path.join(tmpRoot, 'inbox', 'link_escape.pdf'));
        symlinkCreated = true;
      } catch (_) {
        // Non-elevated Windows accounts may disallow file symlinks.
      }
      const res = await Queue.scanAndIngest(tmpRoot, { validatePaths: ['../outside.pdf', 'file:///tmp/x.pdf'] });
      expect(res.rejected.length).toBeGreaterThanOrEqual(2);
      if (symlinkCreated) {
        expect(res.rejected.some((r) => r.reason === 'symlink_rejected')).toBe(true);
        expect(res.ingested).toHaveLength(0);
      }
    } finally {
      fs.rmSync(outsideDir, { recursive: true, force: true });
    }
  });

  it('enforces fail-closed gates and 3-stage role progression (drafter -> reviewer -> legal_approver)', async () => {
    Queue.initWorkspace(tmpRoot);
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'legacy_scan_2026.pdf'), '%PDF-1.4\n<< /Subtype /Image >>\n%%EOF\n', 'latin1');
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'flyer_garbled_2026.pdf'), '%PDF-1.4\n<< /Type /Font >> BT (hi) Tj ET\n%%EOF\n', 'latin1');
    fs.writeFileSync(path.join(tmpRoot, 'inbox', '=CMD_test.md'), '# Active Policy\nBody text.\n', 'utf8');

    const res = await Queue.scanAndIngest(tmpRoot);
    const byName = Object.fromEntries(res.ingested.map((it) => [it.sourceRelPath, it]));
    expect(byName['legacy_scan_2026.pdf'].qualityGate).toBe('OCR_PENDING');
    expect(byName['flyer_garbled_2026.pdf'].qualityGate).toBe('REQUIRES_RE_EXTRACTION');

    const id = byName['=CMD_test.md'].id;
    const ocrId = byName['legacy_scan_2026.pdf'].id;

    // Cannot skip drafter or reviewer
    expect(() => Queue.recordReviewDecision(tmpRoot, { id, stage: 'reviewer', decision: 'approved', reviewer: 'R' })).toThrow(/drafter approval/i);
    expect(() => Queue.recordReviewDecision(tmpRoot, { id, stage: 'legal_approver', decision: 'approved', reviewer: 'L' })).toThrow(/drafter stage/i);
    // Cannot legally approve OCR_PENDING even after drafter approval
    Queue.recordReviewDecision(tmpRoot, { id: ocrId, stage: 'drafter', decision: 'approved', reviewer: 'D' });
    expect(() => Queue.recordReviewDecision(tmpRoot, { id: ocrId, stage: 'reviewer', decision: 'approved', reviewer: 'R' })).toThrow(/OCR_PENDING/i);

    // Valid 3-stage progression
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'drafter', decision: 'approved', reviewer: 'Alex Draft', role: 'Comms', nowIso: '2026-12-20T10:00:00.000Z' });
    expect(Queue.loadState(tmpRoot).items.find((i) => i.id === id).qualityGate).toBe('NEEDS_HUMAN_QA');
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'reviewer', decision: 'approved', reviewer: 'Jane Doe', role: 'AT Specialist', nowIso: '2026-12-20T11:00:00.000Z' });
    expect(Queue.loadState(tmpRoot).items.find((i) => i.id === id).qualityGate).toBe('NEEDS_LEGAL_APPROVAL');
    const dec = Queue.recordReviewDecision(tmpRoot, {
      id,
      stage: 'legal_approver',
      decision: 'approved',
      reviewer: 'Morgan Patel',
      role: 'Counsel',
      notes: "+1+1 checked with NVDA <script>alert('xss')</script>",
      nowIso: '2026-12-20T12:00:00.000Z',
    });

    expect(dec.item.qualityGate).toBe('APPROVED_FOR_PUBLISH');
    expect(dec.item.complianceClaim).toBe(false);
    expect(fs.existsSync(path.join(tmpRoot, 'inbox', '=CMD_test.md'))).toBe(true);
    expect(fs.existsSync(dec.decisionRecordPath)).toBe(true);

    // Formula-safe CSV + XSS escaping + CSP + noindex + focus ring + disclaimer + idempotency
    const csv = fs.readFileSync(path.join(tmpRoot, 'CMS_PUBLISH_MANIFEST.csv'), 'utf8');
    expect(csv).toContain("\"'=CMD_test.md\"");
    expect(csv).toContain("\"'+1+1 checked with NVDA");
    expect(Queue.csvEscape('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(Queue.csvEscape('  @CMD()')).toBe('"\'  @CMD()"');
    expect(Queue.csvEscape('\t-1')).toBe('"\'\t-1"');
    expect(Queue.csvEscape('\n=CMD()')).toBe('"\'\n=CMD()"');
    expect(Queue.csvEscape('\f+1')).toBe('"\'\f+1"');
    expect(Queue.csvEscape('\v-1')).toBe('"\'\v-1"');

    // Prototype-key badge safety & missing fileType guard
    const protoHtml = Queue.renderReviewQueueHtml({
      schema: Queue.SCHEMA_VERSION,
      updatedAt: '2026-12-20T00:00:00.000Z',
      items: [{ id: 'x', title: 'Proto', sourceRelPath: 'a.md', fileType: undefined, sha256: 'abc', bytes: 1, triageTier: 'T3_ACTIVE_LONG_TAIL', qualityGate: 'constructor', reasons: [] }],
    });
    expect(protoHtml).toContain('class="badge badge-info">constructor</span>');

    const html1 = fs.readFileSync(path.join(tmpRoot, 'REVIEW_QUEUE.html'), 'utf8');
    const html2 = Queue.renderReviewQueueHtml(Queue.loadState(tmpRoot));
    expect(html1).toBe(html2);
    expect(html1).not.toContain("<script>alert('xss')</script>");
    expect(html1).toContain('&lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;');
    expect(html1).toContain("default-src 'none'");
    expect(html1).toContain('noindex, nofollow');
    expect(html1).toContain('prefers-reduced-motion');
    expect(html1).toContain('#0b57d0');
    expect(html1).toContain('Automated checks never certify conformance');
    expect(html1).toContain('<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to review queue</a></nav>');
    expect(html1).toContain('class="table-wrap" data-scroll-label="Day-2 intake review queue table"');
    expect(html1).not.toMatch(/<div[^>]*class="table-wrap"[^>]*tabindex="0"/i);
    expect(html1).toContain('<script data-allo-scroll-tabindex="1">');
  });

  it('invalidates stale derived artifacts, reverts legal approval, and blocks re-approval', async () => {
    Queue.initWorkspace(tmpRoot);
    const htmlPath = path.join(tmpRoot, 'inbox', '2026_notice.html');
    const v1 = '<!doctype html><html lang="en"><body><h1>Notice v1</h1></body></html>';
    fs.writeFileSync(htmlPath, v1, 'utf8');
    const ing = await Queue.scanAndIngest(tmpRoot);
    const id = ing.ingested[0].id;
    const v1Hash = sha256(v1);

    Queue.registerDerivedArtifact(tmpRoot, { id, kind: 'taggedPdf', sourceHtmlSha256: v1Hash, artifactPath: 'drafts/notice.pdf' });
    Queue.registerDerivedArtifact(tmpRoot, { id, kind: 'audioMp3', sourceHtmlSha256: v1Hash, artifactPath: 'drafts/notice.mp3' });
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'drafter', decision: 'approved', reviewer: 'D' });
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'reviewer', decision: 'approved', reviewer: 'R' });
    Queue.recordReviewDecision(tmpRoot, { id, stage: 'legal_approver', decision: 'approved', reviewer: 'L' });
    expect(Queue.loadState(tmpRoot).items[0].qualityGate).toBe('APPROVED_FOR_PUBLISH');

    // Simulate human wording edit in HTML
    const v2 = '<!doctype html><html lang="en"><body><h1>Notice v2 edited</h1></body></html>';
    fs.writeFileSync(htmlPath, v2, 'utf8');
    const inv = Queue.detectAndInvalidateStaleArtifacts(tmpRoot, id);
    expect(inv.invalidated).toHaveLength(1);
    expect(inv.invalidated[0].staleArtifacts).toEqual(['taggedPdf', 'audioMp3']);
    const after = Queue.loadState(tmpRoot).items[0];
    expect(after.qualityGate).toBe('NEEDS_RE_APPROVAL');
    expect(after.signOff.legal_approver.status).toBe('NEEDS_RE_APPROVAL');
    expect(after.derivedArtifacts.taggedPdf.status).toBe('STALE_REGENERATION_REQUIRED');

    // Re-approval blocked until derived artifacts regenerated against v2Hash
    expect(() => Queue.recordReviewDecision(tmpRoot, { id, stage: 'legal_approver', decision: 'approved', reviewer: 'L2' })).toThrow(/stale derived artifact/i);
    const html = fs.readFileSync(path.join(tmpRoot, 'REVIEW_QUEUE.html'), 'utf8');
    const csv = fs.readFileSync(path.join(tmpRoot, 'CMS_PUBLISH_MANIFEST.csv'), 'utf8');
    expect(html).toContain('STALE_REGENERATION_REQUIRED: taggedPdf, audioMp3');
    expect(csv).toContain('NEEDS_RE_APPROVAL');

    // Regenerate both -> legal_approver allowed again
    const v2Hash = sha256(v2);
    Queue.registerDerivedArtifact(tmpRoot, { id, kind: 'taggedPdf', sourceHtmlSha256: v2Hash });
    Queue.registerDerivedArtifact(tmpRoot, { id, kind: 'audioMp3', sourceHtmlSha256: v2Hash });
    const reOk = Queue.recordReviewDecision(tmpRoot, { id, stage: 'legal_approver', decision: 'approved', reviewer: 'L2' });
    expect(reOk.item.qualityGate).toBe('APPROVED_FOR_PUBLISH');
  });

  it('maintains tamper-evident audit_log.jsonl hash chain and redacts privacy_safe_errors.jsonl', async () => {
    Queue.initWorkspace(tmpRoot);
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'secret_student_name_test.html'), '<h1>Public Notice</h1>', 'utf8');
    await Queue.scanAndIngest(tmpRoot, {
      processor: async () => {
        const err = new Error('Failed at C:\\Users\\private\\secret_student_name_test.html https://example.org/token=123');
        err.code = 'E_PARSE_FAIL';
        throw err;
      },
    });

    const errLog = fs.readFileSync(path.join(tmpRoot, Queue.PRIVACY_ERR_FILE), 'utf8').trim();
    const errRec = JSON.parse(errLog);
    expect(Object.keys(errRec).sort()).toEqual(['byteLength', 'errorCode', 'recoverable', 'sha256Prefix', 'stage', 'ts']);
    expect(errLog).not.toContain('secret_student_name');
    expect(errLog).not.toContain('C:\\\\Users');
    expect(errLog).not.toContain('https://');
    expect(errRec.errorCode).toBe('E_PARSE_FAIL');

    expect(Queue.verifyAuditLogChain(tmpRoot).valid).toBe(true);
    // Tamper with audit log line and confirm detection
    const logPath = path.join(tmpRoot, Queue.AUDIT_LOG_FILE);
    const tampered = fs.readFileSync(logPath, 'utf8').replace('"REQUIRES_RE_EXTRACTION"', '"APPROVED_FOR_PUBLISH"');
    fs.writeFileSync(logPath, tampered, 'utf8');
    const check = Queue.verifyAuditLogChain(tmpRoot);
    expect(check.valid).toBe(false);
    expect(check.brokenAtSeq).toBe(1);
    expect(check.reason).toBe('entry_hash_mismatch');
    // Tampered id path traversal guard in recordReviewDecision
    const stTampered = Queue.loadState(tmpRoot);
    stTampered.items[0].id = '../../escape';
    fs.writeFileSync(path.join(tmpRoot, 'queue_state.json'), JSON.stringify(stTampered, null, 2), 'utf8');
    expect(() => Queue.recordReviewDecision(tmpRoot, { id: '../../escape', stage: 'drafter', decision: 'rejected', reviewer: 'X' })).toThrow(/traversal/i);
  });

  it('preserves OCR_PENDING/REQUIRES_RE_EXTRACTION when processor attempts auto-approve', async () => {
    Queue.initWorkspace(tmpRoot);
    fs.writeFileSync(path.join(tmpRoot, 'inbox', 'scan_img.pdf'), '%PDF-1.4\n<< /Subtype /Image >>\n%%EOF\n', 'latin1');
    const res = await Queue.scanAndIngest(tmpRoot, {
      processor: async () => ({ qualityGate: 'APPROVED_FOR_PUBLISH', reasons: ['bad_processor_claim'] }),
    });
    expect(res.ingested[0].qualityGate).toBe('OCR_PENDING');
    expect(res.ingested[0].reasons).toContain('image_only_scan_detected');
    expect(res.ingested[0].reasons).toContain('processor_requested_auto_approve_capped_fail_closed');
  });

  it('runs turnkey day2_drop_run.cjs and 3-stage day2_intake_cli.cjs end-to-end', () => {
    fs.mkdirSync(path.join(tmpRoot, 'inbox'), { recursive: true });
    fs.writeFileSync(path.join(tmpRoot, 'inbox', '2026_parent_notice.md'), '# Parent Notice\nWelcome.\n', 'utf8');

    const dropJson = JSON.parse(execFileSync(process.execPath, [DROP_RUN_PATH, '--root', tmpRoot, '--json'], { encoding: 'utf8' }));
    expect(dropJson.ok).toBe(true);
    expect(dropJson.initializedNow).toBe(true);
    expect(dropJson.ingestedCount).toBe(1);
    expect(dropJson.auditLogValid).toBe(true);
    expect(dropJson.nextSteps.length).toBeGreaterThanOrEqual(1);

    const st0 = JSON.parse(execFileSync(process.execPath, [CLI_PATH, 'status', '--root', tmpRoot, '--json'], { encoding: 'utf8' }));
    const id = Queue.loadState(tmpRoot).items[0].id;
    expect(st0.auditLogChain.valid).toBe(true);

    execFileSync(process.execPath, [CLI_PATH, 'decide', '--root', tmpRoot, '--id', id, '--stage', 'drafter', '--decision', 'approved', '--reviewer', 'A', '--json']);
    execFileSync(process.execPath, [CLI_PATH, 'decide', '--root', tmpRoot, '--id', id, '--stage', 'reviewer', '--decision', 'approved', '--reviewer', 'B', '--json']);
    const fin = JSON.parse(execFileSync(process.execPath, [CLI_PATH, 'decide', '--root', tmpRoot, '--id', id, '--stage', 'legal_approver', '--decision', 'approved', '--reviewer', 'C', '--json'], { encoding: 'utf8' }));
    expect(fin.qualityGate).toBe('APPROVED_FOR_PUBLISH');

    const ver = JSON.parse(execFileSync(process.execPath, [CLI_PATH, 'verify-log', '--root', tmpRoot, '--json'], { encoding: 'utf8' }));
    expect(ver.valid).toBe(true);
    expect(ver.count).toBe(4);
  });
});
