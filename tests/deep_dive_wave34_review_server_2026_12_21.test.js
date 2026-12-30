import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const {
  createReviewServer,
  scanHtmlImgTags,
  replaceImgAltInHtml,
} = require('../dev-tools/day2_review_server.cjs');

const tempDirs = [];
const activeServers = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w34-srv-'));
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
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try {
          json = JSON.parse(text);
        } catch (_) {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('error', reject);
    if (body != null) req.write(body);
    req.end();
  });
}

afterEach(async () => {
  while (activeServers.length > 0) {
    const srv = activeServers.pop();
    await srv.close();
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Wave 34 Track 1 — Local Day-2 Review Queue Server', () => {
  it('refuses non-loopback bind hosts and rejects malformed Host / CSRF / cross-origin / traversal requests', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);

    expect(() => createReviewServer({ rootDir, host: '0.0.0.0' })).toThrow(/loopback/i);

    const app = createReviewServer({ rootDir, port: 0, host: '127.0.0.1' });
    activeServers.push(app);
    const info = await app.start();

    // Non-loopback Host header (DNS rebinding guard)
    const badHost = await rawHttpRequest({
      url: `${info.url}/api/state`,
      headers: { Host: 'evil.example.com' },
    });
    expect(badHost.status).toBe(403);

    // GET / returns CSP + noindex + embedded CSRF token + zero external CDN references
    const home = await rawHttpRequest({ url: `${info.url}/` });
    expect(home.status).toBe(200);
    expect(home.headers['content-security-policy']).toContain("default-src 'none'");
    expect(home.headers['content-security-policy']).toContain("connect-src 'self'");
    expect(home.headers['x-content-type-options']).toBe('nosniff');
    expect(home.headers['x-frame-options']).toBe('DENY');
    expect(home.headers['x-robots-tag']).toContain('noindex');
    expect(home.text).toContain(info.csrfToken);
    expect(home.text).not.toMatch(/https?:\/\/(?:cdn|fonts|unpkg|jsdelivr)/i);
    expect(home.text).not.toContain('innerHTML');

    // Missing CSRF token rejected
    const noCsrf = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 'doc-000000000000', stage: 'drafter', decision: 'approved', reviewer: 'Alice' }),
    });
    expect(noCsrf.status).toBe(403);

    // Cross-port Origin rejected even with valid CSRF
    const badOrigin = await rawHttpRequest({
      url: `${info.url}/api/remediate`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-AlloFlow-CSRF': info.csrfToken,
        Origin: 'http://127.0.0.1:9999',
      },
      body: JSON.stringify({}),
    });
    expect(badOrigin.status).toBe(403);

    // Wrong CSRF token rejected
    const badCsrf = await rawHttpRequest({
      url: `${info.url}/api/edit-alt`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-AlloFlow-CSRF': 'deadbeef',
      },
      body: JSON.stringify({ id: 'doc-000000000000', imageIndex: 0, newAlt: 'Test' }),
    });
    expect(badCsrf.status).toBe(403);

    // Path traversal rejected on doc id and htmlRelPath
    const travId = await rawHttpRequest({
      url: `${info.url}/api/doc-images?id=../../etc/passwd`,
    });
    expect(travId.status).toBe(400);

    const travPath = await rawHttpRequest({
      url: `${info.url}/api/edit-alt`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-AlloFlow-CSRF': info.csrfToken,
      },
      body: JSON.stringify({
        id: 'doc-123456789abc',
        htmlRelPath: '../../outside.html',
        imageIndex: 0,
        newAlt: 'Attempt escape',
      }),
    });
    expect(travPath.status).toBe(400);

    const fileUriPath = await rawHttpRequest({
      url: `${info.url}/api/edit-alt`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-AlloFlow-CSRF': info.csrfToken,
      },
      body: JSON.stringify({
        id: 'doc-123456789abc',
        htmlRelPath: 'file:///C:/Windows/win.ini',
        imageIndex: 0,
        newAlt: 'Attempt file uri',
      }),
    });
    expect(fileUriPath.status).toBe(400);
  });

  it('skips <script>, <style>, and comments when scanning and escaping <img> alt attributes', () => {
    const sample = [
      '<!doctype html><html><head><style>.x::before{content:"<img src=a>"}</style></head><body>',
      '<!-- <img src="commented.png" alt="ignore"> -->',
      '<script>const fake = \'<img src="fake.png" alt="ignore">\';</script>',
      '<img data-index="0" src="chart.png" title="A > B" alt="Draft extracted visual 1">',
      '<img data-index="1" src="logo.png"/>',
      '</body></html>',
    ].join('\n');
    const imgs = scanHtmlImgTags(sample);
    expect(imgs).toHaveLength(2);
    expect(imgs[0].src).toBe('chart.png');
    expect(imgs[0].isDraftAlt).toBe(true);
    expect(imgs[1].src).toBe('logo.png');
    expect(imgs[1].hasAlt).toBe(false);

    const edited = replaceImgAltInHtml(sample, imgs[0], 'Bar chart &quot;Q1&quot; &lt;2026&gt;');
    expect(edited).toContain('alt="Bar chart &quot;Q1&quot; &lt;2026&gt;"');
    expect(edited).toContain('title="A > B"');
    expect(edited).toContain('<img src="fake.png" alt="ignore">');
  });

  it('runs full live 127.0.0.1 HTTP lifecycle: edit alt -> stale invalidation -> rebuild -> 3-stage sign-off -> valid audit chain', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);

    const initialHtml = [
      '<!doctype html>',
      '<html lang="en">',
      '<head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Budget 2026</title></head>',
      '<body><main><h1>Budget 2026</h1><img data-index="0" src="budget.png" alt="Draft extracted visual 1"></main></body>',
      '</html>',
    ].join('\n');

    fs.writeFileSync(path.join(rootDir, 'inbox', 'budget_2026.html'), initialHtml, 'utf8');
    const ingestRes = await Queue.scanAndIngest(rootDir, { nowIso: '2026-12-21T16:00:00Z' });
    expect(ingestRes.ingested).toHaveLength(1);
    const docId = ingestRes.ingested[0].id;
    const origSha = sha256(initialHtml);

    // Seed derived HTML + taggedPdf + audioMp3 matching initial SHA
    const derivedHtmlRel = `drafts/${docId}.html`;
    const derivedPdfRel = `drafts/${docId}.tagged.pdf`;
    fs.writeFileSync(path.join(rootDir, derivedHtmlRel), initialHtml, 'utf8');
    fs.writeFileSync(path.join(rootDir, derivedPdfRel), '%PDF-1.7 fake', 'utf8');
    Queue.registerDerivedArtifact(rootDir, {
      id: docId,
      kind: 'html',
      artifactPath: derivedHtmlRel,
      artifactSha256: origSha,
      sourceHtmlSha256: origSha,
      nowIso: '2026-12-21T16:01:00Z',
    });
    Queue.registerDerivedArtifact(rootDir, {
      id: docId,
      kind: 'taggedPdf',
      artifactPath: derivedPdfRel,
      artifactSha256: sha256('%PDF-1.7 fake'),
      sourceHtmlSha256: origSha,
      nowIso: '2026-12-21T16:01:00Z',
    });

    // Injectable runner rebuilds taggedPdf + preserves edited drafts/<id>.html
    const app = createReviewServer({
      rootDir,
      port: 0,
      host: '127.0.0.1',
      runner: async (item, ctx) => {
        const currentHtmlPath = path.join(ctx.absRoot, `drafts/${item.id}.html`);
        const currentHtml = fs.readFileSync(currentHtmlPath, 'utf8');
        const currentHtmlSha = sha256(currentHtml);
        const pdfBytes = `%PDF-1.7 rebuilt for ${currentHtmlSha.slice(0, 8)}`;
        fs.writeFileSync(path.join(ctx.absRoot, `drafts/${item.id}.tagged.pdf`), pdfBytes, 'utf8');
        return {
          qualityGate: 'READY_FOR_HUMAN_QA',
          htmlSha256: currentHtmlSha,
          artifacts: [
            {
              kind: 'taggedPdf',
              artifactPath: `drafts/${item.id}.tagged.pdf`,
              artifactSha256: sha256(pdfBytes),
              sourceHtmlSha256: currentHtmlSha,
            },
          ],
          reasons: ['rebuilt_after_alt_edit'],
        };
      },
    });
    activeServers.push(app);
    const info = await app.start();
    const csrfHeaders = {
      'Content-Type': 'application/json',
      'X-AlloFlow-CSRF': info.csrfToken,
      Origin: info.url,
    };

    // 1. Inspect initial state & hotspots
    const state1 = await rawHttpRequest({ url: `${info.url}/api/state` });
    expect(state1.status).toBe(200);
    expect(state1.json.hotspotsById[docId].imageCount).toBe(1);
    expect(state1.json.hotspotsById[docId].draftAltCount).toBe(1);
    expect(state1.json.auditChain.valid).toBe(true);

    const imgs1 = await rawHttpRequest({ url: `${info.url}/api/doc-images?id=${encodeURIComponent(docId)}` });
    expect(imgs1.status).toBe(200);
    expect(imgs1.json.images[0].alt).toBe('Draft extracted visual 1');

    // 2. Complete drafter & reviewer early, verify edit invalidates taggedPdf
    const d1 = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ id: docId, stage: 'drafter', decision: 'approved', reviewer: 'Alex' }),
    });
    expect(d1.status).toBe(200);

    const r1 = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ id: docId, stage: 'reviewer', decision: 'approved', reviewer: 'Jordan' }),
    });
    expect(r1.status).toBe(200);
    expect(r1.json.counts.NEEDS_LEGAL_APPROVAL).toBe(1);

    // 3. Inline alt-text edit with quote/angle chars -> safely escaped, inbox untouched, taggedPdf invalidated
    const editRes = await rawHttpRequest({
      url: `${info.url}/api/edit-alt`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({
        id: docId,
        imageIndex: 0,
        newAlt: 'FY26 "General Fund" chart <$1.2M>',
        actor: 'Jordan',
        role: 'reviewer',
        notes: 'Replaced draft placeholder',
      }),
    });
    expect(editRes.status).toBe(200);
    expect(editRes.json.editResult.prevAlt).toBe('Draft extracted visual 1');
    expect(editRes.json.editResult.invalidated).toHaveLength(1);
    expect(editRes.json.editResult.invalidated[0].staleArtifacts).toContain('taggedPdf');
    expect(editRes.json.hotspotsById[docId].draftAltCount).toBe(0);
    expect(editRes.json.hotspotsById[docId].staleArtifacts).toEqual(['taggedPdf']);

    // Verify inbox original was NOT mutated, while derived HTML is safely escaped
    expect(fs.readFileSync(path.join(rootDir, 'inbox', 'budget_2026.html'), 'utf8')).toBe(initialHtml);
    const updatedDerivedHtml = fs.readFileSync(path.join(rootDir, derivedHtmlRel), 'utf8');
    expect(updatedDerivedHtml).toContain('alt="FY26 &quot;General Fund&quot; chart &lt;$1.2M&gt;"');

    // 4. legal_approver is BLOCKED while taggedPdf is stale
    const blockedLegal = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ id: docId, stage: 'legal_approver', decision: 'approved', reviewer: 'Morgan' }),
    });
    expect(blockedLegal.status).toBe(409);
    expect(blockedLegal.json.error).toMatch(/stale/i);

    // 5. Trigger 1-click rebuild via POST /api/remediate
    const remRes = await rawHttpRequest({
      url: `${info.url}/api/remediate`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ ids: [docId], rebuildStale: true }),
    });
    expect(remRes.status).toBe(200);
    expect(remRes.json.hotspotsById[docId].staleCount).toBe(0);
    expect(remRes.json.remediation.processed).toHaveLength(1);
    expect(remRes.json.remediation.processed[0].nextGate).toBe('READY_FOR_HUMAN_QA');

    // 6. Complete legal_approver sign-off -> APPROVED_FOR_PUBLISH & valid audit chain
    const legalOk = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ id: docId, stage: 'legal_approver', decision: 'approved', reviewer: 'Morgan' }),
    });
    expect(legalOk.status).toBe(200);
    expect(legalOk.json.counts.APPROVED_FOR_PUBLISH).toBe(1);

    const chain = Queue.verifyAuditLogChain(rootDir);
    expect(chain.valid).toBe(true);
    expect(chain.count).toBeGreaterThanOrEqual(6);

    const logEntries = fs.readFileSync(path.join(rootDir, Queue.AUDIT_LOG_FILE), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((l) => JSON.parse(l));
    const altEvt = logEntries.find((e) => e.decision === 'ALT_TEXT_EDITED');
    expect(altEvt).toBeTruthy();
    expect(altEvt.contentSha256).toBe(editRes.json.editResult.newHtmlSha256);
    expect(logEntries.some((e) => e.decision === 'STALE_REBUILD_EXECUTED')).toBe(true);
  });

  it('keeps OCR_DRAFT_NEEDS_PROOFREAD blocked from legal_approver until reviewer proofread completes', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const pdfPath = path.join(rootDir, 'inbox', 'scan_2026.pdf');
    fs.writeFileSync(pdfPath, '%PDF-1.4\n%%EOF\n', 'utf8');
    const ingestRes = await Queue.scanAndIngest(rootDir, {
      processor: () => ({ qualityGate: 'OCR_PENDING', reasons: ['image_only_pdf'] }),
    });
    const docId = ingestRes.ingested[0].id;

    // Move to OCR_DRAFT_NEEDS_PROOFREAD via remediateQueuedItems
    await Queue.remediateQueuedItems(rootDir, {
      allowLocalOcr: true,
      ocrRunner: async () => ({
        ok: true,
        qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD',
        html: '<!doctype html><html lang="en"><body><main><p>Draft OCR text</p></main></body></html>',
        reasons: ['local_tesseract_draft'],
      }),
    });

    const app = createReviewServer({ rootDir, port: 0, host: '127.0.0.1' });
    activeServers.push(app);
    const info = await app.start();
    const csrfHeaders = {
      'Content-Type': 'application/json',
      'X-AlloFlow-CSRF': info.csrfToken,
      Origin: info.url,
    };

    const drafter = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ id: docId, stage: 'drafter', decision: 'approved', reviewer: 'Alex' }),
    });
    expect(drafter.status).toBe(200);
    expect(drafter.json.counts.OCR_DRAFT_NEEDS_PROOFREAD).toBe(1);

    // Legal approver must be blocked while OCR_DRAFT_NEEDS_PROOFREAD
    const blocked = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ id: docId, stage: 'legal_approver', decision: 'approved', reviewer: 'Morgan' }),
    });
    expect(blocked.status).toBe(409);

    // Human reviewer proofread advances to NEEDS_LEGAL_APPROVAL
    const reviewer = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ id: docId, stage: 'reviewer', decision: 'approved', reviewer: 'Jordan' }),
    });
    expect(reviewer.status).toBe(200);
    expect(reviewer.json.counts.NEEDS_LEGAL_APPROVAL).toBe(1);

    expect(Queue.verifyAuditLogChain(rootDir).valid).toBe(true);
  });
});
