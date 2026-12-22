import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

const THEMES = [
  { id: 'light', query: 'theme=light', attr: { 'data-theme': 'light' }, cls: [] },
  { id: 'warm', query: 'theme=warm', attr: { 'data-theme': 'warm', 'data-reading-theme': 'warm' }, cls: [] },
  { id: 'sepia', query: 'theme=sepia', attr: { 'data-theme': 'sepia', 'data-reading-theme': 'sepia' }, cls: [] },
  { id: 'dim', query: 'theme=dim', attr: { 'data-theme': 'dim', 'data-reading-theme': 'dim' }, cls: [] },
  { id: 'dark', query: 'theme=dark', attr: { 'data-theme': 'dark' }, cls: ['dark', 'theme-dark'] },
  { id: 'rtDark', query: 'readingTheme=dark', attr: { 'data-theme': 'dark', 'data-reading-theme': 'dark' }, cls: ['dark', 'theme-dark'] },
  { id: 'highContrast', query: 'theme=contrast', attr: { 'data-theme': 'contrast', 'data-reading-theme': 'highContrast' }, cls: ['theme-contrast'] },
];

const SHARED_FOOTER_PAGES = [
  'about.html', 'accessibility_demo.html', 'calculator.html', 'features.html',
  'feedback.html', 'for-districts.html', 'index.html', 'library.html',
  'manuals.html', 'principles.html', 'remediation.html', 'students.html',
  'tools.html', 'tour.html', 'ways-to-use.html', 'whitepaper.html',
];

function startStaticServer() {
  return new Promise((resolveServer) => {
    const server = http.createServer((req, res) => {
      try {
        const cleanUrl = (req.url || '/').split('?')[0].split('#')[0];
        const safeRel = path.normalize(cleanUrl).replace(/^(\.\.[\/\\])+/, '').replace(/^[\/\\]+/, '');
        const fullPath = path.join(ROOT, safeRel);
        if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(fullPath).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err && err.message ? err.message : err));
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolveServer({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

describe('AlloFlow Privacy Policy (privacy.html) — Rubric Coverage, Discoverability & 7-Theme WCAG 2.1 AA', () => {
  let server;
  let baseUrl;
  let browser;

  beforeAll(async () => {
    const srv = await startStaticServer();
    server = srv.server;
    baseUrl = srv.baseUrl;
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
    if (server) await new Promise((r) => server.close(r));
  });

  it('covers Common Sense Privacy & 1EdTech TrustEd Apps rubric items accurately without deceptive certification claims', () => {
    const html = read('privacy.html');

    // CSP, self-hosted assets, no third-party CDNs
    expect(html).toContain('http-equiv="Content-Security-Policy"');
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).toContain('vendor/lucide-promo-subset.min.js');
    expect(html).not.toContain('unpkg.com');
    expect(html).not.toContain('fonts.googleapis.com');

    // Dates, version history, and 30-day advance notice for material changes
    expect(html).toContain('Effective Date:');
    expect(html).toContain('Last Updated:');
    expect(html).toContain('30 days before');

    // Explicit rubric answers: zero accounts/DB, no sale/ads/profiling/AI training, children <13, breach notice, retention, rights, terms, contact
    for (const required of [
      // 2026-12-14: cf737513fd replaced the two "Zero ..." headings with narrower claims
      // (a school or outside service may need its own sign-in; optional services process some items).
      'No AlloFlow student sign-in',
      'Students can use practice files without an account.',
      'AlloFlow operates no central student records database.',
      'No sale or rental of data',
      'No advertisements',
      'No behavioral profiling',
      'No AI model training by AlloFlow',
      'Children Under 13 (COPPA Alignment)',
      'does not knowingly collect personal information online from children under 13',
      '14 days',
      '30 days',
      '0 persistent storage',
      'within 72 hours',
      'within 5 business days',
      'ECDSA P-256',
      'X-Wing (ML-KEM-768 + X25519)',
      '/.well-known/security.txt',
      'id="terms"',
      'GNU Affero General Public License v3.0',
      'aaron.pomeranz@maine.edu',
      'does not claim third-party statutory certification or Safe Harbor accreditation',
    ]) {
      expect(html, `privacy.html missing: ${required}`).toContain(required);
    }
  });

  it('links privacy.html in the shared footer of all 16 marketing pages, architecture docs, and sitemap.xml', () => {
    for (const page of SHARED_FOOTER_PAGES) {
      const src = read(page);
      const start = indexOfOrThrow(src, '<!-- shared footer links:start -->');
      const end = indexOfOrThrow(src, '<!-- shared footer links:end -->');
      expect(start, `${page} shared footer start`).toBeGreaterThanOrEqual(0);
      expect(src.slice(start, end), `${page} footer missing privacy.html`).toContain('href="privacy.html"');
    }
    expect(read('privacy-architecture.html')).toContain('href="privacy.html"');
    expect(read('docs/PRIVACY_ARCHITECTURE.md')).toContain('/privacy.html');
    const sitemap = read('sitemap.xml');
    expect(sitemap).toContain('/privacy.html');
    expect(sitemap).toContain('/privacy-architecture.html');
  });

  it('passes live Chromium axe-core WCAG 2.1 AA across all 7 themes with 0 violations and working mobile menu', async () => {
    const ctx = await browser.newContext({ bypassCSP: true, viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await page.route('**/*', (route) => {
      const reqUrl = route.request().url();
      if (reqUrl.startsWith(baseUrl) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
        return route.continue();
      }
      return route.abort();
    });

    const failures = [];
    try {
      for (const theme of THEMES) {
        await page.goto(`${baseUrl}/privacy.html?${theme.query}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(150);
        await page.evaluate(({ attr, cls }) => {
          const root = document.documentElement;
          root.classList.remove('dark', 'theme-dark', 'theme-contrast');
          root.removeAttribute('data-theme');
          root.removeAttribute('data-reading-theme');
          for (const [k, v] of Object.entries(attr)) root.setAttribute(k, v);
          for (const c of cls) root.classList.add(c);
        }, theme);
        await page.waitForTimeout(80);
        await page.addScriptTag({ content: axeSource });
        const results = await page.evaluate(async () => window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
        }));
        for (const v of results.violations || []) {
          const sample = (v.nodes || []).slice(0, 3).map((n) => `${(n.target || []).join(' ')} :: ${n.failureSummary || ''}`).join(' | ');
          failures.push(`[${theme.id}] ${v.id} (${v.impact}): ${sample}`);
        }
      }

      // Mobile viewport: menu button opens #mobileNav and Escape closes it cleanly
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${baseUrl}/privacy.html`, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(150);
      await page.click('.mobile-menu-btn');
      expect(await page.getAttribute('#mobileNav', 'aria-hidden')).toBe('false');
      await page.keyboard.press('Escape');
      expect(await page.getAttribute('#mobileNav', 'aria-hidden')).toBe('true');
    } finally {
      await ctx.close();
    }

    expect(failures).toEqual([]);
  }, 120000);
});
