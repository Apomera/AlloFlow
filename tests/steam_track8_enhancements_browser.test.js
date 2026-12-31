import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { mountStemTool, measureStemReflow } from './helpers/stem_browser_shell.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

let browser;

async function checkAccessibilityModes(page, label, extraCheck) {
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

describe('STEAM Track 8 browser verification — desktop, phone, 320px 200% text-spacing, touch, keyboard, forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('Astronomy: lifted sky dial, Bortle darkness proof bench, zero 320px 200% overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'astronomy', file: 'stem_lab/stem_tool_astronomy.js', state: {} });
      const dialBox = await page.locator('svg.astr-finder-chart').first().boundingBox();
      expect(dialBox).toBeTruthy();
      expect(dialBox.y).toBeLessThan(330);

      await page.locator('[data-astro-sky-trial="b1"]').press('Enter');
      await page.locator('[data-astro-sky-freeze]').tap();
      await page.locator('[data-astro-sky-trial="b9"]').tap();
      await expect.poll(async () => page.locator('[data-astro-sky-delta]').textContent()).toContain('3.8 mag');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'astronomy', async () => {
        expect(await page.locator('[data-astro-sky-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-astro-sky-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 45000);

  it('Plate Tectonics: zero 320px 200% overflow on Hub & Sim, deep-time rate proof bench & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      // Check Hub view first (previously overflowed 364/320 at 320px 200%)
      await mountStemTool(page, { id: 'plateTectonics', file: 'stem_lab/stem_tool_platetectonics.js', state: {} });
      await checkAccessibilityModes(page, 'plateTectonics-hub');
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }

    const simPage = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const simErrors = [];
    simPage.on('pageerror', (e) => simErrors.push(e.message));
    try {
      await mountStemTool(simPage, {
        id: 'plateTectonics',
        file: 'stem_lab/stem_tool_platetectonics.js',
        state: { plateTectonics: { simTab: 'sim', _ptPicked: true, _ptCategory: 'sim_quiz', speed: 1 } }
      });
      await simPage.locator('[data-pt-rate-trial="mar"]').press('Enter');
      await simPage.locator('[data-pt-rate-freeze]').tap();
      await simPage.locator('[data-pt-rate-trial="double"]').tap();
      await expect.poll(async () => simPage.locator('[data-pt-rate-delta]').textContent()).toContain('500 km');

      await simPage.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(simPage, 'plateTectonics-sim', async () => {
        expect(await simPage.locator('[data-pt-rate-bench]').isVisible()).toBe(true);
        expect(await simPage.locator('[data-pt-rate-svg]').isVisible()).toBe(true);
      });
      expect(simErrors).toEqual([]);
    } finally {
      await simPage.close();
    }
  }, 60000);

  it('BridgeLab: Euler buckling & force scaling proof bench, zero 320px 200% overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'bridgeLab', file: 'stem_lab/stem_tool_bridgelab.js', state: {} });
      await page.locator('[data-bridge-scale-freeze]').press('Enter');
      await page.locator('[data-bridge-scale-trial="thicker"]').tap();
      await expect.poll(async () => page.locator('[data-bridge-scale-delta]').textContent()).toContain('4.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'bridgeLab', async () => {
        expect(await page.locator('[data-bridge-scale-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-bridge-scale-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 45000);

  it('TitrationLab: stoichiometric landmark & buffer-slope bench, zero 320px 200% overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, {
        id: 'titrationLab',
        file: 'stem_lab/stem_tool_titration.js',
        state: { titrationLab: { safetyChecked: true, labTab: 'titrate', presetId: 'sa_sb', volumeAdded: 0 } }
      });
      await page.locator('[data-titr-curve-freeze]').press('Enter');
      await page.locator('[data-titr-curve-trial="equiv"]').tap();
      await expect.poll(async () => page.locator('[data-titr-curve-delta]').textContent()).toContain('1.00 × Veq');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'titrationLab', async () => {
        expect(await page.locator('[data-titr-curve-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-titr-curve-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 45000);

  it('3D Volume Explorer: dimension sliders lifted cleanly above 900px fold, k=2 square-cube proof bench, zero 320px 200% overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'volume', file: 'stem_lab/stem_tool_volume.js', state: {} });
      const sliderBox = await page.locator('[data-volume-dimension-controls="true"]').first().boundingBox();
      expect(sliderBox).toBeTruthy();
      expect(sliderBox.y + sliderBox.height).toBeLessThan(900);

      await page.locator('[data-vol-scale-trial="base2"]').press('Enter');
      await page.locator('[data-vol-scale-freeze]').tap();
      await page.locator('[data-vol-scale-trial="doubleAll"]').tap();
      await expect.poll(async () => page.locator('[data-vol-scale-delta]').textContent()).toContain('8.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'volume', async () => {
        expect(await page.locator('[data-vol-scale-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-vol-scale-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 45000);
});
