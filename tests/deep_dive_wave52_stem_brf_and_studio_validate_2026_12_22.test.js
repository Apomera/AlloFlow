/**
 * Wave 52: STEM BRF normalization (preserving native UEB Greek/math signs while
 * eliminating empirically-dropped footnote/accent/Latin chars) + Studio POST /api/validate-package.
 */
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Exporters = require('../desktop/mcp/remediation_node_exporters.cjs');
const { createReviewServer } = require('../dev-tools/day2_review_server.cjs');

let activeServers = [];

afterEach(async () => {
  for (const s of activeServers) {
    try { await s.close(); } catch (_) {}
  }
  activeServers = [];
});

async function startTempStudio(tmpRoot) {
  const srv = createReviewServer({ rootDir: tmpRoot, port: 0, host: '127.0.0.1' });
  await srv.start();
  activeServers.push(srv);
  const addr = srv.server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { srv, baseUrl };
}

describe('Wave 52: STEM BRF normalization preserves native UEB & fixes real dropped chars', () => {
  it('preserves native UEB Greek/math signs (0 dropped) and eliminates dropped STEM footnote/Latin symbols', async () => {
    const html = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>STEM BRF</title></head><body><main>',
      '<h1>Quantum &amp; Bio Summary</h1>',
      '<p>Greek: α β γ δ ε λ μ π σ τ χ ω Δ Σ Ω</p>',
      '<p>Math: ± ≤ ≥ ≈ ≠ × ÷ ° ∞ ² ³ − ·</p>',
      '<p>Dropped-before: café´ note† second‡ 2∗3 37˚ ¨¸ Søren groß ınsight</p>',
      '</main></body></html>',
    ].join('\n');

    const r = await Exporters.exportAltFormatNode({ html, title: 'STEM BRF', format: 'brf' });
    expect(r.supported).toBe(true);
    expect(r.droppedCharacters).toBe(0);
    // Native UEB signs preserved (NOT downgraded to ASCII <=, >=, ^2, +/-)
    expect(r.brf).toContain('ALPHA');
    expect(r.brf).toContain(',DELTA');
    expect(r.brf).toContain('@<"7');
    expect(r.brf).toContain('@>"7');
    expect(r.brf).toContain('@5#B');
    expect(r.brf).toContain('"6_/-');
    expect(r.brf).toContain('DAGGER');
    expect(r.brf).toContain('DOUBLE-DAGGER');
    expect(r.normalizations.typographyCharsNormalized).toBeGreaterThanOrEqual(8);
  });

  it('keeps non-Latin author scripts honestly flagged as dropped rather than silently corrupted', async () => {
    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Author</title></head><body><p>Dr. مهدی — 2026</p></body></html>';
    const r = await Exporters.exportAltFormatNode({ html, title: 'Author', format: 'brf' });
    expect(r.droppedCharacters).toBe(4);
    expect(r.nonLatinOmitted).toBe(true);
    expect(r.reviewRequired).toBe(true);
  });
});

describe('Wave 52: Studio POST /api/validate-package preflight endpoint', () => {
  it('validates a root-confined showcase package, blocks traversal, and enforces CSRF', async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'w52-studio-val-'));
    try {
      const pkgDir = path.join(tmpRoot, 'my_showcase');
      fs.mkdirSync(pkgDir, { recursive: true });
      const cleanHtml = [
        '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">',
        '<meta name="robots" content="noindex, nofollow">',
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\';">',
        '<title>Sample</title></head><body>',
        '<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main">Skip</a></nav>',
        '<main id="main"><h1>Sample</h1><p>Draft only — not a compliance certification.</p></main>',
        '</body></html>',
      ].join('\n');
      fs.writeFileSync(path.join(pkgDir, 'index.html'), cleanHtml, 'utf8');
      fs.writeFileSync(path.join(pkgDir, '00_START_HERE.html'), cleanHtml, 'utf8');
      fs.writeFileSync(path.join(pkgDir, '404.html'), cleanHtml, 'utf8');
      fs.writeFileSync(path.join(pkgDir, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n', 'utf8');
      fs.writeFileSync(path.join(pkgDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');

      // Bad package with dead inline handler under script-src 'none'
      const badDir = path.join(tmpRoot, 'bad_showcase');
      fs.mkdirSync(badDir, { recursive: true });
      const badHtml = cleanHtml.replace('<p>', '<p onclick="alert(1)">');
      fs.writeFileSync(path.join(badDir, 'index.html'), badHtml, 'utf8');
      fs.writeFileSync(path.join(badDir, '00_START_HERE.html'), badHtml, 'utf8');

      const { srv, baseUrl } = await startTempStudio(tmpRoot);

      // Missing CSRF rejected
      const noCsrf = await fetch(`${baseUrl}/api/validate-package`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageDir: 'my_showcase' }),
      });
      expect(noCsrf.status).toBe(403);

      // Path traversal rejected
      const trav = await fetch(`${baseUrl}/api/validate-package`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': srv.csrfToken },
        body: JSON.stringify({ packageDir: '../../Windows' }),
      });
      expect(trav.status).toBe(400);

      // Clean showcase passes with 0 blockers / 0 warnings
      const okRes = await fetch(`${baseUrl}/api/validate-package`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': srv.csrfToken },
        body: JSON.stringify({ packageDir: 'my_showcase' }),
      });
      expect(okRes.status).toBe(200);
      const okJson = await okRes.json();
      expect(okJson.ok).toBe(true);
      expect(okJson.blockers).toEqual([]);
      expect(okJson.warnings).toEqual([]);
      expect(okJson.advisoryOnly).toBe(true);
      expect(okJson.complianceClaim).toBe(false);
      expect(okJson.checks.customNotFoundPage.pass).toBe(true);

      // Bad showcase returns structured blockers (cspInlineHandlers!)
      const badRes = await fetch(`${baseUrl}/api/validate-package`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': srv.csrfToken },
        body: JSON.stringify({ packageDir: 'bad_showcase' }),
      });
      expect(badRes.status).toBe(200);
      const badJson = await badRes.json();
      expect(badJson.ok).toBe(false);
      expect(badJson.blockers.length).toBeGreaterThan(0);
      expect(badJson.checks.cspInlineHandlers.pass).toBe(false);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
