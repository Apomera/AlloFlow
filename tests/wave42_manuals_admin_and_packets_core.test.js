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
    { name: 'EducatorEvaluationManual', url: 'educator-evaluation-manual.html', urlBootstrap: true },
    { name: 'SchoolRewardsManual', url: 'school-rewards-manual.html', urlBootstrap: true },
    { name: 'SchoolRewardsQuickCards', url: 'school-rewards-quick-cards.html', urlBootstrap: false },
    { name: 'DynamicAssessmentGuide', url: 'docs/dynamic_assessment_guide.html', urlBootstrap: true },
  ],
  laneB: [
    { name: 'EducatorEvaluationWorkspace', url: 'educator-evaluation.html', urlBootstrap: true },
    { name: 'EvaluationShareHelper', url: 'apps_script/educator_evaluation_share/Index.html', urlBootstrap: true },
    { name: 'GeometryWorldDemo', url: 'geometry_world_demo.html', urlBootstrap: true },
    { name: 'ClassroomImport', url: 'classroom-import.html', urlBootstrap: false },
  ],
  laneC: [
    { name: 'Changelog', url: 'changelog.html', urlBootstrap: true },
    { name: 'PacketsHub', url: 'packets.html', urlBootstrap: false },
    { name: 'PacketsVerify', url: 'packets-verify.html', urlBootstrap: false },
    { name: 'PacketsPictures', url: 'packets-pictures.html', urlBootstrap: false },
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
  if (server) await new Promise((r) => server.close(r));
});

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
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await page.waitForTimeout(140);

        if (app.urlBootstrap) {
          const appliedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
          const expectedDt = theme.attr['data-theme'];
          if (appliedTheme !== expectedDt) {
            failures.push(`${app.name} [${theme.id}] URL bootstrap expected data-theme="${expectedDt}", got "${appliedTheme}"`);
          }
        }

        await page.evaluate(({ attr, cls }) => {
          const root = document.documentElement;
          root.classList.remove('dark', 'theme-dark', 'theme-contrast');
          root.removeAttribute('data-theme');
          root.removeAttribute('data-reading-theme');
          root.removeAttribute('data-allo-theme');
          for (const [k, v] of Object.entries(attr)) root.setAttribute(k, v);
          for (const c of cls) root.classList.add(c);
        }, theme);

        if (app.prepare) await app.prepare(page);
        await page.waitForTimeout(80);

        await page.addScriptTag({ content: axeSource });
        const results = await page.evaluate(async () => {
          return window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
          });
        });

        audits += 1;
        for (const v of results.violations || []) {
          const sample = (v.nodes || []).slice(0, 3).map((n) => `${(n.target || []).join(' ')} :: ${n.failureSummary || ''}`).join(' | ');
          failures.push(`${app.name} [${theme.id}] ${v.id} (${v.impact}): ${sample}`);
        }
      }
    }
  } finally {
    await ctx.close();
  }

  return { audits, failures };
}

describe('Wave 42: Educator Manuals, Evaluation/Admin Companions, Geometry World Demo & Core Packet Stylesheets WCAG 2.1 AA Parity (84 Live Chromium Audits)', () => {
  it('Lane A: Educator Evaluation Manual, School Rewards Manual, Quick Cards & Dynamic Assessment Guide pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneA);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 90000);

  it('Lane B: Educator Evaluation Workspace, Evaluation Share Helper, Geometry World Demo & Classroom Import pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneB);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 90000);

  it('Lane C: Changelog, Packets Hub, Packets Verify & Packets Pictures pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneC);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 90000);
});
