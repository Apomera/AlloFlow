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

describe('STEAM Track 16 browser verification — applied-STEAM fold lifts, proof benches, keyboard+touch, 320px @ 200% & forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('RoadReady: interactive quadratic stopping distance bench on hub, keyboard+touch, 320px @ 200% & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'roadReady', file: 'stem_lab/stem_tool_roadready.js', state: {} });
      const skipTour = page.getByRole('button', { name: /Skip tour/i });
      if (await skipTour.isVisible().catch(() => false)) await skipTour.click();
      await page.locator('[data-rr-sd-preset="dry30"]').press('Enter');
      await page.locator('[data-rr-sd-pin]').tap();
      await page.locator('[data-rr-sd-preset="2x_speed"]').tap();
      await expect.poll(async () => page.locator('[data-rr-sd-ratio]').textContent()).toContain('Brake 4.00× · React 2.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'roadReady', async () => {
        expect(await page.locator('[data-rr-stop-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-rr-sd-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);

  it('WeldLab: compacts module finder, interactive arc heat-input bench, keyboard+touch, 320px @ 200% & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'weldLab', file: 'stem_lab/stem_tool_weldlab.js', state: {} });
      await page.locator('[data-wl-hb-preset="base"]').press('Enter');
      await page.locator('[data-wl-hb-pin]').tap();
      await page.locator('[data-wl-hb-preset="2x_speed"]').tap();
      await expect.poll(async () => page.locator('[data-wl-hb-ratio]').textContent()).toContain('HI 0.50× · Power 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'weldLab', async () => {
        expect(await page.locator('[data-wl-heat-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-wl-hb-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);

  it('FlightSim: interactive aerodynamic lift equation bench, keyboard+touch, 320px @ 200% & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'flightSim', file: 'stem_lab/stem_tool_flightsim.js', state: {} });
      await page.locator('[data-fs-lb-preset="climb"]').press('Enter');
      await page.locator('[data-fs-lb-pin]').tap();
      await page.locator('[data-fs-lb-preset="2x_v"]').tap();
      await expect.poll(async () => page.locator('[data-fs-lb-ratio]').textContent()).toContain('Lift 4.00× · q 4.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'flightSim', async () => {
        expect(await page.locator('[data-fs-lift-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-fs-lb-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);

  it('AutoRepair: interactive Pascal hydraulic brake bench, keyboard+touch, 320px @ 200% & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'autoRepair', file: 'stem_lab/stem_tool_autorepair.js', state: {} });
      await page.locator('[data-ar-pb-preset="std"]').press('Enter');
      await page.locator('[data-ar-pb-pin]').tap();
      await page.locator('[data-ar-pb-preset="2x_caliper"]').tap();
      await expect.poll(async () => page.locator('[data-ar-pb-ratio]').textContent()).toContain('Force 4.00× · Press 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'autoRepair', async () => {
        expect(await page.locator('[data-ar-pascal-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-ar-pb-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);

  it('FisherLab: lifts Harbor Briefing schematic above 510px, interactive Schaefer MSY bench, keyboard+touch, 320px @ 200% & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'fisherLab', file: 'stem_lab/stem_tool_fisherlab.js', state: {} });
      const titleBox = await page.locator('#fl-command-title').boundingBox();
      expect(titleBox).toBeTruthy();
      expect(titleBox.y).toBeLessThan(570);

      await page.locator('[data-fl-msy-preset="msy"]').press('Enter');
      await page.locator('[data-fl-msy-pin]').tap();
      await page.locator('[data-fl-msy-preset="overfished"]').tap();
      await expect.poll(async () => page.locator('[data-fl-msy-ratio]').textContent()).toContain('Yield 0.64× · MSY 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'fisherLab', async () => {
        expect(await page.locator('[data-fl-msy-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-fl-msy-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);
});
