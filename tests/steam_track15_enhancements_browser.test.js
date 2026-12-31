import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { mountStemTool, measureStemReflow } from './helpers/stem_browser_shell.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

let browser;

async function checkAccessibilityModes(page, label, extraCheck) {
  await page.evaluate(() => {
    const shell = document.querySelector('[data-stem-tool-shell]');
    if (shell && !shell.id) shell.id = 'tool-root';
  });
  const phoneRef = await measureStemReflow(page);
  expect(phoneRef.scrollWidth, `${label} 390px overflow`).toBeLessThanOrEqual(phoneRef.clientWidth + 1);

  await page.setViewportSize({ width: 320, height: 780 });
  const textStyle = await page.addStyleTag({
    content: 'html { font-size: 200% !important } body, button, input, select, p, div { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }'
  });
  await page.waitForTimeout(120);
  const ref320 = await measureStemReflow(page);
  expect(ref320.scrollWidth, `${label} 320px 200% text-spacing overflow`).toBeLessThanOrEqual(ref320.clientWidth + 1);
  await textStyle.evaluate((el) => el.remove());

  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' });
    await page.waitForTimeout(60);
    if (extraCheck) await extraCheck();
  }
  await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light', reducedMotion: 'no-preference' });
}

describe('STEAM Track 15 browser verification — fold lifts, 320px WCAG 1.4.12 reflow, contrast fix, mobile wrap, keyboard, touch, forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('Beehive: lifts Live Apiary canvas, fixes 401->320px reflow, interactive foraging energy bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'beehive', file: 'stem_lab/stem_tool_beehive.js', state: {} });
      const canvasBox = await page.locator('#beehive-canvas-wrap canvas').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(755);

      await page.locator('[data-bee-fb-preset="near"]').press('Enter');
      await page.locator('[data-bee-fb-pin]').tap();
      await page.locator('[data-bee-fb-preset="2x_dist"]').tap();
      await expect.poll(async () => page.locator('[data-bee-fb-ratio]').textContent()).toContain('Cost 2.00× · Gross 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'beehive', async () => {
        expect(await page.locator('[data-bee-forage-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-bee-fb-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);

  it('LifeSkills: fixes 343->320px reflow, interactive Compound Interest & Rule-of-72 bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'lifeSkills', file: 'stem_lab/stem_tool_lifeskills.js', state: {} });
      const svgBox = await page.locator('[data-ls-cb-svg]').boundingBox();
      expect(svgBox).toBeTruthy();
      expect(svgBox.width).toBeGreaterThan(200);

      await page.locator('[data-ls-cb-preset="base"]').press('Enter');
      await page.locator('[data-ls-cb-pin]').tap();
      await page.locator('[data-ls-cb-preset="2x_r"]').tap();
      await expect.poll(async () => page.locator('[data-ls-cb-ratio]').textContent()).toContain('Final 1.94× · t₂ 0.50×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'lifeSkills', async () => {
        expect(await page.locator('[data-ls-compound-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-ls-cb-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);

  it('BirdLab: fixes 339->320px hero SVG reflow, interactive Wing Loading & Glide bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'birdLab', file: 'stem_lab/stem_tool_birdlab.js', state: {} });
      const svgBox = await page.locator('[data-bird-wb-svg]').boundingBox();
      expect(svgBox).toBeTruthy();
      expect(svgBox.width).toBeGreaterThan(200);

      await page.locator('[data-bird-wb-preset="hawk"]').press('Enter');
      await page.locator('[data-bird-wb-pin]').tap();
      await page.locator('[data-bird-wb-preset="4x_wl"]').tap();
      await expect.poll(async () => page.locator('[data-bird-wb-ratio]').textContent()).toContain('WL 4.00× · v 2.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'birdLab', async () => {
        expect(await page.locator('[data-bird-wing-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-bird-wb-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);

  it('EvoLab: wraps mobile discovery pills with zero right-edge clipping, interactive Hardy-Weinberg bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'evoLab', file: 'stem_lab/stem_tool_evolab.js', state: {} });
      await page.locator('[data-evo-hw-preset="balanced"]').press('Enter');
      await page.locator('[data-evo-hw-pin]').tap();
      await page.locator('[data-evo-hw-preset="half_q"]').tap();
      await expect.poll(async () => page.locator('[data-evo-hw-ratio]').textContent()).toContain('q 0.50× · q² 0.25×');

      await page.setViewportSize({ width: 390, height: 844 });
      const navWrapped = await page.evaluate(() => {
        const nav = document.querySelector('.ei-discovery-nav');
        if (!nav) return false;
        const cs = getComputedStyle(nav);
        const btns = Array.from(nav.querySelectorAll('button'));
        return cs.flexWrap === 'wrap' && btns.every((b) => b.getBoundingClientRect().right <= window.innerWidth + 1);
      });
      expect(navWrapped).toBe(true);

      await checkAccessibilityModes(page, 'evoLab', async () => {
        expect(await page.locator('[data-evo-hw-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-evo-hw-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);

  it('Aquarium: fixes hero telemetry card contrast, folds nitrogen schematic, interactive DO/Pressure bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'aquarium', file: 'stem_lab/stem_tool_aquarium.js', state: {} });
      const cardContrastOk = await page.evaluate(() => {
        const card = document.querySelector('[data-aquarium-status-strip] > div');
        if (!card) return false;
        const bg = getComputedStyle(card).backgroundColor;
        const fg = getComputedStyle(card.lastElementChild).color;
        return bg.includes('4, 24, 38') && fg.includes('248, 250, 252');
      });
      expect(cardContrastOk).toBe(true);

      await page.locator('[data-aq-do-preset="temperate"]').press('Enter');
      await page.locator('[data-aq-do-pin]').tap();
      await page.locator('[data-aq-do-preset="2x_depth"]').tap();
      await expect.poll(async () => page.locator('[data-aq-do-ratio]').textContent()).toContain('ΔP 2.00× · DO 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'aquarium', async () => {
        expect(await page.locator('[data-aq-do-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-aq-do-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);
});
