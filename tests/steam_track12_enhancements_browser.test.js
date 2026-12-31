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

describe('STEAM Track 12 browser verification — desktop lift, phone, 320px 200% text-spacing, touch, keyboard, forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('BikeLab: lifts drivetrain SVG above 900px fold, interactive gear/torque bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'bikeLab', file: 'stem_lab/stem_tool_bikelab.js', state: {} });
      const benchBox = await page.locator('[data-bike-gear-bench]').boundingBox();
      expect(benchBox).toBeTruthy();
      expect(benchBox.y).toBeLessThan(860);

      await page.locator('[data-bike-gear-trial="cruiser"]').press('Enter');
      await page.locator('[data-bike-gear-action="freeze"]').tap();
      await page.locator('[data-bike-gear-trial="double-front"]').tap();
      await expect.poll(async () => page.locator('[data-bike-gear-delta="delta"]').textContent()).toContain('v 2.00× · τ 0.50×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'bikeLab', async () => {
        expect(await page.locator('[data-bike-gear-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-bike-gear-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Space Colony: lifts 2D habitat diagram >70px above fold, interactive ECLSS water/PV bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'spaceColony', file: 'stem_lab/stem_tool_spacecolony.js', state: {} });
      const diagBox = await page.locator('[data-centauri-habitat] details').first().boundingBox();
      expect(diagBox).toBeTruthy();
      expect(diagBox.y).toBeLessThan(830);

      await page.locator('[data-colony-eclss-trial="mars80"]').press('Enter');
      await page.locator('[data-colony-eclss-action="freeze"]').tap();
      await page.locator('[data-colony-eclss-trial="eclss-98"]').tap();
      await expect.poll(async () => page.locator('[data-colony-eclss-delta="ratio"]').textContent()).toContain('H₂O 0.10× · O₂ 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'spaceColony', async () => {
        expect(await page.locator('[data-colony-eclss-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-colony-eclss-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Nuclear Lab: lifts detector SVG fully inside desktop fold, interactive half-life bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'nuclearLab', file: 'stem_lab/stem_tool_nuclearlab.js', state: {} });
      const detBox = await page.locator('svg.ns-beam').first().boundingBox();
      expect(detBox).toBeTruthy();
      expect(detBox.y).toBeLessThan(655);
      expect(detBox.y + detBox.height).toBeLessThan(895);

      await page.locator('[data-nuclear-halflife-iso="c14"]').press('Enter');
      await page.locator('[data-nuclear-halflife-action="freeze"]').tap();
      await page.locator('[data-nuclear-halflife-trial="step2"]').tap();
      await expect.poll(async () => page.locator('[data-nuclear-halflife-delta="ratio"]').textContent()).toContain('0.25× remaining');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'nuclearLab', async () => {
        expect(await page.locator('[data-nuclear-halflife-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-nuclear-halflife-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('SwimLab: lifts 1-1-10 survival timeline SVG >60px above fold, interactive drag/power bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'swimLab', file: 'stem_lab/stem_tool_swimlab.js', state: {} });
      const tlBox = await page.locator('svg.swimlab-tl-wide').first().boundingBox();
      expect(tlBox).toBeTruthy();
      expect(tlBox.y).toBeLessThan(570);

      await page.locator('[data-swim-drag-trial="cruise"]').press('Enter');
      await page.locator('[data-swim-drag-action="freeze"]').tap();
      await page.locator('[data-swim-drag-trial="double-v"]').tap();
      await expect.poll(async () => page.locator('[data-swim-drag-delta="ratio"]').textContent()).toContain('F 4.00× · P 8.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'swimLab', async () => {
        expect(await page.locator('[data-swim-drag-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-swim-drag-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Renewables Lab: lifts energy mix SVG & starting routes above fold, interactive cubic wind bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'renewablesLab', file: 'stem_lab/stem_tool_renewables.js', state: {} });
      const mixBox = await page.locator('[data-renewables-launch-panel] svg').first().boundingBox();
      expect(mixBox).toBeTruthy();
      expect(mixBox.y).toBeLessThan(395);

      await page.locator('[data-renewables-wind-trial="breeze"]').press('Enter');
      await page.locator('[data-renewables-wind-action="freeze"]').tap();
      await page.locator('[data-renewables-wind-trial="double-v"]').tap();
      await expect.poll(async () => page.locator('[data-renewables-wind-delta="ratio"]').textContent()).toContain('P 8.00× · A 1.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'renewablesLab', async () => {
        expect(await page.locator('[data-renewables-wind-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-renewables-wind-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);
});
