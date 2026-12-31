#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_SCREENSHOT_DIR = 'C:\\Users\\cabba\\.gemini\\antigravity\\brain\\57b14328-1447-4995-91f4-034a837c9ded\\scratch\\qa_wave26';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const VIEWPORTS = [
  { id: 'mobile-390', width: 390, height: 844 },
  { id: 'tablet-768', width: 768, height: 1024 },
  { id: 'desktop-1280', width: 1280, height: 900 },
];

const THEMES = ['light', 'dusk', 'calm', 'hc'];

const SAMPLE_RESULTS = [
  {
    name: 'sample_phonics_1.json',
    mimeType: 'application/json',
    payload: {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-story-trail/1',
      packet: { id: 'story-trail-phonics-qa1', version: 'seed-qa1', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-phonics-qa1',
      revision: 'seed-qa1',
      lessonTitle: 'Digraphs (sh, ch, th)',
      learner: 'QAExplorerA',
      startedAt: '2026-12-20T10:00:00.000Z',
      finishedAt: '2026-12-20T10:03:00.000Z',
      durationMs: 180000,
      sessionId: 'st-qa-1a',
      trailMeta: { companion: 'pip', udl: { readAloud: true, vowelTint: true } },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
      ],
    },
  },
  {
    name: 'sample_phonics_2.json',
    mimeType: 'application/json',
    payload: {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-story-trail/1',
      packet: { id: 'story-trail-phonics-qa1', version: 'seed-qa1', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-phonics-qa1',
      revision: 'seed-qa1',
      lessonTitle: 'Digraphs (sh, ch, th)',
      learner: 'QAExplorerA',
      startedAt: '2026-12-28T10:00:00.000Z',
      finishedAt: '2026-12-28T10:03:00.000Z',
      durationMs: 170000,
      sessionId: 'st-qa-1b',
      trailMeta: { companion: 'pip', udl: { readAloud: true } },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1400, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
      ],
    },
  },
  {
    name: 'sample_math_1.json',
    mimeType: 'application/json',
    payload: {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-story-trail/1',
      packet: { id: 'story-trail-math-qa2', version: 'seed-qa2', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-qa2',
      revision: 'seed-qa2',
      lessonTitle: 'Bridge to 10',
      learner: 'QAExplorerB',
      startedAt: '2026-12-28T11:00:00.000Z',
      finishedAt: '2026-12-28T11:03:00.000Z',
      durationMs: 180000,
      sessionId: 'st-qa-2',
      trailMeta: { companion: 'bram', udl: { slowAudio: true, cpaFade: true } },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    },
  },
];

function createStaticServer(rootDir = ROOT) {
  const absRoot = path.resolve(rootDir);
  return http.createServer((req, res) => {
    try {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safeRel = reqPath.replace(/^\/+/, '');
      const fullPath = path.resolve(absRoot, safeRel || 'packets-story-trail.html');
      if (!fullPath.startsWith(absRoot)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }
      fs.stat(fullPath, (err, stat) => {
        if (err || !stat.isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        const mime = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
        fs.createReadStream(fullPath).pipe(res);
      });
    } catch (_e) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad request');
    }
  });
}

function summarizeCheckResults(checks) {
  const failed = checks.filter((c) => !c.ok);
  return {
    totalChecks: checks.length,
    passedChecks: checks.length - failed.length,
    failedChecks: failed.length,
    ok: failed.length === 0,
    failures: failed,
  };
}

async function inspectPageMetrics(page) {
  return page.evaluate(() => {
    const scrollW = document.documentElement.scrollWidth;
    const innerW = window.innerWidth;
    const overflowPx = Math.max(0, scrollW - innerW);
    const svgStyled = [];
    document.querySelectorAll('svg, svg *').forEach((el) => {
      if (el.hasAttribute('style')) {
        svgStyled.push({
          tag: el.tagName,
          cls: el.getAttribute('class') || '',
          style: (el.getAttribute('style') || '').slice(0, 80),
        });
      }
    });
    return { scrollW, innerW, overflowPx, svgInlineStyleCount: svgStyled.length, svgStyled: svgStyled.slice(0, 5) };
  });
}

async function isVisibleBox(page, selector) {
  const loc = page.locator(selector).first();
  if ((await loc.count()) === 0) return { present: false, visible: false, box: null };
  const box = await loc.boundingBox();
  const visible = !!(box && box.width > 0 && box.height > 0);
  return { present: true, visible, box };
}

async function applyTheme(page, themeId) {
  await page.evaluate((theme) => {
    const root = document.documentElement;
    const shell = document.querySelector('.st-shell');
    const udlKey = 'alloflow-story-trail-udl/1';
    let saved = {};
    try {
      saved = JSON.parse(window.localStorage.getItem(udlKey) || '{}') || {};
    } catch (_e) { saved = {}; }
    saved.duskMode = theme === 'dusk';
    saved.calm = theme === 'calm';
    try { window.localStorage.setItem(udlKey, JSON.stringify(saved)); } catch (_e) {}

    if (theme === 'hc') root.setAttribute('data-udl-hc', '1');
    else root.removeAttribute('data-udl-hc');

    if (shell) {
      shell.setAttribute('data-st-dusk', theme === 'dusk' ? '1' : '0');
      shell.setAttribute('data-st-calm', theme === 'calm' ? '1' : '0');
    }
    if (document.body) {
      document.body.setAttribute('data-st-dusk', theme === 'dusk' ? '1' : '0');
    }
  }, themeId);
}

async function runBrowserQa(opts = {}) {
  const { chromium } = require('playwright');
  const rootDir = opts.rootDir || ROOT;
  const screenshotDir = opts.screenshotDir || DEFAULT_SCREENSHOT_DIR;
  fs.mkdirSync(screenshotDir, { recursive: true });

  const server = createStaticServer(rootDir);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const checks = [];
  const screenshots = [];
  let browser = null;

  const pushCheck = (name, ok, detail = {}) => {
    checks.push({ name, ok: !!ok, ...detail });
  };

  try {
    browser = await chromium.launch({ headless: true });

    // 1. Audit packets-story-trail.html across 3 viewports x 4 themes
    for (const vp of VIEWPORTS) {
      for (const theme of THEMES) {
        const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
        const page = await context.newPage();
        const pageErrors = [];
        const failedRequests = [];
        page.on('pageerror', (err) => pageErrors.push(String(err && err.message ? err.message : err)));
        page.on('response', (res) => {
          const url = res.url();
          if (url.startsWith(baseUrl) && res.status() >= 400 && !url.endsWith('favicon.ico')) {
            failedRequests.push({ url, status: res.status() });
          }
        });

        // Pre-seed UDL prefs for Calm / Warm Dusk / HC BEFORE navigation so initial render reflects theme (including Wave 26 Calm tray collapse!)
        await page.addInitScript((t) => {
          try {
            window.localStorage.setItem('alloflow-story-trail-udl/1', JSON.stringify({
              calm: t === 'calm',
              duskMode: t === 'dusk',
            }));
          } catch (_e) {}
        }, theme);

        await page.goto(`${baseUrl}/packets-story-trail.html`, { waitUntil: 'networkidle' });
        await page.waitForSelector('.st-shell', { timeout: 15000 });
        if (theme === 'hc') {
          await applyTheme(page, 'hc');
        }
        await page.waitForTimeout(120);

        const metrics = await inspectPageMetrics(page);
        pushCheck(`story-trail/${vp.id}/${theme}:no-errors`, pageErrors.length === 0 && failedRequests.length === 0, { pageErrors, failedRequests });
        pushCheck(`story-trail/${vp.id}/${theme}:no-overflow`, metrics.overflowPx <= 1, { scrollW: metrics.scrollW, innerW: metrics.innerW, overflowPx: metrics.overflowPx });
        pushCheck(`story-trail/${vp.id}/${theme}:zero-svg-inline-style`, metrics.svgInlineStyleCount === 0, { svgInlineStyleCount: metrics.svgInlineStyleCount, svgStyled: metrics.svgStyled });

        // Core Wave 24–26 visual components visible
        const heroBox = await isVisibleBox(page, '.st-hero-frame');
        const weatherBox = await isVisibleBox(page, '[data-st-weather-fx]');
        const crestBox = await isVisibleBox(page, '[data-st-companion-crest]');
        const trayIsOpen = await page.evaluate(() => {
          const el = document.querySelector('[data-st-cottage-tray="1"]');
          return !!(el && el.open);
        });

        // Open the Explore rooms drawer (`[data-st-explore="1"]`) like a real user to audit the 4-tile Explorer Dock & Cottage Tray
        const exploreSummary = page.locator('[data-st-explore="1"] > summary').first();
        if ((await exploreSummary.count()) > 0) {
          const isExploreOpen = await page.evaluate(() => {
            const el = document.querySelector('[data-st-explore="1"]');
            return !!(el && el.open);
          });
          if (!isExploreOpen) {
            await exploreSummary.click();
            await page.waitForTimeout(80);
          }
        }
        const dockBox = await isVisibleBox(page, '[data-st-explore-dock="1"]');
        const dockIconCount = await page.locator('[data-st-explore-dock="1"] svg.st-tile-icon').count();
        const trayBox = await isVisibleBox(page, '[data-st-cottage-tray="1"]');
        const expandedMetrics = await inspectPageMetrics(page);

        pushCheck(`story-trail/${vp.id}/${theme}:hero-frame-visible`, heroBox.visible, { box: heroBox.box });
        pushCheck(`story-trail/${vp.id}/${theme}:weather-fx-visible`, weatherBox.visible, { box: weatherBox.box });
        pushCheck(`story-trail/${vp.id}/${theme}:companion-crest-visible`, crestBox.visible, { box: crestBox.box });
        pushCheck(`story-trail/${vp.id}/${theme}:explore-dock-4-icons`, dockBox.visible && dockIconCount === 4 && expandedMetrics.overflowPx <= 1, {
          visible: dockBox.visible, dockIconCount, overflowPx: expandedMetrics.overflowPx,
        });
        pushCheck(`story-trail/${vp.id}/${theme}:cottage-tray-state`, trayBox.visible && (theme === 'calm' ? !trayIsOpen : trayIsOpen), { visible: trayBox.visible, trayIsOpen, expectedOpen: theme !== 'calm' });

        // Capture requested Cottage screenshots
        if (vp.id === 'desktop-1280' && theme === 'light') {
          const out = path.join(screenshotDir, 'cottage_desktop_light.png');
          await page.screenshot({ path: out, fullPage: true });
          screenshots.push(out);
        } else if (vp.id === 'desktop-1280' && theme === 'dusk') {
          const out = path.join(screenshotDir, 'cottage_desktop_dusk.png');
          await page.screenshot({ path: out, fullPage: true });
          screenshots.push(out);
        } else if (vp.id === 'mobile-390' && theme === 'light') {
          const out = path.join(screenshotDir, 'cottage_mobile_390.png');
          await page.screenshot({ path: out, fullPage: true });
          screenshots.push(out);
        }

        // Deep interactive modal + Focused Home + Active Trail + Teacher Setup sweep on desktop light & mobile light
        if (theme === 'light' && (vp.id === 'desktop-1280' || vp.id === 'mobile-390')) {
          // Toggle Focused Home pill and confirm tray collapses cleanly
          const focusToggle = page.locator('[data-st-home-focus-toggle="1"]').first();
          if ((await focusToggle.count()) > 0) {
            await focusToggle.click();
            await page.waitForTimeout(80);
            const collapsedAfterToggle = await page.evaluate(() => {
              const el = document.querySelector('[data-st-cottage-tray="1"]');
              return !!(el && !el.open);
            });
            pushCheck(`story-trail/${vp.id}:focused-home-collapse`, collapsedAfterToggle, { collapsedAfterToggle });
            // Restore expanded
            await focusToggle.click();
            await page.waitForTimeout(60);
          } else {
            pushCheck(`story-trail/${vp.id}:focused-home-collapse`, false, { reason: 'missing [data-st-home-focus-toggle="1"]' });
          }

          // Sound Wall Modal (52 tiles + filter bar + zero SVG inline styles + screenshot on desktop)
          await page.locator('[data-st-open-sound-wall="1"]').first().click();
          await page.waitForSelector('[data-st-sound-wall="1"]', { timeout: 10000 });
          await page.waitForTimeout(80);
          const swTiles = await page.locator('[data-st-sound-wall="1"] .st-sound-wall-tile').count();
          const swFilters = await page.locator('[data-st-sw-filter-bar="1"] .st-sw-filter-chip').count();
          const swMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:modal-sound-wall`, swTiles === 52 && swFilters >= 6 && swMetrics.overflowPx <= 1 && swMetrics.svgInlineStyleCount === 0, {
            swTiles, swFilters, overflowPx: swMetrics.overflowPx, svgInlineStyleCount: swMetrics.svgInlineStyleCount,
          });
          if (vp.id === 'desktop-1280') {
            const out = path.join(screenshotDir, 'sound_wall_desktop.png');
            await page.screenshot({ path: out, fullPage: false });
            screenshots.push(out);
          }
          await page.keyboard.press('Escape');
          await page.waitForTimeout(60);

          // Study Cards Modal
          await page.locator('[data-st-open-deck="1"]').first().click();
          await page.waitForSelector('[data-st-study-deck="1"]', { timeout: 10000 });
          await page.waitForTimeout(60);
          const deckVis = await isVisibleBox(page, '[data-st-flip-card="1"]');
          const deckMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:modal-study-cards`, deckVis.visible && deckMetrics.overflowPx <= 1 && deckMetrics.svgInlineStyleCount === 0, {
            visible: deckVis.visible, overflowPx: deckMetrics.overflowPx, svgInlineStyleCount: deckMetrics.svgInlineStyleCount,
          });
          await page.keyboard.press('Escape');
          await page.waitForTimeout(60);

          // Trail Journal Modal
          await page.locator('[data-st-open-journal="1"]').first().click();
          await page.waitForSelector('[data-st-journal="1"]', { timeout: 10000 });
          await page.waitForTimeout(60);
          const jVis = await isVisibleBox(page, '[data-st-journal="1"]');
          const jMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:modal-trail-journal`, jVis.visible && jMetrics.overflowPx <= 1 && jMetrics.svgInlineStyleCount === 0, {
            visible: jVis.visible, overflowPx: jMetrics.overflowPx, svgInlineStyleCount: jMetrics.svgInlineStyleCount,
          });
          await page.keyboard.press('Escape');
          await page.waitForTimeout(60);

          // Stampbook Modal (8 SVG stamps)
          await page.locator('[data-st-open-stampbook="1"]').first().click();
          await page.waitForSelector('[data-st-stampbook="1"]', { timeout: 10000 });
          await page.waitForTimeout(60);
          const stampCount = await page.locator('[data-st-stampbook="1"] .st-stamp-card').count();
          const stampSvgCount = await page.locator('[data-st-stampbook="1"] svg.st-stamp-svg').count();
          const sbMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:modal-stampbook`, stampCount === 8 && stampSvgCount === 8 && sbMetrics.overflowPx <= 1 && sbMetrics.svgInlineStyleCount === 0, {
            stampCount, stampSvgCount, overflowPx: sbMetrics.overflowPx, svgInlineStyleCount: sbMetrics.svgInlineStyleCount,
          });
          await page.keyboard.press('Escape');
          await page.waitForTimeout(60);

          // Teacher Setup Grouped Printable Toolbars
          await page.evaluate(() => {
            const det = document.getElementById('st-teacher-setup');
            if (det) det.open = true;
          });
          await page.waitForTimeout(80);
          const setupGroupsVis = await isVisibleBox(page, '[data-st-setup-print-groups="1"]');
          const setupPrintBtns = await page.locator('[data-st-setup-print-groups="1"] button').count();
          const setupMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:teacher-setup-grouped-toolbar`, setupGroupsVis.visible && setupPrintBtns === 10 && setupMetrics.overflowPx <= 1, {
            visible: setupGroupsVis.visible, setupPrintBtns, overflowPx: setupMetrics.overflowPx,
          });
          await page.evaluate(() => {
            const det = document.getElementById('st-teacher-setup');
            if (det) det.open = false;
          });

          // Active Trail Stop (with Stop Landmark Crest)
          await page.locator('[data-st-action="start-trail"]').first().click();
          await page.waitForSelector('[data-st-stop-crest]', { timeout: 10000 });
          await page.waitForTimeout(100);
          const stopCrestVis = await isVisibleBox(page, '[data-st-stop-crest]');
          const trailMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:active-trail-stop-crest`, stopCrestVis.visible && trailMetrics.overflowPx <= 1 && trailMetrics.svgInlineStyleCount === 0, {
            visible: stopCrestVis.visible, overflowPx: trailMetrics.overflowPx, svgInlineStyleCount: trailMetrics.svgInlineStyleCount,
          });
        }

        await context.close();
      }
    }

    // 2. Audit packets-results.html at 390x844 and 1280x900
    for (const vp of [VIEWPORTS[0], VIEWPORTS[2]]) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      const pageErrors = [];
      const failedRequests = [];
      page.on('pageerror', (err) => pageErrors.push(String(err && err.message ? err.message : err)));
      page.on('response', (res) => {
        const url = res.url();
        if (url.startsWith(baseUrl) && res.status() >= 400 && !url.endsWith('favicon.ico')) {
          failedRequests.push({ url, status: res.status() });
        }
      });

      await page.goto(`${baseUrl}/packets-results.html`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#files', { state: 'attached', timeout: 15000 });

      const files = SAMPLE_RESULTS.map((s) => ({
        name: s.name,
        mimeType: s.mimeType,
        buffer: Buffer.from(JSON.stringify(s.payload), 'utf8'),
      }));
      await page.setInputFiles('#files', files);
      await page.waitForTimeout(250);
      const showBtn = page.locator('#show-results');
      if ((await showBtn.count()) > 0 && (await showBtn.isVisible())) {
        await showBtn.click();
      }
      await page.waitForSelector('[data-st-results-toolbar-groups="1"]', { timeout: 15000 });
      await page.waitForTimeout(100);

      const rMetrics = await inspectPageMetrics(page);
      const filterVis = await isVisibleBox(page, '[data-st-results-filter="1"]');
      const toolbarVis = await isVisibleBox(page, '[data-st-results-toolbar-groups="1"]');
      const groupCount = await page.locator('[data-st-results-toolbar-groups="1"] [data-st-action-group]').count();
      const btnCount = await page.locator('[data-st-results-toolbar-groups="1"] button').count();

      pushCheck(`results/${vp.id}:no-errors`, pageErrors.length === 0 && failedRequests.length === 0, { pageErrors, failedRequests });
      pushCheck(`results/${vp.id}:no-overflow`, rMetrics.overflowPx <= 1, { scrollW: rMetrics.scrollW, innerW: rMetrics.innerW, overflowPx: rMetrics.overflowPx });
      pushCheck(`results/${vp.id}:zero-svg-inline-style`, rMetrics.svgInlineStyleCount === 0, { svgInlineStyleCount: rMetrics.svgInlineStyleCount });
      pushCheck(`results/${vp.id}:filter-bar-and-grouped-toolbar`, filterVis.visible && toolbarVis.visible && groupCount === 3 && btnCount === 14, {
        filterVisible: filterVis.visible, toolbarVisible: toolbarVis.visible, groupCount, btnCount,
      });

      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  const summary = summarizeCheckResults(checks);
  return { ...summary, screenshots, checks };
}

if (require.main === module) {
  runBrowserQa()
    .then((report) => {
      console.log(JSON.stringify({
        ok: report.ok,
        totalChecks: report.totalChecks,
        passedChecks: report.passedChecks,
        failedChecks: report.failedChecks,
        screenshots: report.screenshots,
        failures: report.failures,
      }, null, 2));
      process.exit(report.ok ? 0 : 1);
    })
    .catch((err) => {
      console.error('QA runner crashed:', err && err.stack ? err.stack : err);
      process.exit(1);
    });
}

module.exports = {
  MIME_TYPES,
  VIEWPORTS,
  THEMES,
  SAMPLE_RESULTS,
  DEFAULT_SCREENSHOT_DIR,
  createStaticServer,
  summarizeCheckResults,
  runBrowserQa,
};
