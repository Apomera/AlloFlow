import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const { createReviewServer } = require('../dev-tools/day2_review_server.cjs');

const tempDirs = [];
const activeServers = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w44-studio-'));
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
        try { json = JSON.parse(text); } catch (_) {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('error', reject);
    if (body != null) req.write(body);
    req.end();
  });
}

async function seedHtmlDoc(rootDir) {
  Queue.initWorkspace(rootDir);
  const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Test Flyer</title></head><body><main><h1>Flyer</h1><p>Welcome families.</p><img src="data:image/png;base64,AAAA" alt="Draft extracted visual 1"></main></body></html>';
  fs.writeFileSync(path.join(rootDir, 'inbox', 'flyer.html'), html, 'utf8');
  await Queue.scanAndIngest(rootDir, { enableDecisionModel: false });
  const st = Queue.loadState(rootDir);
  const item = st.items[0];
  return { item, html };
}

afterEach(async () => {
  while (activeServers.length > 0) await activeServers.pop().close();
  while (tempDirs.length > 0) fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
});

describe('Wave 44 Track 44B — Studio Optimistic Locking, Proxy RBAC & Verified Backup', () => {
  it('exposes deterministic revision/ETag and returns 409 Conflict on stale If-Match or expectedRevision', async () => {
    const rootDir = makeTempDir();
    const { item } = await seedHtmlDoc(rootDir);
    const srv = createReviewServer({ rootDir });
    activeServers.push(srv);
    const info = await srv.start();
    const baseHdr = { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': info.csrfToken, Origin: info.url };

    const qRes = await rawHttpRequest({ url: `${info.url}/api/queue` });
    expect(qRes.status).toBe(200);
    const rev1 = qRes.json.state.items[0].revision;
    expect(typeof rev1).toBe('string');
    expect(rev1.length).toBe(16);

    const imgRes = await rawHttpRequest({ url: `${info.url}/api/doc-images?id=${encodeURIComponent(item.id)}` });
    expect(imgRes.status).toBe(200);
    expect(imgRes.headers.etag).toBe(`"${rev1}"`);
    expect(imgRes.json.revision).toBe(rev1);

    // 1. Stale expectedRevision on /api/decision -> 409 without mutating state
    const staleDec = await rawHttpRequest({
      url: `${info.url}/api/decision`,
      method: 'POST',
      headers: baseHdr,
      body: JSON.stringify({ id: item.id, stage: 'drafter', decision: 'approved', reviewer: 'alice', expectedRevision: 'deadbeefdeadbeef' }),
    });
    expect(staleDec.status).toBe(409);
    expect(staleDec.json.error).toBe('revision_conflict');
    expect(staleDec.json.currentRevision).toBe(rev1);
    expect(Queue.loadState(rootDir).items[0].signOff?.drafter).toBeFalsy();

    // 2. Stale If-Match on /api/edit-alt -> 409
    const staleAlt = await rawHttpRequest({
      url: `${info.url}/api/edit-alt`,
      method: 'POST',
      headers: { ...baseHdr, 'If-Match': '"0000000000000000"' },
      body: JSON.stringify({ id: item.id, imageIndex: 0, newAlt: 'Students smiling in hallway', actor: 'alice' }),
    });
    expect(staleAlt.status).toBe(409);
    expect(staleAlt.json.error).toBe('revision_conflict');

    // 3. Matching If-Match on /api/edit-alt -> 200 and advances revision
    const okAlt = await rawHttpRequest({
      url: `${info.url}/api/edit-alt`,
      method: 'POST',
      headers: { ...baseHdr, 'If-Match': `"${rev1}"` },
      body: JSON.stringify({ id: item.id, imageIndex: 0, newAlt: 'Students smiling in hallway', actor: 'alice' }),
    });
    expect(okAlt.status).toBe(200);
    const rev2 = okAlt.json.state.items[0].revision;
    expect(rev2).not.toBe(rev1);

    // 4. Using old rev1 on /api/html-ops now returns 409
    const staleOps = await rawHttpRequest({
      url: `${info.url}/api/html-ops`,
      method: 'POST',
      headers: { ...baseHdr, 'If-Match': `"${rev1}"` },
      body: JSON.stringify({ id: item.id, operations: [{ op: 'set_title', text: 'Updated Flyer' }], actor: 'bob' }),
    });
    expect(staleOps.status).toBe(409);
    expect(staleOps.json.currentRevision).toBe(rev2);
  });

  it('enforces fail-closed opt-in reverse-proxy auth & RBAC with verified identity stamping', async () => {
    const rootDir = makeTempDir();
    const { item } = await seedHtmlDoc(rootDir);

    // Fail-closed 503 when enabled without secret
    const noSecretSrv = createReviewServer({ rootDir, trustProxyAuth: true, proxyAuthSecret: '' });
    activeServers.push(noSecretSrv);
    const nsInfo = await noSecretSrv.start();
    const fail503 = await rawHttpRequest({ url: `${nsInfo.url}/api/queue` });
    expect(fail503.status).toBe(503);
    await noSecretSrv.close();
    activeServers.pop();

    const secret = 's3cr3t-proxy-token-wave44';
    const srv = createReviewServer({ rootDir, trustProxyAuth: true, proxyAuthSecret: secret });
    activeServers.push(srv);
    const info = await srv.start();
    const mkHdr = (role, sec = secret, extra = {}) => ({
      'Content-Type': 'application/json',
      'X-AlloFlow-CSRF': info.csrfToken,
      Origin: info.url,
      'X-AlloFlow-Proxy-Secret': sec,
      'X-Auth-User': 'Dana Rivera',
      'X-Auth-Email': 'dana@example.edu',
      'X-Auth-Role': role,
      ...extra,
    });

    // Wrong secret -> 401
    expect((await rawHttpRequest({ url: `${info.url}/api/queue`, headers: mkHdr('viewer', 'wrong') })).status).toBe(401);

    // Viewer can GET, blocked from POST -> 403
    expect((await rawHttpRequest({ url: `${info.url}/api/queue`, headers: mkHdr('viewer') })).status).toBe(200);
    expect((await rawHttpRequest({
      url: `${info.url}/api/edit-alt`, method: 'POST', headers: mkHdr('viewer'),
      body: JSON.stringify({ id: item.id, imageIndex: 0, newAlt: 'Denied alt' }),
    })).status).toBe(403);

    // Reviewer can edit alt & do drafter sign-off (identity stamped from proxy headers, overriding spoofed actor)
    const revAlt = await rawHttpRequest({
      url: `${info.url}/api/edit-alt`, method: 'POST', headers: mkHdr('reviewer'),
      body: JSON.stringify({ id: item.id, imageIndex: 0, newAlt: 'Verified hallway photo', actor: 'Spoofed Name' }),
    });
    expect(revAlt.status).toBe(200);

    // Reviewer blocked from legal_approver / APPROVED_FOR_PUBLISH / live CMS apply -> 403
    expect((await rawHttpRequest({
      url: `${info.url}/api/decision`, method: 'POST', headers: mkHdr('reviewer'),
      body: JSON.stringify({ id: item.id, stage: 'legal_approver', decision: 'approved', reviewer: 'Spoofed' }),
    })).status).toBe(403);
    expect((await rawHttpRequest({
      url: `${info.url}/api/cms-publish`, method: 'POST', headers: mkHdr('reviewer'),
      body: JSON.stringify({ adapter: 'static-hub', dryRun: false, apply: true }),
    })).status).toBe(403);
    expect((await rawHttpRequest({
      url: `${info.url}/api/site-monitor`, method: 'POST', headers: mkHdr('reviewer'),
      body: JSON.stringify({ mode: 'enqueue', dryRun: false, delta: { added: [], modified: [] } }),
    })).status).toBe(403);

    // Reviewer CAN do drafter sign-off, then approver completes reviewer + legal_approver (proxy identity stamped!)
    const drafterOk = await rawHttpRequest({
      url: `${info.url}/api/decision`, method: 'POST', headers: mkHdr('reviewer'),
      body: JSON.stringify({ id: item.id, stage: 'drafter', decision: 'approved', reviewer: 'Spoofed' }),
    });
    expect(drafterOk.status).toBe(200);
    const revOk = await rawHttpRequest({
      url: `${info.url}/api/decision`, method: 'POST', headers: mkHdr('approver'),
      body: JSON.stringify({ id: item.id, stage: 'reviewer', decision: 'approved', reviewer: 'Spoofed' }),
    });
    expect(revOk.status).toBe(200);
    const legOk = await rawHttpRequest({
      url: `${info.url}/api/decision`, method: 'POST', headers: mkHdr('approver'),
      body: JSON.stringify({ id: item.id, stage: 'legal_approver', decision: 'approved', reviewer: 'Spoofed' }),
    });
    expect(legOk.status).toBe(200);

    // Backup bundle confirms verified proxy identity stamped & digest matches
    const backup = await rawHttpRequest({ url: `${info.url}/api/backup-bundle`, headers: mkHdr('viewer') });
    expect(backup.status).toBe(200);
    expect(String(backup.headers['content-disposition'] || '')).toContain('attachment;');
    expect(backup.headers['cache-control']).toBe('no-store');
    expect(backup.json.complianceClaim).toBe(false);
    expect(backup.json.auditChain.valid).toBe(true);
    expect(backup.json.auditLog.some((e) => String(e.actor || '').includes('Dana Rivera <dana@example.edu>'))).toBe(true);
    expect(backup.json.auditLog.some((e) => String(e.actor || '').includes('Spoofed'))).toBe(false);

    const { ok, bundleDigest, ...corePayload } = backup.json;
    expect(ok).toBe(true);
    expect(sha256(JSON.stringify(corePayload))).toBe(bundleDigest);
  });

  it('renders Download Verified Backup button and conflict handler with zero innerHTML sinks', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const srv = createReviewServer({ rootDir });
    activeServers.push(srv);
    const info = await srv.start();
    const page = await rawHttpRequest({ url: `${info.url}/` });
    expect(page.status).toBe(200);
    expect(page.text).toContain('/api/backup-bundle');
    expect(page.text).toContain('Download Verified Backup');
    expect(page.text).toContain('Updated by another reviewer');
    expect(page.text).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(/);
  });
});
