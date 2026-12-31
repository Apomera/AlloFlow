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

describe('STEAM Track 9 browser verification — desktop lift, phone, 320px 200% text-spacing, touch, keyboard, forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('Anatomy: lifts Skeletal canvas, fixes mobile hero pills horizontal wrap, interactive physiology bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'anatomy', file: 'stem_lab/stem_tool_anatomy.js', state: {} });
      const canvasBox = await page.locator('canvas').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(900);

      await page.locator('[data-anat-phys-trial="rest"]').press('Enter');
      await page.locator('[data-anat-phys-freeze]').tap();
      await page.locator('[data-anat-phys-trial="sprint"]').tap();
      await expect.poll(async () => page.locator('[data-anat-phys-delta="co"]').textContent()).toContain('21.00 L/min');

      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(100);
      const pillsBox = await page.locator('.anatomy-hero-pills').first().boundingBox();
      expect(pillsBox).toBeTruthy();
      expect(pillsBox.width).toBeGreaterThan(280);
      expect(pillsBox.height).toBeLessThan(150);

      await checkAccessibilityModes(page, 'anatomy', async () => {
        expect(await page.locator('[data-anat-phys-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-anat-phys-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Logic Lab: lifts Truth Table above 900px fold, interactive Boolean equivalence bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'logicLab', file: 'stem_lab/stem_tool_logiclab.js', state: {} });
      const tableBox = await page.locator('table').first().boundingBox();
      expect(tableBox).toBeTruthy();
      expect(tableBox.y).toBeLessThan(890);

      await page.locator('[data-ll-law-freeze]').press('Enter');
      await page.locator('[data-ll-law-trial="contra"]').tap();
      await expect.poll(async () => page.locator('[data-ll-law-delta="equiv"]').textContent()).toContain('Equivalent (0 counterexamples)');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'logicLab', async () => {
        expect(await page.locator('[data-ll-law-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-ll-law-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Unit Converter: lifts dual ruler above fold, fixes 320px 200% overflow, non-spoiler scaling bench & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'unitConvert', file: 'stem_lab/stem_tool_unitconvert.js', state: {} });
      // Default Guess-First hides the scaling bench (zero spoiler) and lifts dual ruler cleanly above 900px fold
      expect(await page.locator('[data-uc-scale-bench]').count()).toBe(0);
      const rulerBox = await page.locator('svg[role="img"]').first().boundingBox();
      expect(rulerBox).toBeTruthy();
      expect(rulerBox.y + rulerBox.height).toBeLessThan(900);

      // In live non-guess conversion mode, the scaling proof bench renders and verifies exact 10x scaling
      await mountStemTool(page, {
        id: 'unitConvert',
        file: 'stem_lab/stem_tool_unitconvert.js',
        state: { unitConvert: { tab: 'convert', category: 'length', fromUnit: 'm', toUnit: 'cm', value: 1, guessFirst: false, predictBeforeConvert: false } }
      });
      await expect.poll(async () => page.locator('[data-uc-scale-bench]').count()).toBe(1);

      await page.locator('[data-uc-scale-freeze]').press('Enter');
      await page.locator('[data-uc-scale-trial="x10"]').tap();
      await expect.poll(async () => page.locator('[data-uc-scale-delta="ratio"]').textContent()).toContain('Out ×10');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'unitConvert', async () => {
        expect(await page.locator('[data-uc-scale-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-uc-scale-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Multiplication Table: lifts Explore one fact above 900px fold, interactive distributive bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'multtable', file: 'stem_lab/stem_tool_multtable.js', state: {} });
      const factHeading = await page.locator('h3:has-text("Explore one fact")').first().boundingBox();
      expect(factHeading).toBeTruthy();
      expect(factHeading.y).toBeLessThan(860);

      await page.locator('[data-mt-dist-trial="classic-7x8"]').press('Enter');
      await page.locator('[data-mt-dist-freeze]').tap();
      await page.locator('[data-mt-dist-trial="swap"]').tap();
      await expect.poll(async () => page.locator('[data-mt-dist-delta="ratio"]').textContent()).toContain('Commutative twin');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'multtable', async () => {
        expect(await page.locator('[data-mt-dist-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-mt-dist-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Semiconductor Lab: lifts Band Gap canvas cleanly above fold, interactive Varshni bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'semiconductor', file: 'stem_lab/stem_tool_semiconductor.js', state: {} });
      const canvasBox = await page.locator('#semi-bandgap-canvas').boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(650);

      await page.locator('[data-semi-gap-freeze]').press('Enter');
      await page.locator('[data-semi-gap-trial="si-600"]').tap();
      await expect.poll(async () => page.locator('[data-semi-gap-delta="eg"]').textContent()).toContain('-0.');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'semiconductor', async () => {
        expect(await page.locator('[data-semi-gap-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-semi-gap-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);
});
