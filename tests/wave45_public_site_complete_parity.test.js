import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const ROOT = process.cwd();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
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

const LANES = {
  laneA: [
    { name: 'FeaturesToolkit', url: 'features.html' },
    { name: 'AccessibilityLab', url: 'accessibility_demo.html' },
    { name: 'CostPlanner', url: 'calculator.html' },
    { name: 'PrivacyArchitecture', url: 'privacy-architecture.html' },
  ],
  laneB: [
    { name: 'ForDistricts', url: 'for-districts.html' },
    { name: 'StudentsGuide', url: 'students.html' },
    { name: 'WhitePaper', url: 'whitepaper.html' },
    { name: 'RemediationHub', url: 'remediation.html' },
  ],
  laneC: [
    { name: 'AboutAlloFlow', url: 'about.html' },
    { name: 'DesktopDownload', url: 'download.html' },
    { name: 'NotFoundRecovery', url: '404.html' },
    { name: 'WalkthroughCopilot', url: 'walkthrough-copilot.html' },
  ],
};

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
  // Idle keep-alive sockets would hold close() open past the hook limit.
  if (server) { server.closeAllConnections?.(); await new Promise((r) => server.close(r)); }
}, 30000);

async function auditLane(apps) {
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
  let audits = 0;

  try {
    for (const app of apps) {
      for (const theme of THEMES) {
        const targetUrl = `${baseUrl}/${app.url}?${theme.query}`;
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(160);

        await page.evaluate(({ attr, cls }) => {
          const root = document.documentElement;
          root.classList.remove('dark', 'theme-dark', 'theme-contrast');
          root.removeAttribute('data-theme');
          root.removeAttribute('data-reading-theme');
          root.removeAttribute('data-allo-theme');
          for (const [k, v] of Object.entries(attr)) root.setAttribute(k, v);
          for (const c of cls) root.classList.add(c);
        }, theme);

        await page.waitForTimeout(100);

        await page.addScriptTag({ content: axeSource });
        const results = await page.evaluate(async () => {
          return window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
          });
        });

        audits += 1;
        for (const v of results.violations || []) {
          const sample = (v.nodes || []).slice(0, 4).map((n) => `${(n.target || []).join(' ')} :: ${n.failureSummary || ''}`).join(' | ');
          failures.push(`${app.name} [${theme.id}] ${v.id} (${v.impact}): ${sample}`);
        }
      }
    }
  } finally {
    await ctx.close();
  }

  return { audits, failures };
}

describe('Wave 45: Remaining Public Website, Interactive Demos, Shared Shell & Standalone Utilities WCAG 2.1 AA Parity (84 Live Chromium Audits)', () => {
  it('Lane A: Features, Accessibility Lab, Cost Planner & Privacy Architecture pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneA);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 150000);

  it('Lane B: For Districts, Students Guide, White Paper & Remediation Hub pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneB);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 150000);

  it('Lane C: About (about.css + promotion-wave3-shell.css), Desktop Download, 404 Recovery & Walkthrough Copilot pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneC);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 150000);
});
