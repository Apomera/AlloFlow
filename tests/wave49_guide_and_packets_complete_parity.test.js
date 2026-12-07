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
  { id: 'light', attr: { 'data-theme': 'light' }, cls: [] },
  { id: 'warm', attr: { 'data-theme': 'warm', 'data-reading-theme': 'warm' }, cls: [] },
  { id: 'sepia', attr: { 'data-theme': 'sepia', 'data-reading-theme': 'sepia' }, cls: [] },
  { id: 'dim', attr: { 'data-theme': 'dim', 'data-reading-theme': 'dim' }, cls: [] },
  { id: 'dark', attr: { 'data-theme': 'dark' }, cls: ['dark', 'theme-dark'] },
  { id: 'rtDark', attr: { 'data-theme': 'dark', 'data-reading-theme': 'dark' }, cls: ['dark', 'theme-dark'] },
  { id: 'highContrast', attr: { 'data-theme': 'contrast', 'data-reading-theme': 'highContrast' }, cls: ['theme-contrast'] },
];

const LANES = {
  laneA: [
    {
      name: 'GuideIndex',
      url: 'guide/index.html',
      prepare: async (page) => {
        await page.evaluate(() => {
          const toggle = document.getElementById('rt-toggle');
          if (toggle && toggle.getAttribute('aria-expanded') === 'false') toggle.click();
        });
      },
    },
    {
      name: 'GuideToolReference',
      url: 'guide/tool-reference.html',
    },
    {
      name: 'PacketsOpen',
      url: 'packets-open.html',
    },
    {
      name: 'PacketsVocab',
      url: 'packets-vocab.html',
    },
    {
      name: 'PacketsVoice',
      url: 'packets-voice.html',
    },
  ],
  laneB: [
    {
      name: 'PacketsMaze',
      url: 'packets-maze.html',
    },
    {
      name: 'PacketsReadAlong',
      url: 'packets-read-along.html',
    },
    {
      name: 'PacketsAAC',
      url: 'packets-aac.html',
    },
    {
      name: 'PacketsPlaylist',
      url: 'packets-playlist.html',
    },
    {
      name: 'PacketsSoundCheck',
      url: 'packets-sound-check.html',
    },
  ],
  laneC: [
    {
      name: 'PacketsMake',
      url: 'packets-make.html',
    },
    {
      name: 'PacketsCheck',
      url: 'packets-check.html',
    },
    {
      name: 'PacketsMathPractice',
      url: 'packets-math-practice.html',
    },
    {
      name: 'PacketsPresentExport',
      url: 'packets-present-export.html',
    },
    {
      name: 'PacketsPictures',
      url: 'packets-pictures.html',
    },
    {
      name: 'PacketsVerify',
      url: 'packets-verify.html',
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
      const targetUrl = `${baseUrl}/${app.url}`;
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(260);
      if (app.prepare) await app.prepare(page);
      await page.waitForTimeout(140);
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

describe('Wave 49 — Teacher Guide (27 Chapters) & Complete Clean Packets CSS (26/26) Live Chromium WCAG 2.1 AA Parity', () => {
  it('Lane A: Guide Index, Guide Tool Reference, Packets Open, Packets Vocab & Packets Voice pass 35 live Chromium WCAG 2.1 AA audits across all 7 themes', async () => {
    const { audits, failures } = await auditLane(LANES.laneA);
    expect(audits).toBe(35);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 180000);

  it('Lane B: Packets Maze, Packets Read Along, Packets AAC, Packets Playlist & Packets Sound Check pass 35 live Chromium WCAG 2.1 AA audits across all 7 themes', async () => {
    const { audits, failures } = await auditLane(LANES.laneB);
    expect(audits).toBe(35);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 180000);

  it('Lane C: Packets Make, Packets Check, Packets Math Practice, Packets Present Export, Packets Pictures & Packets Verify pass 42 live Chromium WCAG 2.1 AA audits across all 7 themes', async () => {
    const { audits, failures } = await auditLane(LANES.laneC);
    expect(audits).toBe(42);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 180000);
});
