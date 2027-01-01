#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_SCREENSHOT_DIR = 'C:\\Users\\cabba\\.gemini\\antigravity\\brain\\57b14328-1447-4995-91f4-034a837c9ded\\scratch\\qa_wave30';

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

        // Capture mobile 390 Cottage Home screenshot (verify horizontal hairline divider & consolidated tray)
        if (vp.id === 'mobile-390' && theme === 'light') {
          const dividerBox = await isVisibleBox(page, '.st-bar-divider');
          const dividerHorizontal = !!(dividerBox.visible && dividerBox.box && dividerBox.box.height <= 4 && dividerBox.box.width >= 100);
          pushCheck('story-trail/mobile-390/light:horizontal-bar-divider', dividerHorizontal, { box: dividerBox.box });
          const out = path.join(screenshotDir, 'cottage_mobile_390.png');
          await page.screenshot({ path: out, fullPage: true });
          screenshots.push(out);
        }

        // Deep interactive modal + Focused Home + Welcome Strip + More Rooms + Active Trail + Teacher Setup sweep on desktop light & mobile light
        if (theme === 'light' && (vp.id === 'desktop-1280' || vp.id === 'mobile-390')) {
          // Wave 28: Verify Daily Checklist is consolidated inside [data-st-cottage-tray="1"]
          const dailyInsideTray = await page.evaluate(() => {
            const tray = document.querySelector('[data-st-cottage-tray="1"]');
            if (!tray) return false;
            return !!(tray.querySelector('[data-st-daily-goals="1"], .st-daily-goals, .st-cozy-goals'));
          });
          pushCheck(`story-trail/${vp.id}:daily-checklist-inside-tray`, dailyInsideTray, { dailyInsideTray });

          // Wave 27: Verify More Cottage Rooms tray starts collapsed by default inside Explore
          const moreRoomsCollapsed = await page.evaluate(() => {
            const el = document.querySelector('[data-st-more-rooms="1"]');
            return !!(el && !el.open);
          });
          pushCheck(`story-trail/${vp.id}:more-rooms-collapsed-default`, moreRoomsCollapsed, { moreRoomsCollapsed });

          // Wave 27: Verify 3-step Welcome Strip is visible on first visit and dismissible cleanly
          const welcomeVis = await isVisibleBox(page, '[data-st-welcome-strip="1"]');
          let welcomeDismissed = false;
          if (welcomeVis.visible) {
            const dismissBtn = page.locator('[data-st-dismiss-welcome="1"]').first();
            if ((await dismissBtn.count()) > 0) {
              await dismissBtn.click();
              await page.waitForTimeout(80);
              welcomeDismissed = (await page.locator('[data-st-welcome-strip="1"]').count()) === 0;
            }
          }
          pushCheck(`story-trail/${vp.id}:welcome-strip-dismissible`, welcomeVis.visible && welcomeDismissed, {
            initiallyVisible: welcomeVis.visible, welcomeDismissed,
          });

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
            // Restore expanded (and re-open Explore drawer if Focused Home collapsed it!)
            await focusToggle.click();
            await page.waitForTimeout(80);
            const expSum2 = page.locator('[data-st-explore="1"] > summary').first();
            if ((await expSum2.count()) > 0) {
              const expOpen2 = await page.evaluate(() => {
                const el = document.querySelector('[data-st-explore="1"]');
                return !!(el && el.open);
              });
              if (!expOpen2) {
                await expSum2.click();
                await page.waitForTimeout(80);
              }
            }
          } else {
            pushCheck(`story-trail/${vp.id}:focused-home-collapse`, false, { reason: 'missing [data-st-home-focus-toggle="1"]' });
          }

          // Sound Wall Modal (52 tiles + filter bar + zero SVG inline styles)
          await page.locator('[data-st-open-sound-wall="1"]').first().click();
          await page.waitForSelector('[data-st-sound-wall="1"]', { timeout: 10000 });
          await page.waitForTimeout(80);
          const swTiles = await page.locator('[data-st-sound-wall="1"] .st-sound-wall-tile').count();
          const swFilters = await page.locator('[data-st-sw-filter-bar="1"] .st-sw-filter-chip').count();
          const swMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:modal-sound-wall`, swTiles === 52 && swFilters >= 6 && swMetrics.overflowPx <= 1 && swMetrics.svgInlineStyleCount === 0, {
            swTiles, swFilters, overflowPx: swMetrics.overflowPx, svgInlineStyleCount: swMetrics.svgInlineStyleCount,
          });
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

          // Wave 29 + 30: Story Garden Modal (6 plots, plant starter seed LIVE, Craft Shelf 3 recipes, Hear guide pill)
          await page.locator('[data-st-open-story-garden="1"]').first().click();
          await page.waitForSelector('[data-st-story-garden="1"]', { timeout: 10000 });
          await page.waitForTimeout(80);
          const gardenPlots = await page.locator('[data-st-story-garden="1"] [data-st-plot-idx]').count();
          const gardenSvgs = await page.locator('[data-st-story-garden="1"] svg.st-plot-svg').count();
          const plot0Box = await isVisibleBox(page, '[data-st-story-garden="1"] [data-st-plot-idx="0"] svg.st-plot-svg');
          const craftShelfVis = await isVisibleBox(page, '[data-st-craft-shelf="1"]');
          const craftCardCount = await page.locator('[data-st-craft-shelf="1"] [data-st-craft-id]').count();
          const gardenHowtoVis = await isVisibleBox(page, '[data-st-hear-garden="garden:howto"]');
          await page.locator('[data-st-story-garden="1"] [data-st-plot-idx="0"]').first().click();
          await page.waitForTimeout(100);
          const plot0StageAfter = await page.evaluate(() => {
            const svg = document.querySelector('[data-st-story-garden="1"] [data-st-plot-idx="0"] svg.st-plot-svg');
            return svg ? svg.getAttribute('data-st-plot-stage') : null;
          });
          const sgMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:modal-story-garden-plant`, gardenPlots === 6 && gardenSvgs === 6 && plot0Box.visible && plot0StageAfter === '0' && craftShelfVis.visible && craftCardCount === 3 && gardenHowtoVis.visible && sgMetrics.overflowPx <= 1 && sgMetrics.svgInlineStyleCount === 0, {
            gardenPlots, gardenSvgs, plot0Visible: plot0Box.visible, plot0StageAfter,
            craftShelfVisible: craftShelfVis.visible, craftCardCount, gardenHowtoVisible: gardenHowtoVis.visible,
            overflowPx: sgMetrics.overflowPx, svgInlineStyleCount: sgMetrics.svgInlineStyleCount,
          });
          if (vp.id === 'desktop-1280') {
            const outGarden = path.join(screenshotDir, 'story_garden_desktop.png');
            await page.screenshot({ path: outGarden, fullPage: false });
            screenshots.push(outGarden);
          }
          await page.keyboard.press('Escape');
          await page.waitForTimeout(60);

          // Wave 29 + 30: Village Notice Board Modal (3 neighbor favor cards + Hear guide pill, zero overflow, zero SVG inline styles)
          await page.locator('[data-st-open-notice-board="1"]').first().click();
          await page.waitForSelector('[data-st-notice-board="1"]', { timeout: 10000 });
          await page.waitForTimeout(80);
          const noticeCards = await page.locator('[data-st-notice-board="1"] [data-st-notice-id]').count();
          const firstNoticeBox = await isVisibleBox(page, '[data-st-notice-board="1"] [data-st-notice-id]');
          const noticeHowtoVis = await isVisibleBox(page, '[data-st-hear-garden="garden:notice_howto"]');
          const nbMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:modal-notice-board`, noticeCards === 3 && firstNoticeBox.visible && noticeHowtoVis.visible && nbMetrics.overflowPx <= 1 && nbMetrics.svgInlineStyleCount === 0, {
            noticeCards, firstNoticeVisible: firstNoticeBox.visible, noticeHowtoVisible: noticeHowtoVis.visible,
            overflowPx: nbMetrics.overflowPx, svgInlineStyleCount: nbMetrics.svgInlineStyleCount,
          });
          if (vp.id === 'desktop-1280') {
            const outNotice = path.join(screenshotDir, 'notice_board_desktop.png');
            await page.screenshot({ path: outNotice, fullPage: false });
            screenshots.push(outNotice);
          }
          await page.keyboard.press('Escape');
          await page.waitForTimeout(60);

          // Teacher Setup Grade-Band Quick-Start & Collapsible Printables Drawer (Wave 27) + Grouped Printable Toolbars
          await page.evaluate(() => {
            const det = document.getElementById('st-teacher-setup');
            if (det) det.open = true;
          });
          await page.waitForTimeout(80);
          const qsBarVis = await isVisibleBox(page, '[data-st-grade-quickstart="1"]');
          const qsBandCount = await page.locator('[data-st-grade-quickstart="1"] [data-st-qs-band]').count();
          const cozyToggleVis = await isVisibleBox(page, '[data-st-toggle-cozy-garden="1"]');
          const cozyToggleChecked = await page.evaluate(() => {
            const el = document.querySelector('[data-st-toggle-cozy-garden="1"]');
            return !!(el && el.checked);
          });
          const drawerStartsClosed = await page.evaluate(() => {
            const dr = document.querySelector('[data-st-printables-drawer="1"]');
            return !!(dr && !dr.open);
          });
          pushCheck(`story-trail/${vp.id}:teacher-setup-quickstart-and-drawer`, qsBarVis.visible && qsBandCount === 4 && cozyToggleVis.visible && cozyToggleChecked && drawerStartsClosed, {
            qsVisible: qsBarVis.visible, qsBandCount, cozyToggleVisible: cozyToggleVis.visible, cozyToggleChecked, drawerStartsClosed,
          });
          if (vp.id === 'desktop-1280') {
            await page.locator('#st-teacher-setup').scrollIntoViewIfNeeded();
            await page.waitForTimeout(60);
            const outSetup = path.join(screenshotDir, 'teacher_setup_expanded.png');
            await page.locator('#st-teacher-setup').screenshot({ path: outSetup });
            screenshots.push(outSetup);
          }
          await page.evaluate(() => {
            const dr = document.querySelector('[data-st-printables-drawer="1"]');
            if (dr) dr.open = true;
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

          // Active Phonics Trail Stop (Question Pill, Stop Landmark Crest, Unified Helper Footer Bar)
          await page.locator('[data-st-action="start-trail"]').first().click();
          await page.waitForSelector('[data-st-stop-crest]', { timeout: 10000 });
          await page.waitForTimeout(120);
          const stopCrestVis = await isVisibleBox(page, '[data-st-stop-crest]');
          const qPillVis = await isVisibleBox(page, '[data-st-q-pill="1"]');
          const helperBarVis = await isVisibleBox(page, '[data-st-stop-helper-bar="1"]');
          const trailMetrics = await inspectPageMetrics(page);
          pushCheck(`story-trail/${vp.id}:active-phonics-stop`, stopCrestVis.visible && qPillVis.visible && helperBarVis.visible && trailMetrics.overflowPx <= 1 && trailMetrics.svgInlineStyleCount === 0, {
            stopCrest: stopCrestVis.visible, qPill: qPillVis.visible, helperBar: helperBarVis.visible,
            overflowPx: trailMetrics.overflowPx, svgInlineStyleCount: trailMetrics.svgInlineStyleCount,
          });
          if (vp.id === 'desktop-1280') {
            const outPhonics = path.join(screenshotDir, 'active_phonics_stop.png');
            await page.locator('.st-shell').screenshot({ path: outPhonics });
            screenshots.push(outPhonics);

            // Switch to 1–2 Add & Sub via Grade-Band Quick-Start and verify Active Math Stop
            await page.evaluate(() => {
              const det = document.getElementById('st-teacher-setup');
              if (det) det.open = true;
            });
            await page.waitForTimeout(60);
            await page.locator('[data-st-qs-band="g12-math"]').first().click();
            await page.waitForTimeout(100);
            await page.evaluate(() => {
              const det = document.getElementById('st-teacher-setup');
              if (det) det.open = false;
            });
            await page.waitForTimeout(80);
            await page.locator('[data-st-action="start-trail"]').first().click();
            await page.waitForSelector('[data-st-stop-crest]', { timeout: 10000 });
            await page.waitForTimeout(120);
            const mathCrestVis = await isVisibleBox(page, '[data-st-stop-crest]');
            const mathQPillVis = await isVisibleBox(page, '[data-st-q-pill="1"]');
            const mathMetrics = await inspectPageMetrics(page);
            pushCheck('story-trail/desktop-1280:active-math-stop', mathCrestVis.visible && mathQPillVis.visible && mathMetrics.overflowPx <= 1 && mathMetrics.svgInlineStyleCount === 0, {
              stopCrest: mathCrestVis.visible, qPill: mathQPillVis.visible,
              overflowPx: mathMetrics.overflowPx, svgInlineStyleCount: mathMetrics.svgInlineStyleCount,
            });
            const outMath = path.join(screenshotDir, 'active_math_stop.png');
            await page.locator('.st-shell').screenshot({ path: outMath });
            screenshots.push(outMath);
          }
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
      await page.waitForSelector('[data-st-results-toolbar-groups="1"], #state-results:not([hidden])', { timeout: 15000 });
      await page.waitForTimeout(100);

      const rMetrics = await inspectPageMetrics(page);
      const hasGroupedToolbar = (await page.locator('[data-st-results-toolbar-groups="1"]').count()) > 0;
      const filterVis = await isVisibleBox(page, '[data-st-results-filter="1"]');
      const nextStepsVis = await isVisibleBox(page, '[data-st-next-steps-card="1"]');
      const nextStepCount = await page.locator('[data-st-next-steps-card="1"] [data-st-next-step]').count();
      const toolbarVis = await isVisibleBox(page, '[data-st-results-toolbar-groups="1"]');
      const groupCount = await page.locator('[data-st-results-toolbar-groups="1"] [data-st-action-group]').count();
      const btnCount = await page.locator('[data-st-results-toolbar-groups="1"] button').count();
      const stateResultsVis = await isVisibleBox(page, '#state-results');

      pushCheck(`results/${vp.id}:no-errors`, pageErrors.length === 0 && failedRequests.length === 0, { pageErrors, failedRequests });
      pushCheck(`results/${vp.id}:no-overflow`, rMetrics.overflowPx <= 1, { scrollW: rMetrics.scrollW, innerW: rMetrics.innerW, overflowPx: rMetrics.overflowPx });
      pushCheck(`results/${vp.id}:zero-svg-inline-style`, rMetrics.svgInlineStyleCount === 0, { svgInlineStyleCount: rMetrics.svgInlineStyleCount });
      if (hasGroupedToolbar) {
        pushCheck(`results/${vp.id}:next-steps-card`, nextStepsVis.visible && nextStepCount === 3, {
          visible: nextStepsVis.visible, nextStepCount,
        });
        pushCheck(`results/${vp.id}:filter-bar-and-grouped-toolbar`, filterVis.visible && toolbarVis.visible && groupCount === 3 && btnCount === 14, {
          filterVisible: filterVis.visible, toolbarVisible: toolbarVis.visible, groupCount, btnCount,
        });
      } else {
        pushCheck(`results/${vp.id}:state-results-loaded`, stateResultsVis.visible, {
          stateResultsVisible: stateResultsVis.visible,
        });
      }
      if (vp.id === 'desktop-1280') {
        const outResults = path.join(screenshotDir, 'results_reader_loaded.png');
        const shotSel = hasGroupedToolbar ? '[data-st-mastery-matrix="1"]' : '#state-results';
        await page.locator(shotSel).first().scrollIntoViewIfNeeded();
        await page.waitForTimeout(60);
        await page.locator(shotSel).first().screenshot({ path: outResults });
        screenshots.push(outResults);
      }

      await context.close();
    }

    // 3. Wave 31–32 Permanent Visual & Interactive Guards (Living Cottage keepsakes, Windowbox & Porch Garden/Notice Post, Slide-to-Blend Rail)
    {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', (err) => pageErrors.push(String(err && err.message ? err.message : err)));
      await page.addInitScript(() => {
        try {
          window.localStorage.setItem('alloflow-story-trail-cottage/1', JSON.stringify({
            version: 1, day: 4, companion: 'pip', wallPalette: 'parchment', weatherPref: 'sunny-meadow',
            unlockedIds: ['brass-lamp', 'tea-set', 'storybook-shelf'],
            unlockedRooms: { porch: true, observatory: false },
            placed: {},
            storyGarden: {
              seeds: { clover: 2 },
              plots: [
                { cropId: 'clover', stage: 0 },
                { cropId: 'honeybell', stage: 1 },
                { cropId: 'lantern-fern', stage: 2 },
                { cropId: 'starberry', stage: 3 },
                null,
                null,
              ],
              harvested: {},
              hearts: {},
              noticesClaimed: [],
              crafted: ['pressed-garland', 'herbal-kettle', 'starlight-bouquet'],
            },
          }));
        } catch (_e) {}
      });
      await page.goto(`${baseUrl}/packets-story-trail.html`, { waitUntil: 'networkidle' });
      await page.waitForSelector('.st-cottage-svg', { timeout: 15000 });
      await page.waitForTimeout(100);
      const cottageW31 = await page.evaluate(() => ({
        keepsakes: document.querySelectorAll('[data-st-cottage-keepsake]').length,
        windowGarden: !!document.querySelector('[data-st-cottage-window-garden="1"]'),
      }));
      const cottageMetrics = await inspectPageMetrics(page);
      pushCheck('story-trail/wave31-32:living-cottage-keepsakes-and-windowbox',
        pageErrors.length === 0 && cottageW31.keepsakes === 3 && cottageW31.windowGarden && cottageMetrics.overflowPx <= 1 && cottageMetrics.svgInlineStyleCount === 0,
        { pageErrors, ...cottageW31, overflowPx: cottageMetrics.overflowPx, svgInlineStyleCount: cottageMetrics.svgInlineStyleCount });

      // Switch to Front Porch and verify living raised garden bed + wooden notice post
      const porchBtn = page.locator('.st-room-tab', { hasText: /Front Porch/i }).first();
      await porchBtn.click();
      await page.waitForSelector('.st-porch-svg', { timeout: 10000 });
      await page.waitForTimeout(80);
      const porchW32 = await page.evaluate(() => ({
        gardenBed: !!document.querySelector('[data-st-porch-garden-bed="1"]'),
        noticePost: !!document.querySelector('[data-st-porch-notice-post="1"]'),
      }));
      const porchMetrics = await inspectPageMetrics(page);
      pushCheck('story-trail/wave31-32:porch-garden-bed-and-notice-post',
        pageErrors.length === 0 && porchW32.gardenBed && porchW32.noticePost && porchMetrics.overflowPx <= 1 && porchMetrics.svgInlineStyleCount === 0,
        { pageErrors, ...porchW32, overflowPx: porchMetrics.overflowPx, svgInlineStyleCount: porchMetrics.svgInlineStyleCount });
      const outPorch = path.join(screenshotDir, 'porch_living_garden_desktop.png');
      await page.locator('.st-hero-frame').screenshot({ path: outPorch });
      screenshots.push(outPorch);

      // Verify Slide-to-Blend Finger-Sweep Rail + Hear sweep tip live in Phonics Trail
      await page.locator('[data-st-action="start-trail"]').first().click();
      await page.waitForSelector('[data-st-choice]', { timeout: 10000 });
      const chLoc = page.locator('[data-st-choice]');
      const chCount = await chLoc.count();
      for (let ci = 0; ci < chCount; ci++) {
        if ((await page.locator('[data-st-blend-rail="1"]').count()) > 0) break;
        await chLoc.nth(ci).click();
        await page.waitForTimeout(60);
      }
      await page.waitForSelector('[data-st-blend-slider="1"]', { timeout: 10000 });
      await page.evaluate(() => {
        const sl = document.querySelector('[data-st-blend-slider="1"]');
        if (sl) { sl.value = '2'; sl.dispatchEvent(new Event('input', { bubbles: true })); }
      });
      await page.waitForTimeout(60);
      const railW32 = await page.evaluate(() => ({
        railPresent: !!document.querySelector('[data-st-blend-rail="1"]'),
        tipBtn: !!document.querySelector('[data-st-hear-blend-rail="1"]'),
        litBeads: document.querySelectorAll('[data-st-bead-lit="1"]').length,
      }));
      const railMetrics = await inspectPageMetrics(page);
      pushCheck('story-trail/wave31-32:slide-to-blend-finger-rail',
        pageErrors.length === 0 && railW32.railPresent && railW32.tipBtn && railW32.litBeads === 2 && railMetrics.overflowPx <= 1 && railMetrics.svgInlineStyleCount === 0,
        { pageErrors, ...railW32, overflowPx: railMetrics.overflowPx, svgInlineStyleCount: railMetrics.svgInlineStyleCount });

      // Wave 33-34: Multi-paragraph Fluent passage (read45) + Text-Evidence Badge + Calm Fluency Check panel
      await page.goto(`${baseUrl}/packets-story-trail.html?w33=1#listening=read45`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-st-action="listen-library"]', { timeout: 15000 });
      await page.locator('[data-st-action="listen-library"]').first().click();
      await page.waitForSelector('dialog[open].st-listen-room', { timeout: 10000 });
      await page.waitForSelector('[data-st-open-fluency="1"]', { timeout: 10000 });
      // Click sentence 3 (index 2) to prove Q1 text evidence on read45
      await page.locator('[data-st-listen-line="2"]').click();
      await page.locator('[data-st-open-fluency="1"]').click();
      await page.waitForTimeout(80);
      const w33 = await page.evaluate(() => {
        const dlg = document.querySelector('dialog[open].st-listen-room');
        const panel = dlg && dlg.querySelector('[data-st-fluency-panel="1"]');
        const evLine = dlg && dlg.querySelector('[data-st-evidence-match="1"]');
        return {
          listeningId: dlg ? dlg.dataset.stListening : '',
          paraBreaks: dlg ? dlg.querySelectorAll('.st-reading-row.st-para-break').length : 0,
          panelVisible: !!(panel && !panel.hidden),
          rubricChips: panel ? panel.querySelectorAll('[data-st-fluency-rubric-item]').length : 0,
          fluencyTipBtn: !!(panel && panel.querySelector('[data-st-hear-fluency-tip="1"]')),
          evidenceBadge: evLine && evLine.querySelector('.st-evidence-badge') ? evLine.querySelector('.st-evidence-badge').textContent.trim() : '',
        };
      });
      const w33Metrics = await inspectPageMetrics(page);
      pushCheck('story-trail/wave33-34:fluent-read45-evidence-and-fluency-panel',
        pageErrors.length === 0 && w33.listeningId === 'read45' && w33.paraBreaks === 2 && w33.panelVisible && w33.rubricChips === 3 && w33.fluencyTipBtn && w33.evidenceBadge === 'Evidence · Q1' && w33Metrics.overflowPx <= 1 && w33Metrics.svgInlineStyleCount === 0,
        { pageErrors, ...w33, overflowPx: w33Metrics.overflowPx, svgInlineStyleCount: w33Metrics.svgInlineStyleCount });
      const outW33 = path.join(screenshotDir, 'fluency_panel_read45_desktop.png');
      await page.locator('dialog[open].st-listen-room').screenshot({ path: outW33 });
      screenshots.push(outW33);

      // Wave 35: Complete Q1..Q3 on read45 to verify Oral Retell Evidence Anchors & "I retold it aloud!" mastery button
      await page.locator('[data-st-practice="listen-next"]').click();
      await page.locator('[data-st-listen-line="5"]').click();
      await page.locator('[data-st-practice="listen-next"]').click();
      await page.locator('[data-st-listen-line="6"]').click();
      await page.locator('[data-st-practice="listen-next"]').click();
      await page.waitForSelector('[data-st-retell-anchors="1"]', { timeout: 10000 });
      await page.locator('[data-st-retell-done="1"]').click();
      await page.locator('[data-st-retell-anchor="2"]').click();
      await page.waitForTimeout(80);
      const w35 = await page.evaluate(() => {
        const dlg = document.querySelector('dialog[open].st-listen-room');
        const anchorCount = dlg ? dlg.querySelectorAll('[data-st-retell-anchors="1"] button.st-retell-anchor-chip').length : 0;
        const retellPressed = dlg && dlg.querySelector('[data-st-retell-done="1"]') ? dlg.querySelector('[data-st-retell-done="1"]').getAttribute('aria-pressed') : '';
        const anchorCurrent = dlg && dlg.querySelector('[data-st-retell-anchor="2"]') ? dlg.querySelector('[data-st-retell-anchor="2"]').getAttribute('aria-current') : '';
        const lineCurrent = !!(dlg && dlg.querySelector('[data-st-listen-line="2"].st-listen-current'));
        return { anchorCount, retellPressed, anchorCurrent, lineCurrent };
      });
      const w35Metrics = await inspectPageMetrics(page);
      pushCheck('story-trail/wave35-36:interactive-retell-anchors-and-oral-retell',
        pageErrors.length === 0 && w35.anchorCount === 3 && w35.retellPressed === 'true' && w35.anchorCurrent === 'true' && w35.lineCurrent && w35Metrics.overflowPx <= 1 && w35Metrics.svgInlineStyleCount === 0,
        { pageErrors, ...w35, overflowPx: w35Metrics.overflowPx, svgInlineStyleCount: w35Metrics.svgInlineStyleCount });
      const outW35 = path.join(screenshotDir, 'retell_anchors_read45_desktop.png');
      await page.locator('dialog[open].st-listen-room').screenshot({ path: outW35 });
      screenshots.push(outW35);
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
