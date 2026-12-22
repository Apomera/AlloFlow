import { describe, it, expect, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_PATH = path.join(REPO_ROOT, 'dev-tools/cms_sync_cli.cjs');
const Adapters = require('../desktop/mcp/cms_adapters.cjs');
const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const { createReviewServer } = require('../dev-tools/day2_review_server.cjs');

const tempDirs = [];
const activeServers = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w37-cms-'));
  tempDirs.push(dir);
  return dir;
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function writeCleanStaticPackage(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Hub</title></head><body><main><h1>Hub</h1></main></body></html>';
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  fs.writeFileSync(path.join(dir, '00_START_HERE.html'), html, 'utf8');
  fs.writeFileSync(path.join(dir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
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

afterEach(async () => {
  while (activeServers.length > 0) await activeServers.pop().close();
  while (tempDirs.length > 0) fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
});

describe('Wave 37 Track 1 — Opt-In Live CMS Apply & Rollback Ledger', () => {
  it('writes tamper-evident SHA-256 hash-chained rollback ledger and redacts secrets', () => {
    const dir = makeTempDir();
    const ledger = path.join(dir, Adapters.ROLLBACK_LEDGER_FILE);
    const e1 = Adapters.writeRollbackLedgerEntry(ledger, {
      adapter: 'wordpress',
      action: 'wordpress_media_pre_upload',
      targetId: 'doc-1',
      localSha256: sha256('abc'),
      metadata: {
        title: 'Notice',
        authorization: 'Bearer SECRET_DO_NOT_LOG',
        apiKey: 'SECRET2',
        cookie: 'SID=COOKIE_SECRET_1',
        'set-cookie': 'AUTH=COOKIE_SECRET_2',
        session_cookie: 'SESS=COOKIE_SECRET_3',
      },
    });
    const e2 = Adapters.writeRollbackLedgerEntry(ledger, {
      adapter: 'wordpress',
      action: 'wordpress_media_uploaded',
      targetId: 'doc-1',
      remoteId: '99',
      remoteUrl: 'https://example.org/wp-content/notice.pdf',
      localSha256: sha256('abc'),
    });
    expect(e1.seq).toBe(1);
    expect(e2.seq).toBe(2);
    expect(e2.prevEntrySha256).toBe(e1.entrySha256);

    const raw = fs.readFileSync(ledger, 'utf8');
    expect(raw).not.toContain('SECRET_DO_NOT_LOG');
    expect(raw).not.toContain('SECRET2');
    expect(raw).not.toContain('COOKIE_SECRET_1');
    expect(raw).not.toContain('COOKIE_SECRET_2');
    expect(raw).not.toContain('COOKIE_SECRET_3');

    const ok = Adapters.verifyRollbackLedger(ledger);
    expect(ok.valid).toBe(true);
    expect(ok.count).toBe(2);

    // Tamper detection
    fs.writeFileSync(ledger, raw.replace('"doc-1"', '"doc-9"'), 'utf8');
    const bad = Adapters.verifyRollbackLedger(ledger);
    expect(bad.valid).toBe(false);
    expect(bad.reason).toBe('entry_hash_mismatch');
  });

  it('refuses WordPress apply fail-closed on dry-run, SSRF, missing creds, unapproved & OCR_DRAFT_NEEDS_PROOFREAD with 0 HTTP calls', async () => {
    const dir = makeTempDir();
    const ledger = path.join(dir, Adapters.ROLLBACK_LEDGER_FILE);
    let fetchCalls = 0;
    const fetchImpl = async () => { fetchCalls += 1; throw new Error('Should never be called'); };

    const approvedItems = [{ id: 'doc-ok', title: 'Handbook', fileName: 'handbook.pdf', sha256: sha256('h'), bytes: 100, qualityGate: 'APPROVED_FOR_PUBLISH' }];
    const okPlan = Adapters.planWordPressSync({ siteUrl: 'https://example.org', items: approvedItems, allowedHosts: ['example.org'] });

    // Default (no apply: true)
    await expect(Adapters.applyWordPressSync(okPlan, { ledgerPath: ledger, fetchImpl })).rejects.toThrow(/apply: true/i);
    // Missing creds
    await expect(Adapters.applyWordPressSync(okPlan, { apply: true, ledgerPath: ledger, env: {}, fetchImpl })).rejects.toThrow(/WP_BEARER_TOKEN/i);
    // SSRF / private host
    await expect(Adapters.applyWordPressSync(
      { ...okPlan, siteUrl: 'https://127.0.0.1' },
      { apply: true, ledgerPath: ledger, env: { WP_BEARER_TOKEN: 'tok' }, fetchImpl }
    )).rejects.toThrow(/unsafe siteUrl/i);
    // OCR_DRAFT_NEEDS_PROOFREAD blocked
    await expect(Adapters.applyWordPressSync(
      okPlan,
      {
        apply: true,
        ledgerPath: ledger,
        items: [{ id: 'doc-ok', qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD' }],
        env: { WP_BEARER_TOKEN: 'tok' },
        fetchImpl,
      }
    )).rejects.toThrow(/APPROVED_FOR_PUBLISH/i);
    // Unapproved NEEDS_HUMAN_QA blocked
    await expect(Adapters.applyWordPressSync(
      okPlan,
      {
        apply: true,
        ledgerPath: ledger,
        items: [{ id: 'doc-ok', qualityGate: 'NEEDS_HUMAN_QA' }],
        env: { WP_BEARER_TOKEN: 'tok' },
        fetchImpl,
      }
    )).rejects.toThrow(/APPROVED_FOR_PUBLISH/i);
    expect(fetchCalls).toBe(0);
  });

  it('executes mocked WordPress apply -> records pre-upload backup ledger -> rolls back posts and media cleanly', async () => {
    const dir = makeTempDir();
    const ledger = path.join(dir, Adapters.ROLLBACK_LEDGER_FILE);
    const items = [{
      id: 'doc-1',
      title: '2026 Calendar',
      fileName: 'calendar.pdf',
      sha256: sha256('pdf-bytes'),
      bytes: 2048,
      oldUrl: 'https://example.org/wp-content/uploads/old-cal.pdf',
      qualityGate: 'APPROVED_FOR_PUBLISH',
    }];
    const posts = [{
      id: 42,
      title: 'Families',
      content: '<p><a href="https://example.org/wp-content/uploads/old-cal.pdf">Calendar</a></p>',
    }];
    const plan = Adapters.planWordPressSync({ siteUrl: 'https://example.org', items, posts, allowedHosts: ['example.org'] });

    const calls = [];
    const fetchImpl = async (url, init = {}) => {
      calls.push({ url, method: init.method || 'GET', body: init.body });
      expect(init.headers.Authorization).toBe('Bearer super-secret-wp-token');
      if (url.endsWith('/wp-json/wp/v2/media') && init.method === 'POST') {
        return { ok: true, status: 201, text: async () => JSON.stringify({ id: 777, source_url: 'https://example.org/wp-content/uploads/2026-cal.pdf' }) };
      }
      if (url.endsWith('/wp-json/wp/v2/posts/42') && init.method === 'GET') {
        return { ok: true, status: 200, text: async () => JSON.stringify({ id: 42, content: { raw: posts[0].content } }) };
      }
      if (url.endsWith('/wp-json/wp/v2/posts/42') && init.method === 'POST') {
        return { ok: true, status: 200, text: async () => JSON.stringify({ id: 42 }) };
      }
      if (url.includes('/wp-json/wp/v2/media/777') && init.method === 'DELETE') {
        return { ok: true, status: 200, text: async () => JSON.stringify({ deleted: true }) };
      }
      return { ok: false, status: 404, text: async () => '{}' };
    };

    const applied = await Adapters.applyWordPressSync(plan, {
      apply: true,
      siteUrl: 'https://example.org',
      items,
      allowedHosts: ['example.org'],
      ledgerPath: ledger,
      env: { WP_BEARER_TOKEN: 'super-secret-wp-token' },
      fetchImpl,
    });
    expect(applied.ok).toBe(true);
    expect(applied.applied).toBe(true);
    expect(applied.uploadedMedia).toEqual([{ itemId: 'doc-1', remoteId: '777', remoteUrl: 'https://example.org/wp-content/uploads/2026-cal.pdf' }]);
    expect(applied.updatedPosts).toHaveLength(1);

    const ledgerRaw = fs.readFileSync(ledger, 'utf8');
    expect(ledgerRaw).not.toContain('super-secret-wp-token');
    expect(Adapters.verifyRollbackLedger(ledger).valid).toBe(true);

    // Check post body received rewritten real uploaded URL
    const postUpdateCall = calls.find((c) => c.url.endsWith('/posts/42') && c.method === 'POST');
    expect(postUpdateCall.body).toContain('2026-cal.pdf');

    // Roll back
    const rolled = await Adapters.rollbackWordPressSync(ledger, {
      siteUrl: 'https://example.org',
      allowedHosts: ['example.org'],
      env: { WP_BEARER_TOKEN: 'super-secret-wp-token' },
      fetchImpl,
    });
    expect(rolled.restoredPosts).toEqual(['42']);
    expect(rolled.deletedMedia).toEqual(['777']);
    expect(Adapters.verifyRollbackLedger(ledger).valid).toBe(true);
    const restoreCall = calls[calls.length - 2];
    expect(JSON.parse(restoreCall.body).content).toBe(posts[0].content);
  });

  it('enforces pre-deploy showcase gate in applyStaticHubDeploy and succeeds cleanly with rollback ledger', async () => {
    const dir = makeTempDir();
    const ledger = path.join(dir, Adapters.ROLLBACK_LEDGER_FILE);
    const badPkg = path.join(dir, 'bad-pkg');
    fs.mkdirSync(badPkg, { recursive: true });
    fs.writeFileSync(path.join(badPkg, 'index.html'), '<h1>Broken</h1>', 'utf8'); // missing 00_START_HERE, _headers, robots.txt

    const files = [{ id: 'doc-1', title: 'Hub Doc', bytes: 1000, qualityGate: 'APPROVED_FOR_PUBLISH', publishReady: true }];
    const plan = Adapters.planStaticHubDeploy({ platform: 'cloudflare-pages', draftMode: true, files });

    let deployCalls = 0;
    const deployImpl = async () => {
      deployCalls += 1;
      return { deploymentId: 'cf-123', url: 'https://preview.example.pages.dev' };
    };

    // Gate rejects broken package (0 deploy calls)
    await expect(Adapters.applyStaticHubDeploy(plan, {
      apply: true,
      packageDir: badPkg,
      ledgerPath: ledger,
      deployerConfirmed: true,
      deployImpl,
    })).rejects.toThrow(/pre-deploy showcase gate failed/i);
    expect(deployCalls).toBe(0);

    // Clean package passes gate & records ledger
    const goodPkg = writeCleanStaticPackage(path.join(dir, 'good-pkg'));
    const okRes = await Adapters.applyStaticHubDeploy(plan, {
      apply: true,
      packageDir: goodPkg,
      ledgerPath: ledger,
      deployerConfirmed: true,
      deployImpl,
    });
    expect(okRes.ok).toBe(true);
    expect(okRes.applied).toBe(true);
    expect(deployCalls).toBe(1);
    expect(Adapters.verifyRollbackLedger(ledger).count).toBe(2);

    // CLI fail-closed check when --apply passed without creds
    const badCli = spawnSync(process.execPath, [CLI_PATH, 'wordpress', '--site', 'https://example.org', '--apply', '--json'], {
      encoding: 'utf8',
      env: { ...process.env, WP_BEARER_TOKEN: '', WP_USERNAME: '', WP_APP_PASSWORD: '' },
    });
    expect(badCli.status).toBe(1);
  });

  it('serves live 127.0.0.1 POST /api/cms-publish (dry-run default, CSRF + APPROVED_FOR_PUBLISH + rollback ledger)', async () => {
    const rootDir = makeTempDir();
    Queue.initWorkspace(rootDir);
    fs.writeFileSync(path.join(rootDir, 'inbox', 'policy_2026.html'), '<!doctype html><html lang="en"><body><main><h1>Policy 2026</h1></main></body></html>', 'utf8');
    const ing = await Queue.scanAndIngest(rootDir);
    const docId = ing.ingested[0].id;

    let wpCalls = 0;
    const wpFetchImpl = async (url, init = {}) => {
      wpCalls += 1;
      if (url.endsWith('/wp-json/wp/v2/media') && init.method === 'POST') {
        return { ok: true, status: 201, text: async () => JSON.stringify({ id: 501, source_url: 'https://example.org/wp-content/uploads/policy_2026.html' }) };
      }
      return { ok: false, status: 404, text: async () => '{}' };
    };

    let deployCalls = 0;
    const app = createReviewServer({
      rootDir,
      port: 0,
      host: '127.0.0.1',
      wpFetchImpl,
      staticDeployImpl: async () => { deployCalls += 1; return { deploymentId: 'cf-1', url: 'https://preview.example.pages.dev' }; },
      cmsEnv: { WP_BEARER_TOKEN: 'test-token' },
    });
    activeServers.push(app);
    const info = await app.start();
    const csrfHeaders = {
      'Content-Type': 'application/json',
      'X-AlloFlow-CSRF': info.csrfToken,
      Origin: info.url,
    };

    // 1. Default dryRun (no apply/dryRun specified) -> 200 dry-run, 0 HTTP calls
    const dryRes = await rawHttpRequest({
      url: `${info.url}/api/cms-publish`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ ids: [docId], adapter: 'wordpress', siteUrl: 'https://example.org' }),
    });
    expect(dryRes.status).toBe(200);
    expect(dryRes.json.dryRun).toBe(true);
    expect(dryRes.json.applied).toBe(false);
    expect(wpCalls).toBe(0);

    // 2. Live apply blocked (409) before 3-stage sign-off completes
    const blockedRes = await rawHttpRequest({
      url: `${info.url}/api/cms-publish`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ ids: [docId], adapter: 'wordpress', siteUrl: 'https://example.org', apply: true, dryRun: false }),
    });
    expect(blockedRes.status).toBe(409);
    expect(wpCalls).toBe(0);

    // 3. Complete drafter -> reviewer -> legal_approver
    Queue.recordReviewDecision(rootDir, { id: docId, stage: 'drafter', decision: 'approved', reviewer: 'A' });
    Queue.recordReviewDecision(rootDir, { id: docId, stage: 'reviewer', decision: 'approved', reviewer: 'B' });
    Queue.recordReviewDecision(rootDir, { id: docId, stage: 'legal_approver', decision: 'approved', reviewer: 'C' });

    // 4. Path traversal in rollbackLedgerPath rejected
    const travRes = await rawHttpRequest({
      url: `${info.url}/api/cms-publish`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ ids: [docId], adapter: 'wordpress', siteUrl: 'https://example.org', apply: true, dryRun: false, rollbackLedgerPath: '../../escape.jsonl' }),
    });
    expect(travRes.status).toBe(400);
    expect(wpCalls).toBe(0);

    // 4b. Path traversal / absolute path in static-hub packageDir rejected (400, 0 deploy calls)
    const pkgTravRes = await rawHttpRequest({
      url: `${info.url}/api/cms-publish`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({
        ids: [docId],
        adapter: 'static-hub',
        packageDir: '../../escape',
        deployerConfirmed: true,
        apply: true,
        dryRun: false,
      }),
    });
    expect(pkgTravRes.status).toBe(400);
    expect(deployCalls).toBe(0);

    const pkgAbsRes = await rawHttpRequest({
      url: `${info.url}/api/cms-publish`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({
        ids: [docId],
        adapter: 'static-hub',
        packageDir: path.resolve(rootDir, '..'),
        deployerConfirmed: true,
        apply: true,
        dryRun: false,
      }),
    });
    expect(pkgAbsRes.status).toBe(400);
    expect(deployCalls).toBe(0);

    // 5. Approved live publish succeeds, writes rollback ledger & audit event
    const okRes = await rawHttpRequest({
      url: `${info.url}/api/cms-publish`,
      method: 'POST',
      headers: csrfHeaders,
      body: JSON.stringify({ ids: [docId], adapter: 'wordpress', siteUrl: 'https://example.org', apply: true, dryRun: false }),
    });
    expect(okRes.status).toBe(200);
    expect(okRes.json.applied).toBe(true);
    expect(okRes.json.ledgerValid).toBe(true);
    expect(okRes.json.auditChain.valid).toBe(true);
    expect(wpCalls).toBe(1);
    expect(Adapters.verifyRollbackLedger(okRes.json.ledgerPath).count).toBe(2);
  });
});
