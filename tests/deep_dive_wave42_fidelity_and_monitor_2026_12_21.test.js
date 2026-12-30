import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

const VF = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_visual_fidelity.cjs'));
const Driver = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_headless_driver.cjs'));
const Monitor = require(path.join(ROOT, 'desktop', 'mcp', 'site_pdf_monitor.cjs'));
const BuildMcpb = require(path.join(ROOT, 'desktop', 'mcp', 'build_mcpb.cjs'));

function makeSolidRgba(width, height, r, g, b, a = 255) {
  const buf = new Uint8Array(width * height * 4);
  for (let i = 0; i < buf.length; i += 4) {
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
    buf[i + 3] = a;
  }
  return buf;
}

describe('Wave 42: visual fidelity dual-output & site-wide PDF delta monitor', () => {
  it('computes deterministic SSIM/PSNR, detects introduced edge clipping, and wires into driver & SERVER_FILES', () => {
    expect(BuildMcpb.SERVER_FILES).toContain('remediation_visual_fidelity.cjs');
    expect(BuildMcpb.SERVER_FILES).toContain('site_pdf_monitor.cjs');
    expect(typeof Driver.buildDualOutputPlan).toBe('function');
    expect(typeof Driver.evaluateDualOutputFidelity).toBe('function');

    const plan = Driver.buildDualOutputPlan({ originalLayoutAvailable: true, webCompanionAvailable: true });
    expect(plan.mode).toBe('dual_output_brand_preserved_plus_web_companion');
    expect(plan.primaryPdfMode).toBe('original_layout');
    expect(plan.advisoryOnly).toBe(true);
    expect(plan.complianceClaim).toBe(false);

    const w = 32;
    const h = 32;
    const white = makeSolidRgba(w, h, 255, 255, 255);
    const same = VF.computeRgbaVisualSimilarity(white, white, w, h);
    expect(same.mse).toBe(0);
    expect(same.psnr).toBe(99);
    expect(same.ssim).toBe(1);

    // Draw dark ink bar along right edge on tagged image only (simulates clipped wide table)
    const clipped = new Uint8Array(white);
    for (let y = 0; y < h; y += 1) {
      for (let x = w - 2; x < w; x += 1) {
        const p = (y * w + x) * 4;
        clipped[p] = 10; clipped[p + 1] = 10; clipped[p + 2] = 10; clipped[p + 3] = 255;
      }
    }
    const clipCheck = VF.detectEdgeClipping(clipped, w, h, { edgePx: 2 });
    expect(clipCheck.clipped).toBe(true);
    expect(clipCheck.clippedSides).toContain('right');

    const okEval = Driver.evaluateDualOutputFidelity({
      originalPages: [{ rgba: white, width: w, height: h }],
      taggedPages: [{ rgba: white, width: w, height: h }],
      minSsim: 0.985,
    });
    expect(okEval.ok).toBe(true);
    expect(okEval.advisoryOnly).toBe(true);
    expect(okEval.complianceClaim).toBe(false);

    const badEval = Driver.evaluateDualOutputFidelity({
      originalPages: [{ rgba: white, width: w, height: h }],
      taggedPages: [{ rgba: clipped, width: w, height: h }],
      minSsim: 0.985,
    });
    expect(badEval.ok).toBe(false);
    expect(badEval.clippedPages.length).toBe(1);
    expect(badEval.clippedPages[0].sides).toContain('right');
    expect(badEval.minSsim).toBeLessThan(0.985);

    const countMismatch = Driver.evaluateDualOutputFidelity({
      originalPages: [{ rgba: white, width: w, height: h }],
      taggedPages: [],
    });
    expect(countMismatch.ok).toBe(false);
  });

  it('rejects XXE DTD/ENTITY and SSRF/private/http URLs in sitemap & HTML PDF discovery', () => {
    expect(() => Monitor.parseSitemapXml('<!DOCTYPE x [<!ENTITY a "b">]><urlset></urlset>', 'https://example.org/sitemap.xml'))
      .toThrow(/XXE|DTD|ENTITY/i);

    const sm = Monitor.parseSitemapXml(
      '<?xml version="1.0"?><urlset>'
      + '<url><loc>https://example.org/docs/budget.pdf</loc><lastmod>2026-12-01</lastmod></url>'
      + '<url><loc>http://example.org/docs/insecure.pdf</loc></url>'
      + '<url><loc>https://127.0.0.1/secret.pdf</loc></url>'
      + '<url><loc>https://user:pass@example.org/cred.pdf</loc></url>'
      + '<url><loc>https://example.org/about</loc></url>'
      + '</urlset>',
      'https://example.org/sitemap.xml',
    );
    expect(sm.kind).toBe('urlset');
    expect(sm.urls.filter((u) => u.isPdf).map((u) => u.url)).toEqual(['https://example.org/docs/budget.pdf']);
    expect(sm.rejectedUrls.length).toBe(3);

    const htmlLinks = Monitor.extractPdfLinksFromHtml(
      '<a href="/files/policy.pdf#page=2">Policy</a>'
      + '<a href="/files/policy.pdf">Dup</a>'
      + '<a href="javascript:alert(1)">JS</a>'
      + '<a href="https://169.254.169.254/latest/meta-data.pdf">Meta</a>'
      + '<a href="https://other.org/ext.pdf">Ext</a>'
      + '<a href="/meetings">Meetings</a>',
      'https://example.org/index.html',
      { sameOriginOnly: true },
    );
    expect(htmlLinks.pdfs).toEqual(['https://example.org/files/policy.pdf']);
    expect(htmlLinks.pageLinks).toEqual(['https://example.org/meetings']);
    expect(htmlLinks.rejectedUrls.length).toBe(2);
  });

  it('discovers site PDFs via injected fetchImpl, diffs snapshots, and bridges deltas into Day-2 queue', async () => {
    const pages = {
      'https://district.example.org/sitemap.xml': {
        ok: true,
        ctype: 'application/xml',
        body: '<urlset><url><loc>https://district.example.org/docs/handbook.pdf</loc><lastmod>2026-11-01</lastmod></url></urlset>',
      },
      'https://district.example.org/': {
        ok: true,
        ctype: 'text/html',
        body: '<a href="/board">Board</a><a href="/docs/calendar.pdf">Cal</a>',
      },
      'https://district.example.org/board': {
        ok: true,
        ctype: 'text/html',
        body: '<a href="/docs/agenda.pdf">Agenda</a>',
      },
    };
    const heads = {
      'https://district.example.org/docs/handbook.pdf': { etag: '"h1"', 'last-modified': 'Mon, 01 Nov 2026 00:00:00 GMT', 'content-length': '12000' },
      'https://district.example.org/docs/calendar.pdf': { etag: '"c1"', 'content-length': '8000' },
      'https://district.example.org/docs/agenda.pdf': { etag: '"a1"', 'content-length': '5000' },
    };
    const fakeFetch = async (url, init = {}) => {
      if (init.method === 'HEAD') {
        const h = heads[url];
        if (!h) return { ok: false, status: 404, headers: { get: () => null } };
        return { ok: true, status: 200, headers: { get: (k) => h[String(k).toLowerCase()] || null } };
      }
      const p = pages[url];
      if (!p) return { ok: false, status: 404, headers: { get: () => null }, text: async () => '' };
      return { ok: true, status: 200, headers: { get: (k) => (String(k).toLowerCase() === 'content-type' ? p.ctype : null) }, text: async () => p.body };
    };

    const snap1 = await Monitor.discoverSitePdfs({
      seedUrl: 'https://district.example.org/',
      fetchImpl: fakeFetch,
      maxPages: 10,
      nowIso: '2026-12-01T00:00:00.000Z',
    });
    expect(snap1.pdfCount).toBe(3);
    expect(snap1.pagesScanned).toBe(2);

    const snap2 = {
      ...snap1,
      scannedAt: '2026-12-08T00:00:00.000Z',
      pdfs: [
        { ...snap1.pdfs[0] }, // agenda unchanged
        { ...snap1.pdfs[1], etag: '"c2"', contentLength: 9200 }, // calendar modified
        { url: 'https://district.example.org/docs/new-budget.pdf', discoveredVia: 'https://district.example.org/', etag: '"b1"', lastModified: null, contentLength: 30000, sha256: null },
      ],
    };

    const delta = Monitor.diffSitePdfSnapshots(snap1, snap2);
    expect(delta.counts).toEqual({ added: 1, modified: 1, removed: 1, unchanged: 1 });
    expect(delta.modified[0].reason).toContain('etag_changed');

    // Dry-run & apply queue bridge + CLI diff check
    const dry = Monitor.enqueueDeltaToDay2Queue({ delta, sourceLabel: 'test-district', dryRun: true });
    expect(dry.ok).toBe(true);
    expect(dry.dryRun).toBe(true);
    expect(dry.totalDelta).toBe(2);
    expect(dry.manifestPath).toBeNull();

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w42-monitor-'));
    try {
      const applied = Monitor.enqueueDeltaToDay2Queue({
        delta,
        queueRootDir: tmp,
        sourceLabel: 'test-district',
        dryRun: false,
        nowIso: '2026-12-08T00:00:00.000Z',
      });
      expect(applied.manifestPath).not.toBeNull();
      expect(fs.existsSync(applied.manifestPath)).toBe(true);

      const s1Path = path.join(tmp, 's1.json');
      const s2Path = path.join(tmp, 's2.json');
      fs.writeFileSync(s1Path, JSON.stringify(snap1), 'utf8');
      fs.writeFileSync(s2Path, JSON.stringify(snap2), 'utf8');
      const cliOut = execFileSync(process.execPath, [
        path.join(ROOT, 'dev-tools', 'site_pdf_monitor_cli.cjs'),
        'diff', s1Path, s2Path, '--queue-root', tmp, '--json',
      ], { encoding: 'utf8', shell: false });
      const parsed = JSON.parse(cliOut);
      expect(parsed.delta.counts).toEqual({ added: 1, modified: 1, removed: 1, unchanged: 1 });
      expect(parsed.enqueue.dryRun).toBe(true);
      expect(parsed.enqueue.totalDelta).toBe(2);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
