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
    {
      name: 'RecipeLabWorkspaceDrawer',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          ['#sceneToolDrawer', '#sceneMoreViews', '#sceneGestureGuide'].forEach((sel) => {
            const el = document.querySelector(sel);
            if (el) el.open = true;
          });
        });
      },
    },
    {
      name: 'KitchenStudioTouchPanel',
      url: 'stem_lab/kitchen_studio/index.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          document.querySelectorAll('.studio-touch details, .studio-keyboard, .studio-feedback').forEach((el) => {
            if ('open' in el) el.open = true;
          });
        });
      },
    },
    {
      name: 'RecipeLabHandsBench',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          document.querySelectorAll('.hands-shortcuts, .pan-placement-tools, .water-handling-tools, .pasta-stir-tools, .garlic-prep-tools').forEach((el) => {
            if ('open' in el) el.open = true;
          });
        });
      },
    },
    {
      name: 'RecipeLabFocusControls',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          ['#fullControls', '#checkTimers', '#sceneClockSettings'].forEach((sel) => {
            const el = document.querySelector(sel);
            if (el) el.open = true;
          });
        });
      },
    },
  ],
  laneB: [
    {
      name: 'RecipeLabSauceReplay',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          const launcher = document.querySelector('#rescueLauncher');
          if (launcher) launcher.open = true;
          const ledger = document.querySelector('.sauce-changes-ledger');
          if (ledger) ledger.open = true;
        });
      },
    },
    {
      name: 'RecipeLabServingStudio',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          const btn = document.querySelector('[data-bench="finish"]');
          if (btn) btn.click();
          document.querySelectorAll('.serving-studio, .serving-tools, .serving-adjustments').forEach((el) => {
            if ('open' in el) el.open = true;
          });
        });
      },
    },
    {
      name: 'RecipeLabHandwashing',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          const det = document.querySelector('#handwashingLesson');
          if (det) det.open = true;
        });
      },
    },
    {
      name: 'RecipeLabPanChoice',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          const det = document.querySelector('#panChoiceLesson');
          if (det) det.open = true;
        });
      },
    },
  ],
  laneC: [
    {
      name: 'RecipeLabTimerWinding',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          const det = document.querySelector('#timerWindingLesson');
          if (det) det.open = true;
        });
      },
    },
    {
      name: 'RecipeLabVesselWatch',
      url: 'stem_lab/kitchen_studio/recipe_lab.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          const det = document.querySelector('#sceneVesselWatch');
          if (det) det.open = true;
        });
      },
    },
    {
      name: 'WordGardenDemo',
      url: 'garden_demo.html',
    },
    {
      name: 'SpeechDeviceTest',
      url: 'speech_device_test.html',
    },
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
      const targetUrl = `${baseUrl}/${app.url}`;
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(220);
      if (app.prepare) await app.prepare(page);
      await page.waitForTimeout(120);
      await page.addScriptTag({ content: axeSource });

      for (const theme of THEMES) {
        await page.evaluate(({ attr, cls }) => {
          const root = document.documentElement;
          root.classList.remove('dark', 'theme-dark', 'theme-contrast');
          root.removeAttribute('data-theme');
          root.removeAttribute('data-reading-theme');
          root.removeAttribute('data-allo-theme');
          for (const [k, v] of Object.entries(attr)) root.setAttribute(k, v);
          for (const c of cls) root.classList.add(c);
        }, theme);

        await page.waitForTimeout(90);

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

describe('Wave 46: Kitchen Lab 3D Interactive Sub-Panels & Standalone Word Garden / Speech Speed Demos WCAG 2.1 AA Parity (84 Live Chromium Audits)', () => {
  it('Lane A: Recipe Lab Workspace Drawer, Kitchen Studio Touch, Hands Bench & Focus Controls pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneA);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 180000);

  it('Lane B: Sauce Replay/Rescue, Serving Studio, Handwashing Lesson & Pan Choice Lesson pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneB);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 180000);

  it('Lane C: Timer Winding Lesson, Vessel Watch Panel, Word Garden Demo & Speech Speed Check pass WCAG 2.1 AA across all 7 themes (28 audits)', async () => {
    const { audits, failures } = await auditLane(LANES.laneC);
    expect(audits).toBe(28);
    expect(failures).toEqual([]);
  }, 180000);
});
