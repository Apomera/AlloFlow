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
  await page.waitForTimeout(100);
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

describe('STEAM Track 14 browser verification — desktop lifts, three 320px WCAG 1.4.12 reflow fixes, keyboard, touch, forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('NutritionLab: renders live biochemistry SVG above fold, fixes 475->320px reflow, interactive ATP/Atwater bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'nutritionLab', file: 'stem_lab/stem_tool_nutritionlab.js', state: {} });
      const benchBox = await page.locator('[data-nl-atp-bench]').boundingBox();
      expect(benchBox).toBeTruthy();
      expect(benchBox.y).toBeLessThan(860);

      await page.locator('[data-nl-atp-trial="glucose"]').press('Enter');
      await page.locator('[data-nl-atp-action="freeze"]').tap();
      await page.locator('[data-nl-atp-trial="swap-lipid"]').tap();
      await expect.poll(async () => page.locator('[data-nl-atp-delta="ratio"]').textContent()).toContain('Energy 2.25× · Density 2.25×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'nutritionLab', async () => {
        expect(await page.locator('[data-nl-atp-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-nl-atp-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('CityLab: renders live albedo/runoff SVG, fixes 459->320px reflow, interactive heat/stormwater bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'cityLab', file: 'stem_lab/stem_tool_citylab.js', state: {} });
      const svgBox = await page.locator('[data-city-albedo-svg]').boundingBox();
      expect(svgBox).toBeTruthy();
      expect(svgBox.width).toBeGreaterThan(200);

      await page.locator('[data-city-albedo-trial="asphalt"]').press('Enter');
      await page.locator('[data-city-albedo-action="freeze"]').tap();
      await page.locator('[data-city-albedo-trial="retrofit-cool"]').tap();
      await expect.poll(async () => page.locator('[data-city-albedo-delta="ratio"]').textContent()).toContain('Heat 0.50× · Runoff 0.50×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'cityLab', async () => {
        expect(await page.locator('[data-city-albedo-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-city-albedo-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('SkateLab: lifts halfpipe canvas above fold, fixes 338->320px reflow, interactive energy drop bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'skatelab', file: 'stem_lab/stem_tool_skatelab.js', state: {} });
      const canvasBox = await page.locator('canvas.sk-canvas').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(375);

      await page.locator('[data-skate-energy-trial="drop1"]').press('Enter');
      await page.locator('[data-skate-energy-action="freeze"]').tap();
      await page.locator('[data-skate-energy-trial="quad-height"]').tap();
      await expect.poll(async () => page.locator('[data-skate-energy-delta="ratio"]').textContent()).toContain('v 2.00× · E 4.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'skatelab', async () => {
        expect(await page.locator('[data-skate-energy-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-skate-energy-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('WeatherSystems: lifts radar canvas fully inside desktop fold, wraps mobile tabs, interactive Clausius-Clapeyron/lapse bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'weatherSystems', file: 'stem_lab/stem_tool_weathersystems.js', state: {} });
      const canvasBox = await page.locator('canvas').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(455);
      expect(canvasBox.y + canvasBox.height).toBeLessThan(898);

      await page.locator('[data-wx-lapse-trial="cool"]').press('Enter');
      await page.locator('[data-wx-lapse-action="freeze"]').tap();
      await page.locator('[data-wx-lapse-trial="warm10"]').tap();
      await expect.poll(async () => page.locator('[data-wx-lapse-delta="ratio"]').textContent()).toContain('e_s 1.90× · ΔT 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'weatherSystems', async () => {
        expect(await page.locator('[data-wx-lapse-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-wx-lapse-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('MachineLab: lifts interactive Mechanical Advantage SVG >2400px to fold, interactive force/work bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'machineLab', file: 'stem_lab/stem_tool_machinelab.js', state: {} });
      const benchBox = await page.locator('[data-machine-ma-bench]').boundingBox();
      expect(benchBox).toBeTruthy();
      expect(benchBox.y).toBeLessThan(840);

      await page.locator('[data-machine-ma-trial="balanced"]').press('Enter');
      await page.locator('[data-machine-ma-action="freeze"]').tap();
      await page.locator('[data-machine-ma-trial="double-dist"]').tap();
      await expect.poll(async () => page.locator('[data-machine-ma-delta="ratio"]').textContent()).toContain('F_in 0.50× · W 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'machineLab', async () => {
        expect(await page.locator('[data-machine-ma-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-machine-ma-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);
});
