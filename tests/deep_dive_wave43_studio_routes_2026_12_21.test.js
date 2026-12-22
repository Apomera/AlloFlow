import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w43-studio-'));
  tempDirs.push(dir);
  return dir;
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

function makeSolidRgba(w, h, r, g, b, a = 255) {
  const buf = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    buf[i * 4] = r;
    buf[i * 4 + 1] = g;
    buf[i * 4 + 2] = b;
    buf[i * 4 + 3] = a;
  }
  return buf;
}

function makeMockSiteFetch() {
  return async (url, init = {}) => {
    const method = String(init.method || 'GET').toUpperCase();
    const mkHeaders = (obj) => ({ get: (k) => obj[String(k).toLowerCase()] ?? null });
    if (url === 'https://district.example.org/sitemap.xml') {
      return {
        ok: true,
        status: 200,
        headers: mkHeaders({ 'content-type': 'application/xml' }),
        text: async () => `<?xml version="1.0"?><urlset>
          <url><loc>https://district.example.org/docs/calendar-2026.pdf</loc><lastmod>2026-12-01</lastmod></url>
          <url><loc>http://127.0.0.1/secret.pdf</loc></url>
        </urlset>`,
      };
    }
    if (url === 'https://district.example.org/') {
      return {
        ok: true,
        status: 200,
        headers: mkHeaders({ 'content-type': 'text/html' }),
        text: async () => `<html><body>
          <a href="/docs/handbook-2026.pdf">Handbook</a>
          <a href="javascript:alert(1)">Bad</a>
          <a href="https://169.254.169.254/latest/meta-data.pdf">Meta</a>
        </body></html>`,
      };
    }
    if (method === 'HEAD' && url.endsWith('.pdf')) {
      const len = url.includes('handbook') ? '2048' : '4096';
      return {
        ok: true,
        status: 200,
        headers: mkHeaders({ etag: '"v1"', 'last-modified': 'Mon, 01 Dec 2026 00:00:00 GMT', 'content-length': len }),
        text: async () => '',
      };
    }
    return { ok: false, status: 404, headers: mkHeaders({}), text: async () => '' };
  };
}

afterEach(async () => {
  while (activeServers.length > 0) await activeServers.pop().close();
  while (tempDirs.length > 0) fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
});

describe('Wave 43 Track 43C — Studio /api/site-monitor & /api/visual-fidelity routes', () => {
  it('renders Site Monitor tab and Dual-Output Mode UI with zero innerHTML sinks', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const srv = createReviewServer({ rootDir, siteMonitorFetchImpl: makeMockSiteFetch() });
    activeServers.push(srv);
    const info = await srv.start();

    const page = await rawHttpRequest({ url: `${info.url}/` });
    expect(page.status).toBe(200);
    expect(page.text).toContain('data-view="monitor"');
    expect(page.text).toContain('id="view-monitor"');
    expect(page.text).toContain('Dual-Output Mode');
    expect(page.text).toContain('id="btn-dual-output"');
    expect(page.text).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(/);
  });

  it('enforces CSRF, SSRF, mode, and path confinement on POST /api/site-monitor', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const srv = createReviewServer({ rootDir, siteMonitorFetchImpl: makeMockSiteFetch() });
    activeServers.push(srv);
    const info = await srv.start();
    const jsonHdr = { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': info.csrfToken, Origin: info.url };

    const noCsrf = await rawHttpRequest({
      url: `${info.url}/api/site-monitor`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'discover', seedUrl: 'https://district.example.org/' }),
    });
    expect(noCsrf.status).toBe(403);

    const badMode = await rawHttpRequest({
      url: `${info.url}/api/site-monitor`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({ mode: 'exec', seedUrl: 'https://district.example.org/' }),
    });
    expect(badMode.status).toBe(400);

    for (const unsafeUrl of [
      'http://district.example.org/',
      'https://127.0.0.1/',
      'https://169.254.169.254/latest/',
      'https://user:pass@district.example.org/',
    ]) {
      const res = await rawHttpRequest({
        url: `${info.url}/api/site-monitor`,
        method: 'POST',
        headers: jsonHdr,
        body: JSON.stringify({ mode: 'discover', seedUrl: unsafeUrl }),
      });
      expect(res.status).toBe(400);
    }

    const traversal = await rawHttpRequest({
      url: `${info.url}/api/site-monitor`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({
        mode: 'discover',
        seedUrl: 'https://district.example.org/',
        saveSnapshotRelPath: '../escape.json',
      }),
    });
    expect(traversal.status).toBe(400);
  });

  it('supports discover (maxPages capped at 10), diff, and dry-run/apply enqueue with audit chain', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const srv = createReviewServer({ rootDir, siteMonitorFetchImpl: makeMockSiteFetch() });
    activeServers.push(srv);
    const info = await srv.start();
    const jsonHdr = { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': info.csrfToken, Origin: info.url };

    const disc = await rawHttpRequest({
      url: `${info.url}/api/site-monitor`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({
        mode: 'discover',
        seedUrl: 'https://district.example.org/',
        maxPages: 99,
        saveSnapshotRelPath: 'intake/snap_prev.json',
      }),
    });
    expect(disc.status).toBe(200);
    expect(disc.json.maxPages).toBe(10);
    expect(disc.json.snapshot.pdfCount).toBe(2);
    expect(disc.json.snapshot.rejectedUrls.length).toBeGreaterThan(0);
    expect(disc.json.advisoryOnly).toBe(true);
    expect(disc.json.complianceClaim).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'intake', 'snap_prev.json'))).toBe(true);

    const diff = await rawHttpRequest({
      url: `${info.url}/api/site-monitor`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({
        mode: 'diff',
        previousSnapshot: {
          pdfs: [
            { url: 'https://district.example.org/docs/calendar-2026.pdf', etag: '"v0"', contentLength: 1000 },
            { url: 'https://district.example.org/docs/retired.pdf', etag: '"v1"', contentLength: 500 },
          ],
        },
        seedUrl: 'https://district.example.org/',
      }),
    });
    expect(diff.status).toBe(200);
    expect(diff.json.delta.counts).toEqual({ added: 1, modified: 1, removed: 1, unchanged: 0 });

    const dry = await rawHttpRequest({
      url: `${info.url}/api/site-monitor`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({ mode: 'enqueue', delta: diff.json.delta, sourceLabel: 'pps-test' }),
    });
    expect(dry.status).toBe(200);
    expect(dry.json.dryRun).toBe(true);
    expect(dry.json.result.manifestPath).toBeNull();
    expect(dry.json.result.totalDelta).toBe(2);

    const applied = await rawHttpRequest({
      url: `${info.url}/api/site-monitor`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({
        mode: 'enqueue',
        dryRun: false,
        delta: diff.json.delta,
        sourceLabel: 'pps-test',
        actor: 'web-coordinator',
      }),
    });
    expect(applied.status).toBe(200);
    expect(applied.json.dryRun).toBe(false);
    expect(fs.existsSync(applied.json.result.manifestPath)).toBe(true);
    expect(Queue.verifyAuditLogChain(rootDir).valid).toBe(true);
  });

  it('enforces CSRF/validation and evaluates dual-output visual fidelity on POST /api/visual-fidelity', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    const srv = createReviewServer({ rootDir });
    activeServers.push(srv);
    const info = await srv.start();
    const jsonHdr = { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': info.csrfToken, Origin: info.url };

    const noCsrf = await rawHttpRequest({
      url: `${info.url}/api/visual-fidelity`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minSsim: 0.985 }),
    });
    expect(noCsrf.status).toBe(403);

    const badDoc = await rawHttpRequest({
      url: `${info.url}/api/visual-fidelity`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({ docId: '../bad' }),
    });
    expect(badDoc.status).toBe(400);

    const oversized = await rawHttpRequest({
      url: `${info.url}/api/visual-fidelity`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({
        originalPages: [{ width: 4096, height: 16, rgbaBase64: '' }],
        taggedPages: [{ width: 4096, height: 16, rgbaBase64: '' }],
      }),
    });
    expect(oversized.status).toBe(400);

    const planOnly = await rawHttpRequest({
      url: `${info.url}/api/visual-fidelity`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({ docId: 'flyer-1', minSsim: 0.99 }),
    });
    expect(planOnly.status).toBe(200);
    expect(planOnly.json.evaluated).toBe(false);
    expect(planOnly.json.plan.mode).toBe('dual_output_brand_preserved_plus_web_companion');
    expect(planOnly.json.plan.visualGate.minSsim).toBe(0.99);
    expect(planOnly.json.advisoryOnly).toBe(true);
    expect(planOnly.json.complianceClaim).toBe(false);

    const white = makeSolidRgba(16, 16, 255, 255, 255).toString('base64');
    const dark = makeSolidRgba(16, 16, 20, 20, 20).toString('base64');

    const okEval = await rawHttpRequest({
      url: `${info.url}/api/visual-fidelity`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({
        originalPages: [{ width: 16, height: 16, rgbaBase64: white }],
        taggedPages: [{ width: 16, height: 16, rgbaBase64: white }],
      }),
    });
    expect(okEval.status).toBe(200);
    expect(okEval.json.evaluated).toBe(true);
    expect(okEval.json.fidelity.ok).toBe(true);
    expect(okEval.json.fidelity.meanSsim).toBe(1);
    expect(okEval.json.complianceClaim).toBe(false);

    const badEval = await rawHttpRequest({
      url: `${info.url}/api/visual-fidelity`,
      method: 'POST',
      headers: jsonHdr,
      body: JSON.stringify({
        originalPages: [{ width: 16, height: 16, rgbaBase64: white }],
        taggedPages: [{ width: 16, height: 16, rgbaBase64: dark }],
      }),
    });
    expect(badEval.status).toBe(200);
    expect(badEval.json.fidelity.ok).toBe(false);
    expect(badEval.json.advisoryOnly).toBe(true);
    expect(badEval.json.complianceClaim).toBe(false);
  });
});
