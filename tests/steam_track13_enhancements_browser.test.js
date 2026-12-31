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

describe('STEAM Track 13 browser verification — desktop lift, four 320px WCAG 1.4.12 reflow fixes, keyboard, touch, forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('Singing Lab: lifts Cents meter, fixes 628->320px reflow, interactive pitch/wavelength bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'singing', file: 'stem_lab/stem_tool_singing.js', state: {} });
      const meterBox = await page.locator('canvas[aria-label*="Cents"]').first().boundingBox();
      expect(meterBox).toBeTruthy();
      expect(meterBox.y).toBeLessThan(1020);

      await page.locator('[data-sing-pitch-trial="a4"]').press('Enter');
      await page.locator('[data-sing-pitch-action="freeze"]').tap();
      await page.locator('[data-sing-pitch-trial="octave"]').tap();
      await expect.poll(async () => page.locator('[data-sing-pitch-bench]').textContent()).toContain('f 2.00× · λ 0.50×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'singing', async () => {
        expect(await page.locator('[data-sing-pitch-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-sing-pitch-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Companion Planting: lifts Three Sisters SVG, fixes 606->320px reflow, interactive LER bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'companionPlanting', file: 'stem_lab/stem_tool_companionplanting.js', state: {} });
      const sisBox = await page.locator('svg[aria-label*="Three Sisters"]').first().boundingBox();
      expect(sisBox).toBeTruthy();
      expect(sisBox.y).toBeLessThan(560);

      await page.locator('[data-cp-ler-trial="guild"]').press('Enter');
      await page.locator('[data-cp-ler-action="freeze"]').tap();
      await page.locator('[data-cp-ler-trial="double-area"]').tap();
      await expect.poll(async () => page.locator('[data-cp-ler-bench]').textContent()).toContain('LER 1.00× · Yield 2.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'companionPlanting', async () => {
        expect(await page.locator('[data-cp-ler-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-cp-ler-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('GIS Studio: lifts Maine map SVG inside desktop fold, fixes 358->320px nav reflow, interactive Mercator/NDVI bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'gisStudio', file: 'stem_lab/stem_tool_gisstudio.js', state: {} });
      const mapBox = await page.locator('svg[aria-label*="latitude"]').first().boundingBox();
      expect(mapBox).toBeTruthy();
      expect(mapBox.y).toBeLessThan(485);
      expect(mapBox.y + mapBox.height).toBeLessThan(895);

      await page.locator('[data-gis-scale-trial="equator"]').press('Enter');
      await page.locator('[data-gis-scale-action="freeze"]').tap();
      await page.locator('[data-gis-scale-trial="lat60"]').tap();
      await expect.poll(async () => page.locator('[data-gis-scale-bench]').textContent()).toContain('Lin 2.00× · Area 4.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'gisStudio', async () => {
        expect(await page.locator('[data-gis-scale-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-gis-scale-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Arithmetic Studio: renders live stacked partial-products SVG, fixes 339->320px reflow, interactive area bench, keyboard+touch & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'arithmeticStudio', file: 'stem_lab/stem_tool_arithmetic.js', state: {} });
      const svgBox = await page.locator('[data-arith-area-svg]').boundingBox();
      expect(svgBox).toBeTruthy();
      expect(svgBox.width).toBeGreaterThan(200);

      await page.locator('[data-arith-area-trial="c6x14"]').press('Enter');
      await page.locator('[data-arith-area-action="freeze"]').tap();
      await page.locator('[data-arith-area-trial="shift10"]').tap();
      await expect.poll(async () => page.locator('[data-arith-area-bench]').textContent()).toContain('10.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'arithmeticStudio', async () => {
        expect(await page.locator('[data-arith-area-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-arith-area-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Music Synthesizer: lifts Oscilloscope fully inside desktop fold, interactive Nyquist/dB bench, keyboard+touch, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'musicSynth', file: 'stem_lab/stem_tool_music.js', state: {} });
      const oscBox = await page.locator('canvas[aria-label*="audio visualizer"]').first().boundingBox();
      expect(oscBox).toBeTruthy();
      expect(oscBox.y).toBeLessThan(775);
      expect(oscBox.y + oscBox.height).toBeLessThan(898);

      await page.locator('[data-dsp-preset="phone"]').press('Enter');
      await page.locator('[data-dsp-action="freeze"]').tap();
      await page.locator('[data-dsp-action="plus10db"]').tap();
      await expect.poll(async () => page.locator('[data-dsp-delta]').textContent()).toContain('I 10.00× · Nyq 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'musicSynth', async () => {
        expect(await page.locator('[data-music-dsp-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-music-dsp-bench] svg').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);
});
