import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';

const Queue = require('../desktop/mcp/day2_intake_queue.cjs');
const CmsAdapters = require('../desktop/mcp/cms_adapters.cjs');
const CmsDiscovery = require('../desktop/mcp/cms_discovery_scanners.cjs');
const SiteMonitor = require('../desktop/mcp/site_pdf_monitor.cjs');
const DecisionAdapter = require('../desktop/mcp/decision_model_adapter.cjs');
const Launcher = require('../desktop/mcp/launcher/bin/alloflow-review.cjs');
const BundleManager = require('../desktop/mcp/launcher/lib/bundle_manager.cjs');
const BuildMcpb = require('../desktop/mcp/build_mcpb.cjs');

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

describe('Wave 4A security & validation hardening (2026-12-26)', () => {
  describe('day2_intake_queue.cjs: Chromium audit sandbox & strict veraPDF', () => {
    it('does not launch Chromium with --no-sandbox or bypassCSP: true and blocks untrusted scripts', async () => {
      const src = fs.readFileSync(path.resolve('desktop/mcp/day2_intake_queue.cjs'), 'utf8');
      expect(src).not.toContain('--no-sandbox');
      expect(src).not.toContain('bypassCSP: true');

      const sanitized = Queue.sanitizeHtmlForStaticA11yAudit(
        '<!doctype html><html lang="en"><head><title>Doc</title><meta http-equiv="refresh" content="0;url=https://evil.example"></head>'
        + '<body onload="window.__pwn=1"><script>window.__pwn=2;</script><a href="javascript:alert(1)">Link</a><main><h1>OK</h1></main></body></html>',
      );
      expect(sanitized).not.toMatch(/<script\b/i);
      expect(sanitized).not.toMatch(/\bonload\s*=/i);
      expect(sanitized).not.toMatch(/http-equiv\s*=\s*["']?refresh/i);
      expect(sanitized).not.toMatch(/javascript:/i);
      expect(sanitized).toContain('<h1>OK</h1>');

      // Verify context options with a mock browser: javaScriptEnabled: false, bypassCSP: false, offline: true, route abort registered
      let capturedContextOpts = null;
      let routeRegistered = false;
      let contentPassed = '';
      let evaluateCalls = 0;
      const mockBrowser = {
        async newContext(opts) {
          capturedContextOpts = opts;
          return {
            async route(pattern, handler) {
              if (pattern === '**/*' && typeof handler === 'function') routeRegistered = true;
            },
            async newPage() {
              return {
                async setContent(html) { contentPassed = html; },
                async evaluate(arg) {
                  evaluateCalls += 1;
                  if (typeof arg === 'string') return undefined;
                  return { violations: 0, passes: 5, violationIds: [] };
                },
              };
            },
            async close() {},
          };
        },
        async close() {},
      };
      const auditRes = await Queue.runDefaultA11yAudit({
        html: '<!doctype html><html lang="en"><head><title>T</title></head><body><script>evil()</script><main><h1>Hi</h1></main></body></html>',
        launchBrowserFn: async () => mockBrowser,
      });
      expect(capturedContextOpts).toMatchObject({ javaScriptEnabled: false, offline: true, bypassCSP: false });
      expect(routeRegistered).toBe(true);
      expect(contentPassed).not.toContain('<script>');
      expect(evaluateCalls).toBe(2);
      expect(auditRes.status).toBe('completed');
      expect(auditRes.ok).toBe(true);
    });

    it('runs real Chromium axe audit with javaScriptEnabled:false & bypassCSP:false without executing untrusted page scripts', async () => {
      const pw = Queue.loadPlaywrightRuntime();
      if (!pw) return;
      const res = await Queue.runDefaultA11yAudit({
        html: '<!doctype html><html lang="en"><head><title>Audit Test</title>'
          + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">'
          + '</head><body><script>document.title="PWNED";</script>'
          + '<main><h1>Accessible Heading</h1><img src="https://127.0.0.1:9/x.png"></main></body></html>',
      });
      if (res.status === 'skipped' && res.reason === 'chromium_unavailable') return;
      expect(res.status).toBe('completed');
      expect(res.engine).toBe('axe-core');
      expect(res.ok).toBe(false);
      expect(res.violations).toBeGreaterThanOrEqual(1);
      expect(res.violationIds.join(',')).toMatch(/image-alt/i);
    }, 30000);

    it('parses veraPDF reports strictly (rejects partial jobEndStatus, missing/zero passedChecks, failedRules mismatch)', () => {
      const makeReport = (overrides = {}) => JSON.stringify({
        report: {
          jobs: [{
            validationResult: [{
              profileName: 'PDF/UA-2 validation profile',
              compliant: true,
              jobEndStatus: 'normal',
              details: {
                passedRules: 10,
                failedRules: 0,
                passedChecks: 42,
                failedChecks: 0,
              },
              ...overrides,
            }],
          }],
        },
      });

      const okRes = Queue.parseVerapdfStdoutStrict(makeReport(), 0, 'ua2');
      expect(okRes).toMatchObject({ status: 'completed', profile: 'ua2', ok: true, failed: 0, failedRules: 0, passed: 42 });

      const partialRes = Queue.parseVerapdfStdoutStrict(makeReport({ jobEndStatus: 'timeout' }), 0, 'ua2');
      expect(partialRes.status).toBe('skipped');
      expect(partialRes.reason).toBe('verapdf_partial');
      expect(partialRes.ok).toBeNull();

      const zeroChecks = Queue.parseVerapdfStdoutStrict(makeReport({
        details: { passedRules: 0, failedRules: 0, passedChecks: 0, failedChecks: 0 },
      }), 0, 'ua2');
      expect(zeroChecks.status).toBe('skipped');
      expect(zeroChecks.reason).toBe('verapdf_invalid_report');
      expect(zeroChecks.ok).toBeNull();

      const mismatchRules = Queue.parseVerapdfStdoutStrict(makeReport({
        compliant: true,
        details: { passedRules: 9, failedRules: 1, passedChecks: 42, failedChecks: 0 },
      }), 0, 'ua2');
      expect(mismatchRules.status).toBe('skipped');
      expect(mismatchRules.reason).toBe('verapdf_invalid_report');
      expect(mismatchRules.ok).toBeNull();

      const realFail = Queue.parseVerapdfStdoutStrict(makeReport({
        compliant: false,
        details: { passedRules: 9, failedRules: 1, passedChecks: 40, failedChecks: 2 },
      }), 1, 'ua2');
      expect(realFail).toMatchObject({ status: 'completed', ok: false, failed: 2, failedRules: 1, passed: 40 });
    });

    it('supports timeout cancellation in runDefaultVerapdf and discovers ~/verapdf fallback', async () => {
      const src = fs.readFileSync(path.resolve('desktop/mcp/day2_intake_queue.cjs'), 'utf8');
      expect(src).toContain("path.join(homeDir, 'verapdf', 'verapdf-cli.jar')");

      let killed = false;
      const fakeSpawn = () => {
        const child = new EventEmitter();
        child.pid = 0; // avoid killing any real pid
        child.stdout = new PassThrough();
        child.stderr = new PassThrough();
        child.kill = () => { killed = true; };
        return child;
      };
      const res = await Queue.runDefaultVerapdf({
        pdfPath: 'fake.pdf',
        pdfuaPart: 2,
        timeoutMs: 120,
        jarPath: 'fake.jar',
        javaBin: 'java',
        spawnFn: fakeSpawn,
      });
      expect(killed).toBe(true);
      expect(res.status).toBe('skipped');
      expect(res.reason).toBe('verapdf_timeout');
      expect(res.ok).toBeNull();
    });
  });

  describe('day2_review_server.cjs: locked audit log delegation', () => {
    it('delegates appendAuditLog to Queue.appendAuditLogLocked and keeps a valid hash chain', () => {
      const serverSrc = fs.readFileSync(path.resolve('dev-tools/day2_review_server.cjs'), 'utf8');
      expect(serverSrc).toContain('Queue.appendAuditLogLocked');
      expect(serverSrc).not.toContain('Refusing to append to symlinked audit log.');

      const dir = makeTempDir('day2-audit-lock-');
      try {
        Queue.initWorkspace(dir);
        for (let i = 1; i <= 5; i += 1) {
          const entry = Queue.appendAuditLogLocked(dir, {
            docId: `doc-${i}`,
            stage: 'review_decision',
            actor: 'reviewer-1',
            role: 'reviewer',
            decision: 'approve_qa',
          });
          expect(entry.seq).toBe(i);
        }
        const check = Queue.verifyAuditLogChain(dir);
        expect(check.valid).toBe(true);
        expect(check.count).toBe(5);
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
  });

  describe('SSRF, RFC 5737 TEST-NET, DNS rebinding, redirect & body-cap hardening', () => {
    it('rejects RFC 5737 TEST-NET IPv4 and IPv6 documentation ranges across cms_adapters & decision_model_adapter', async () => {
      for (const ip of ['192.0.2.1', '198.51.100.42', '203.0.113.9', '2001:db8::1', '::ffff:192.0.2.5']) {
        expect(CmsAdapters.isPrivateOrReservedIp(ip)).toBe(true);
      }
      expect(CmsAdapters.isPrivateOrReservedIp('93.184.216.34')).toBe(false);

      const decRes = await DecisionAdapter.evaluateDecisions({
        enableDecisionModel: true,
        isPublicNonFerpa: true,
        provider: 'openai',
        openaiApiKey: 'test-key-1234',
        env: {},
        endpointUrl: 'https://192.0.2.10/v1/chat/completions',
        text: 'Test syllabus text.',
        fetchImpl: async () => { throw new Error('must not call fetch'); },
      });
      expect(decRes.externalEgressAttempted).toBe(false);
      expect(decRes.fallbackUsed).toBe(true);
      expect(decRes.fallbackReason).toBe('DECISION_ENDPOINT_PRIVATE_HOST_BLOCKED');
    });

    it('resolveAndVerifyPublicHost blocks DNS rebinding to loopback, link-local, IMDS, RFC 1918, IPv4-mapped IPv6, and TEST-NETs', async () => {
      const privateIps = ['127.0.0.1', '169.254.169.254', '10.0.0.5', '172.16.0.9', '192.168.1.2', '::1', '::ffff:127.0.0.1', '192.0.2.7'];
      for (const badIp of privateIps) {
        await expect(CmsAdapters.resolveAndVerifyPublicHost('https://rebind.example.org/api', {
          dnsLookup: async () => [{ address: '93.184.216.34', family: 4 }, { address: badIp, family: badIp.includes(':') ? 6 : 4 }],
        })).rejects.toMatchObject({ code: 'DNS_PRIVATE_IP_BLOCKED' });
      }
      await expect(CmsAdapters.resolveAndVerifyPublicHost('https://empty.example.org/api', {
        dnsLookup: async () => [],
      })).rejects.toMatchObject({ code: 'DNS_RESOLUTION_EMPTY' });

      const ok = await CmsAdapters.resolveAndVerifyPublicHost('https://public.example.org/api', {
        dnsLookup: async () => [{ address: '93.184.216.34', family: 4 }],
      });
      expect(ok).toEqual({ host: 'public.example.org', addresses: ['93.184.216.34'] });
    });

    it('blocks DNS rebinding before fetch across cms_adapters, cms_discovery_scanners, site_pdf_monitor, and decision_model_adapter', async () => {
      const rebindDns = async () => [{ address: '169.254.169.254', family: 4 }];
      let fetchCalled = 0;
      const failFetch = async () => { fetchCalled += 1; throw new Error('fetch must not run'); };

      // 1. cms_adapters (WordPress live apply)
      const dir = makeTempDir('wp-ssrf-');
      try {
        const plan = {
          siteUrl: 'https://district.example.org',
          blockedItems: [],
          staleMediaFlags: [],
          mediaPayloads: [{ itemId: 'doc-1', body: { title: 'Doc 1' } }],
          postRewritePayloads: [],
        };
        await expect(CmsAdapters.applyWordPressSync(plan, {
          apply: true,
          rootDir: dir,
          env: { WP_BEARER_TOKEN: 'secret-token' },
          items: [{ id: 'doc-1', qualityGate: 'APPROVED_FOR_PUBLISH', sha256: 'a'.repeat(64) }],
          fetchImpl: failFetch,
          dnsLookup: rebindDns,
        })).rejects.toMatchObject({ code: 'DNS_PRIVATE_IP_BLOCKED' });
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }

      // 2. cms_discovery_scanners
      await expect(CmsDiscovery.discoverSharePointDocuments({
        driveId: 'drive-123',
        accessToken: 'tok-secret',
        fetchImpl: failFetch,
        dnsLookup: rebindDns,
      })).rejects.toMatchObject({ code: 'DNS_PRIVATE_IP_BLOCKED' });

      // 3. site_pdf_monitor (records DNS error and never invokes fetch)
      const scanRes = await SiteMonitor.discoverSitePdfs({
        seedUrl: 'https://district.example.org/docs',
        skipSitemap: true,
        fetchImpl: failFetch,
        dnsLookup: rebindDns,
      });
      expect(scanRes.pdfCount).toBe(0);
      expect(scanRes.errors.length).toBeGreaterThanOrEqual(1);
      expect(scanRes.errors[0].error).toMatch(/private\/reserved IP/i);

      // 4. decision_model_adapter
      const dec = await DecisionAdapter.evaluateDecisions({
        enableDecisionModel: true,
        isPublicNonFerpa: true,
        provider: 'openai',
        openaiApiKey: 'test-key-1234',
        env: {},
        endpointUrl: 'https://api.openai.com/v1/chat/completions',
        text: 'Sample text',
        fetchImpl: failFetch,
        dnsLookup: rebindDns,
      });
      expect(dec.externalEgressAttempted).toBe(false);
      expect(dec.fallbackUsed).toBe(true);
      expect(dec.fallbackReason).toBe('DECISION_ENDPOINT_DNS_PRIVATE_IP_BLOCKED');

      expect(fetchCalled).toBe(0);
    });

    it('enforces redirect:manual, credentials:omit, rejects 3xx redirects, and enforces bounded response reads in cms_adapters', async () => {
      const dir = makeTempDir('wp-redir-');
      try {
        let seenInit = null;
        const plan = {
          siteUrl: 'https://district.example.org',
          blockedItems: [],
          staleMediaFlags: [],
          mediaPayloads: [{ itemId: 'doc-1', body: { title: 'Doc 1' } }],
          postRewritePayloads: [],
        };
        await expect(CmsAdapters.applyWordPressSync(plan, {
          apply: true,
          rootDir: dir,
          env: { WP_BEARER_TOKEN: 'secret-token' },
          items: [{ id: 'doc-1', qualityGate: 'APPROVED_FOR_PUBLISH', sha256: 'a'.repeat(64) }],
          fetchImpl: async (_url, init) => {
            seenInit = init;
            return { status: 302, ok: false, headers: new Headers({ location: 'https://127.0.0.1/steal' }) };
          },
        })).rejects.toMatchObject({ code: 'UNEXPECTED_REDIRECT' });
        expect(seenInit.redirect).toBe('manual');
        expect(seenInit.credentials).toBe('omit');

        const hugeRes = {
          headers: new Headers({ 'content-length': '2048' }),
          async text() { return 'x'.repeat(2048); },
        };
        await expect(CmsAdapters.readBoundedResponseText(hugeRes, 1024)).rejects.toMatchObject({ code: 'RESPONSE_TOO_LARGE' });
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
  });

  describe('Launcher & bundle_manager hardening', () => {
    it('alloflow-review.cjs restricts openBrowserUrl strictly to loopback http:// URLs', () => {
      expect(Launcher.isSafeLoopbackBrowserUrl('http://127.0.0.1:4173/')).toBe(true);
      expect(Launcher.isSafeLoopbackBrowserUrl('http://localhost:4173/spot-check?doc=1')).toBe(true);
      expect(Launcher.isSafeLoopbackBrowserUrl('http://[::1]:4173/')).toBe(true);

      const badUrls = [
        'https://evil.example.com/',
        'file:///C:/Windows/System32/calc.exe',
        'javascript:alert(1)',
        'http://127.0.0.1:4173/ & calc.exe',
        'http://127.0.0.1:4173/"calc',
        'http://user:pass@127.0.0.1:4173/',
        'http://127.0.0.1:99999/',
        'http://127.0.0.1:0/',
        'http://127.0.0.1/',
        'http://192.168.1.10:4173/',
      ];
      for (const bad of badUrls) {
        expect(Launcher.isSafeLoopbackBrowserUrl(bad)).toBe(false);
        expect(Launcher.openBrowserUrl(bad)).toBe(false);
      }
    });

    it('bundle_manager.cjs rejects embedded credentials, non-443 ports, and uses random hex temp suffixes', () => {
      expect(() => BundleManager.assertAllowedDownloadUrl('https://github.com/AlloFlow/AlloFlow/releases/download/mcpb-v0.19.0/alloflow-remediation.mcpb')).not.toThrow();
      expect(() => BundleManager.assertAllowedDownloadUrl('https://github.com:443/AlloFlow/AlloFlow/releases/download/mcpb-v0.19.0/alloflow-remediation.mcpb')).not.toThrow();
      expect(() => BundleManager.assertAllowedDownloadUrl('https://user:pass@github.com/AlloFlow/AlloFlow/releases/download/mcpb-v0.19.0/alloflow-remediation.mcpb')).toThrow(/credentials/i);
      expect(() => BundleManager.assertAllowedDownloadUrl('https://github.com:8443/AlloFlow/AlloFlow/releases/download/mcpb-v0.19.0/alloflow-remediation.mcpb')).toThrow(/443/);

      const bmSrc = fs.readFileSync(path.resolve('desktop/mcp/launcher/lib/bundle_manager.cjs'), 'utf8');
      expect(bmSrc).toContain("'.part-' + process.pid + '-' + crypto.randomBytes(6).toString('hex')");
      expect(bmSrc).not.toContain("'.part-' + process.pid + '-' + Date.now()");
    });
  });

  describe('Validation manifest identityInputs parity', () => {
    it('tracks every packaged desktop/mcp SERVER_FILES module in remediation_validation.json and mcp_calibration_validation.json', () => {
      const expectedFiles = BuildMcpb.SERVER_FILES.map((f) => `desktop/mcp/${f}`);
      for (const manifestRel of ['dev-tools/remediation_validation.json', 'dev-tools/mcp_calibration_validation.json']) {
        const manifest = JSON.parse(fs.readFileSync(path.resolve(manifestRel), 'utf8'));
        const inputSet = new Set(manifest.identityInputs);
        const missing = expectedFiles.filter((f) => !inputSet.has(f));
        expect(missing, `${manifestRel} missing SERVER_FILES`).toEqual([]);
      }
    });
  });
});
