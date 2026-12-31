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

describe('STEAM Track 11 browser verification — desktop lift, phone, 320px 200% text-spacing, touch, keyboard, forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('Solar System: lifts 3D canvas above fold, interactive Kepler bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'solarSystem', file: 'stem_lab/stem_tool_solarsystem.js', state: {} });
      const canvasBox = await page.locator('canvas.solar3d-canvas').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(265);

      await page.locator('[data-solar-kepler-trial="earth"]').press('Enter');
      await page.locator('[data-solar-kepler-action="freeze"]').tap();
      await page.locator('[data-solar-kepler-trial="double-a"]').tap();
      await expect.poll(async () => page.locator('[data-solar-kepler-delta="ratio"]').textContent()).toContain('P 2.83× · S 0.25×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'solarSystem', async () => {
        expect(await page.locator('[data-solar-kepler-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-solar-kepler-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Space Station: fixes 320px 200% overflow (484->320), lifts 3D ISS canvas, interactive orbital velocity bench & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'spaceStation', file: 'stem_lab/stem_tool_spacestation.js', state: {} });
      const canvasBox = await page.locator('.iss-station-stage canvas').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(345);

      await page.locator('[data-iss-orbit-trial="iss"]').press('Enter');
      await page.locator('[data-iss-orbit-action="freeze"]').tap();
      await page.locator('[data-iss-orbit-trial="double-r"]').tap();
      await expect.poll(async () => page.locator('[data-iss-orbit-delta="ratio"]').textContent()).toContain('v 0.71× · T 2.83×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'spaceStation', async () => {
        expect(await page.locator('[data-iss-orbit-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-iss-orbit-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Cyber Defense: lifts Case #1 & adds live cryptographic entropy SVG bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'cyberDefense', file: 'stem_lab/stem_tool_cyberdefense.js', state: {} });
      const svg = page.locator('[data-cyber-entropy-svg]');
      expect(await svg.count()).toBe(1);

      await page.locator('[data-cyber-entropy-trial="lower8"]').press('Enter');
      await page.locator('[data-cyber-entropy-action="freeze"]').tap();
      await page.locator('[data-cyber-entropy-trial="plus4"]').tap();
      await expect.poll(async () => page.locator('[data-cyber-entropy-delta="gain"]').textContent()).toContain('+18.8 bits');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'cyberDefense', async () => {
        expect(await page.locator('[data-cyber-entropy-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-cyber-entropy-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('ThrowLab: lifts launch canvas above fold, interactive projectile range symmetry bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'throwlab', file: 'stem_lab/stem_tool_throwlab.js', state: {} });
      const canvasBox = await page.locator('canvas').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(390);

      await page.locator('[data-throw-range-trial="deg30"]').press('Enter');
      await page.locator('[data-throw-range-action="freeze"]').tap();
      await page.locator('[data-throw-range-trial="deg60"]').tap();
      await expect.poll(async () => page.locator('[data-throw-range-delta="ratio"]').textContent()).toContain('R 1.00× · H 3.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'throwlab', async () => {
        expect(await page.locator('[data-throw-range-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-throw-range-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Echolocation: lifts Sonar Vision canvas >100px above fold, fixes 320px 200% overflow (432->320), interactive echo bench & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'echolocation', file: 'stem_lab/stem_tool_echolocation.js', state: {} });
      const canvasBox = await page.locator('canvas[data-echolocation-canvas]').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(700);

      await page.locator('[data-echo-sonar-trial="bat"]').press('Enter');
      await page.locator('[data-echo-sonar-action="freeze"]').tap();
      await page.locator('[data-echo-sonar-trial="double-dt"]').tap();
      await expect.poll(async () => page.locator('[data-echo-sonar-delta="ratio"]').textContent()).toContain('d 2.00× · λ 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'echolocation', async () => {
        expect(await page.locator('[data-echo-sonar-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-echo-sonar-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);
});
