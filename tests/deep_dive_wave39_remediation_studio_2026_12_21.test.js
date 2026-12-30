import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const CmsAdapters = require('../desktop/mcp/cms_adapters.cjs');
const Workbench = require('../desktop/mcp/review_workbench_builder.cjs');
const {
  createReviewServer,
  REVIEWER_ROLES,
  RUBRIC_KEYS,
  validateUploadBuffer,
} = require('../dev-tools/day2_review_server.cjs');

const tempDirs = [];
const activeServers = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w39-studio-'));
  tempDirs.push(dir);
  return dir;
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function rawHttpRequest({ url, method = 'GET', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = http.request({
      hostname: parsed.hostname,
      port: parsed.port,
      path: `${parsed.pathname}${parsed.search}`,
      method,
      headers,
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        const text = buf.toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_) {}
        resolve({ status: res.statusCode, headers: res.headers, text, buf, json });
      });
    });
    req.on('error', reject);
    if (body != null) req.write(body);
    req.end();
  });
}

afterEach(async () => {
  while (activeServers.length > 0) await activeServers.pop().close();
  while (tempDirs.length > 0) fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
});

describe('Wave 39 Track 39A — Unified Zero-Terminal Remediation Studio', () => {
  it('validates upload extensions, traversal names, magic bytes, 25 MiB cap, and accepts PDF + multipart HTML', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const app = createReviewServer({ rootDir, port: 0, host: '127.0.0.1' });
    activeServers.push(app);
    const info = await app.start();
    const csrf = { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': info.csrfToken, Origin: info.url };

    // Unit check: 25 MiB + 1 byte rejected
    expect(() => validateUploadBuffer('.pdf', Buffer.alloc(25 * 1024 * 1024 + 1, 0x25))).toThrow(/exceeds/i);

    // No CSRF
    const noCsrf = await rawHttpRequest({
      url: `${info.url}/api/upload`, method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: 'a.pdf', contentBase64: Buffer.from('%PDF-1.4\n%%EOF\n').toString('base64') }),
    });
    expect(noCsrf.status).toBe(403);

    // Unsupported extension
    const badExt = await rawHttpRequest({
      url: `${info.url}/api/upload`, method: 'POST', headers: csrf,
      body: JSON.stringify({ filename: 'evil.svg', contentBase64: Buffer.from('<svg></svg>').toString('base64') }),
    });
    expect(badExt.status).toBe(400);

    // Path traversal filename
    const trav = await rawHttpRequest({
      url: `${info.url}/api/upload`, method: 'POST', headers: csrf,
      body: JSON.stringify({ filename: '../escape.pdf', contentBase64: Buffer.from('%PDF-1.4\n%%EOF\n').toString('base64') }),
    });
    expect(trav.status).toBe(400);

    // Magic-byte mismatch for PDF
    const fakePdf = await rawHttpRequest({
      url: `${info.url}/api/upload`, method: 'POST', headers: csrf,
      body: JSON.stringify({ filename: 'fake.pdf', contentBase64: Buffer.from('NOT_A_PDF').toString('base64') }),
    });
    expect(fakePdf.status).toBe(400);
    expect(fakePdf.json.code).toBe('MAGIC_BYTE_MISMATCH');

    // Magic-byte mismatch for DOCX
    const fakeDocx = await rawHttpRequest({
      url: `${info.url}/api/upload`, method: 'POST', headers: csrf,
      body: JSON.stringify({ filename: 'fake.docx', contentBase64: Buffer.from('PLAIN_TEXT').toString('base64') }),
    });
    expect(fakeDocx.status).toBe(400);

    // Valid PDF upload via JSON base64
    const pdfBuf = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF\n', 'latin1');
    const okPdf = await rawHttpRequest({
      url: `${info.url}/api/upload`, method: 'POST', headers: csrf,
      body: JSON.stringify({ filename: 'School Board Notice.pdf', contentBase64: pdfBuf.toString('base64') }),
    });
    expect(okPdf.status).toBe(200);
    expect(okPdf.json.uploaded.relPath).toMatch(/^inbox\/School_Board_Notice\.pdf$/);
    expect(okPdf.json.ingestResult.ingested).toHaveLength(1);

    // Valid HTML upload via multipart/form-data
    const boundary = '----AlloFlowTestBoundary';
    const htmlPayload = '<!doctype html><html lang="en"><head><title>Flyer</title></head><body><main><h1>Flyer</h1><p>Hello</p></main></body></html>';
    const mpBody = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="flyer.html"\r\nContent-Type: text/html\r\n\r\n${htmlPayload}\r\n--${boundary}--\r\n`,
      'utf8'
    );
    const okHtml = await rawHttpRequest({
      url: `${info.url}/api/upload`, method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'X-AlloFlow-CSRF': info.csrfToken,
        Origin: info.url,
        'Content-Length': mpBody.length,
      },
      body: mpBody,
    });
    expect(okHtml.status).toBe(200);
    expect(okHtml.json.uploaded.filename).toBe('flyer.html');
    expect(okHtml.json.counts.total).toBe(2);
  });

  it('streams live SSE events, serves confined preview files, applies 18-op HTML edits, persists rubric & batch-approves only quick_pass_2m', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);

    const htmlDoc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Original Title</title></head><body><main><h1>Heading One</h1><p>Body paragraph text.</p></main></body></html>';
    fs.writeFileSync(path.join(rootDir, 'inbox', 'quick_doc.html'), htmlDoc, 'utf8');
    fs.writeFileSync(path.join(rootDir, 'inbox', 'risky_doc.html'), htmlDoc.replace('Original Title', 'Risky Title'), 'utf8');
    const ingest = await Queue.scanAndIngest(rootDir, { nowIso: '2026-12-21T18:00:00Z' });
    const quickId = ingest.ingested.find((d) => d.title.includes('quick')).id;
    const riskyId = ingest.ingested.find((d) => d.title.includes('risky')).id;

    // Force quickId = quick_pass_2m & riskyId = full_at_15m + OCR_DRAFT_NEEDS_PROOFREAD
    const st = Queue.loadState(rootDir);
    const qIt = st.items.find((x) => x.id === quickId);
    qIt.reviewTier = 'quick_pass_2m';
    qIt.riskScore = 0.5;
    qIt.derivedArtifacts = {
      html: { path: `drafts/${quickId}.html`, sha256: sha256(htmlDoc), sourceHtmlSha256: sha256(htmlDoc), status: 'CURRENT' },
      taggedPdf: { path: `drafts/${quickId}.tagged.pdf`, sha256: sha256('%PDF-1.7'), sourceHtmlSha256: sha256(htmlDoc), status: 'CURRENT' },
    };
    fs.writeFileSync(path.join(rootDir, `drafts/${quickId}.html`), htmlDoc, 'utf8');
    fs.writeFileSync(path.join(rootDir, `drafts/${quickId}.tagged.pdf`), '%PDF-1.7', 'utf8');
    const rIt = st.items.find((x) => x.id === riskyId);
    rIt.reviewTier = 'full_at_15m';
    rIt.riskScore = 3.2;
    rIt.qualityGate = 'OCR_DRAFT_NEEDS_PROOFREAD';
    Queue.writeQueueArtifacts(rootDir, st);

    const app = createReviewServer({ rootDir, port: 0, host: '127.0.0.1' });
    activeServers.push(app);
    const info = await app.start();
    const csrf = { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': info.csrfToken, Origin: info.url };

    // 1. Live SSE stream
    const sseChunks = [];
    const sseReq = await new Promise((resolve, reject) => {
      const parsed = new URL(`${info.url}/api/events`);
      const req = http.get({ hostname: parsed.hostname, port: parsed.port, path: parsed.pathname }, (res) => {
        expect(res.headers['content-type']).toContain('text/event-stream');
        res.on('data', (c) => {
          sseChunks.push(c.toString('utf8'));
          if (sseChunks.join('').includes('event: ready')) resolve(req);
        });
      });
      req.on('error', reject);
    });
    app.emitSse('remediate_stage', { stage: 'pdf_ua2' });
    await new Promise((r) => setTimeout(r, 40));
    sseReq.destroy();
    expect(sseChunks.join('')).toContain('event: remediate_stage');
    expect(sseChunks.join('')).toContain('pdf_ua2');

    // 2. Confined preview routes + traversal rejection
    const remPrev = await rawHttpRequest({ url: `${info.url}/api/file/${encodeURIComponent(quickId)}/remediated` });
    expect(remPrev.status).toBe(200);
    expect(remPrev.headers['content-security-policy']).toContain("frame-ancestors 'self'");
    expect(remPrev.headers['x-content-type-options']).toBe('nosniff');
    expect(remPrev.text).toContain('Heading One');

    const badPrev = await rawHttpRequest({ url: `${info.url}/api/file/..%2F..%2Fsecret/source` });
    expect(badPrev.status).toBe(400);

    // 3. Outline + 18-op HTML editor (invalidates taggedPdf + rejects unknown op)
    const badOp = await rawHttpRequest({
      url: `${info.url}/api/html-ops`, method: 'POST', headers: csrf,
      body: JSON.stringify({ id: quickId, operations: [{ op: 'rewrite_prose', id: 'e1' }] }),
    });
    expect(badOp.status).toBe(400);

    const badKey = await rawHttpRequest({
      url: `${info.url}/api/html-ops`, method: 'POST', headers: csrf,
      body: JSON.stringify({ id: quickId, operations: [{ op: 'set_title', text: 'Ok', extra: true }] }),
    });
    expect(badKey.status).toBe(400);

    const outlineRes = await rawHttpRequest({ url: `${info.url}/api/doc-outline?id=${encodeURIComponent(quickId)}` });
    expect(outlineRes.status).toBe(200);
    const h1Item = outlineRes.json.outline.items.find((x) => x.kind === 'heading');
    expect(h1Item).toBeTruthy();

    const opsRes = await rawHttpRequest({
      url: `${info.url}/api/html-ops`, method: 'POST', headers: csrf,
      body: JSON.stringify({
        id: quickId,
        actor: 'Jordan',
        role: 'at_specialist',
        operations: [
          { op: 'set_title', text: 'Updated Accessible Title' },
          { op: 'set_heading_level', id: h1Item.id, level: 2 },
        ],
      }),
    });
    expect(opsRes.status).toBe(200);
    expect(opsRes.json.editResult.applied).toBe(2);
    expect(opsRes.json.editResult.invalidated[0].staleArtifacts).toContain('taggedPdf');
    expect(fs.readFileSync(path.join(rootDir, 'inbox', 'quick_doc.html'), 'utf8')).toContain('Original Title');
    expect(fs.readFileSync(path.join(rootDir, `drafts/${quickId}.html`), 'utf8')).toContain('Updated Accessible Title');

    // Clear stale flag cleanly so batch approve can run
    const st2 = Queue.loadState(rootDir);
    const q2 = st2.items.find((x) => x.id === quickId);
    q2.derivedArtifacts.taggedPdf.status = 'CURRENT';
    q2.hasStaleArtifacts = false;
    Queue.writeQueueArtifacts(rootDir, st2);

    // 4. Incomplete rubric rejected on batch-decision
    const badBatch = await rawHttpRequest({
      url: `${info.url}/api/batch-decision`, method: 'POST', headers: csrf,
      body: JSON.stringify({
        ids: [quickId], stage: 'drafter', decision: 'approved', reviewer: 'Sam', reviewerRole: 'comms_lead',
        rubric: { readingOrder: true },
      }),
    });
    expect(badBatch.status).toBe(400);

    // 5. Batch approve approves quick_pass_2m and SKIPS OCR_DRAFT_NEEDS_PROOFREAD / full_at_15m
    const fullRubric = Object.fromEntries(RUBRIC_KEYS.map((k) => [k, true]));
    const batchRes = await rawHttpRequest({
      url: `${info.url}/api/batch-decision`, method: 'POST', headers: csrf,
      body: JSON.stringify({
        ids: [quickId, riskyId], stage: 'drafter', decision: 'approved',
        reviewer: 'Sam', reviewerRole: 'at_specialist', rubric: fullRubric,
      }),
    });
    expect(batchRes.status).toBe(200);
    expect(batchRes.json.applied.map((a) => a.id)).toEqual([quickId]);
    expect(batchRes.json.skipped).toHaveLength(1);
    expect(batchRes.json.skipped[0].reason).toContain('OCR_DRAFT_NEEDS_PROOFREAD');

    // 6. Receipt JSON + HTML
    const recJson = await rawHttpRequest({ url: `${info.url}/api/receipt/${encodeURIComponent(quickId)}?format=json` });
    expect(recJson.status).toBe(200);
    expect(recJson.json.receipt.complianceClaim).toBe(false);
    expect(recJson.json.receipt.rubricCompleted).toBe('5/5');
    expect(recJson.json.receipt.signer.reviewerRole).toBe('at_specialist');
    expect(recJson.json.receipt.auditChainProof.chainValid).toBe(true);
    expect(recJson.json.receipt.receiptTitle).toContain('Not an Automated Compliance Certification');

    const recHtml = await rawHttpRequest({ url: `${info.url}/api/receipt/${encodeURIComponent(quickId)}?format=html` });
    expect(recHtml.status).toBe(200);
    expect(recHtml.headers['cache-control']).toBe('no-store');
    expect(recHtml.text).toContain('Human Verification &amp; Audit Receipt');
  });

  it('wires CMS rollback, Finalsite fuzzy matcher, Spot-Check runner, 5-role workbench parity, and alloflow-review launcher', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const ledgerRel = 'cms_rollback_ledger.jsonl';
    const deployCalls = [];
    const app = createReviewServer({
      rootDir, port: 0, host: '127.0.0.1',
      staticDeployImpl: async (args) => { deployCalls.push(args); return { ok: true, rolledBack: true }; },
    });
    activeServers.push(app);
    const info = await app.start();
    const csrf = { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': info.csrfToken, Origin: info.url };

    // 1. CMS rollback dry-run default + path confinement + live rollback
    const rbTrav = await rawHttpRequest({
      url: `${info.url}/api/cms-rollback`, method: 'POST', headers: csrf,
      body: JSON.stringify({ adapter: 'static-hub', projectName: 'my-proj', deploymentId: 'dep-1234', rollbackLedgerPath: '../../outside.jsonl' }),
    });
    expect(rbTrav.status).toBe(400);

    const rbDry = await rawHttpRequest({
      url: `${info.url}/api/cms-rollback`, method: 'POST', headers: csrf,
      body: JSON.stringify({ adapter: 'static-hub', projectName: 'my-proj', deploymentId: 'dep-1234', rollbackLedgerPath: ledgerRel }),
    });
    expect(rbDry.status).toBe(200);
    expect(rbDry.json.dryRun).toBe(true);
    expect(deployCalls).toHaveLength(0);

    const rbLive = await rawHttpRequest({
      url: `${info.url}/api/cms-rollback`, method: 'POST', headers: csrf,
      body: JSON.stringify({ adapter: 'static-hub', projectName: 'my-proj', deploymentId: 'dep-1234', rollbackLedgerPath: ledgerRel, dryRun: false, apply: true, deployerConfirmed: true }),
    });
    expect(rbLive.status).toBe(200);
    expect(deployCalls).toHaveLength(1);
    expect(CmsAdapters.verifyRollbackLedger(path.join(rootDir, ledgerRel)).valid).toBe(true);

    // 2. Finalsite Day-1 CSV Fuzzy-Matcher
    const fsMatch = await rawHttpRequest({
      url: `${info.url}/api/finalsite-match`, method: 'POST', headers: csrf,
      body: JSON.stringify({
        manifestRows: [{ ID: 'doc-1', Title: 'School Calendar 2026 2027', FileName: 'calendar_26_27.pdf' }],
        finalsiteCsvText: '\uFEFFResource UUID,Title,URL\r\nuuid-1,School Calendar 2026 2027,https://resources.finalsite.net/calendar_26_27.pdf\r\n',
      }),
    });
    expect(fsMatch.status).toBe(200);
    expect(fsMatch.json.summary.highConfidenceCount + fsMatch.json.summary.exactUuidCount).toBe(1);
    expect(typeof fsMatch.json.replacementCsv).toBe('string');

    // 3. Interactive Spot-Check Runner GET + POST
    const scPage = await rawHttpRequest({ url: `${info.url}/spot-check` });
    expect(scPage.status).toBe(200);
    expect(scPage.headers['x-robots-tag']).toContain('noindex');
    expect(scPage.text).not.toContain('innerHTML');

    const scPost = await rawHttpRequest({
      url: `${info.url}/api/spot-check-trial`, method: 'POST', headers: csrf,
      body: JSON.stringify({
        docId: 'doc-hero-112', reviewerId: 'Alex', reviewerRole: 'mmc_native_speaker',
        activeMinutes: 4.5, atTested: 'NVDA 2025 + Chrome', language: 'ar',
        segmentsReviewed: 40, criticalErrors: 0, minorEdits: 2, notes: 'Clean RTL order',
      }),
    });
    expect(scPost.status).toBe(200);
    expect(scPost.json.totalTrials).toBe(1);
    expect(scPost.json.disclosure).toContain('mmc_native_speaker');
    const savedTrials = JSON.parse(fs.readFileSync(path.join(rootDir, 'time_trials.json'), 'utf8'));
    expect(savedTrials.trials).toHaveLength(1);
    expect(Queue.verifyAuditLogChain(rootDir).valid).toBe(true);

    // 4. 5-role parity across review_workbench_builder.cjs & day2_review_server.cjs
    for (const r of REVIEWER_ROLES) {
      expect(Workbench.ROLES.map((x) => x.id)).toContain(r);
    }

    // 5. alloflow-review launcher --help
    const launcherBin = path.resolve(__dirname, '../desktop/mcp/launcher/bin/alloflow-review.cjs');
    const helpOut = execFileSync(process.execPath, [launcherBin, '--help'], { encoding: 'utf8', shell: false });
    expect(helpOut).toContain('alloflow-review');
  });
});
