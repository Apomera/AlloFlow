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

describe('STEAM Track 10 browser verification — desktop lift, phone, 320px 200% text-spacing, touch, keyboard, forced-colors', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  it('Microbiology: lifts workspace cards via inline header library toggle, interactive binary fission bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'microbiology', file: 'stem_lab/stem_tool_microbiology.js', state: {} });
      expect(await page.locator('.micro-header-shell .micro-library-toggle').count()).toBe(1);
      const gridBox = await page.locator('.micro-workspace-grid').first().boundingBox();
      expect(gridBox).toBeTruthy();
      expect(gridBox.y).toBeLessThan(640);

      await page.locator('[data-micro-growth-trial="ecoli"]').press('Enter');
      await page.locator('[data-micro-growth-action="freeze"]').tap();
      await page.locator('[data-micro-growth-trial="double-time"]').tap();
      await expect.poll(async () => page.locator('[data-micro-growth-delta="gen"]').textContent()).toContain('18.00 gen');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'microbiology', async () => {
        expect(await page.locator('[data-micro-growth-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-micro-growth-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Rocks & Minerals: lifts Rock Cycle landscape canvas, interactive intensive density bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'rocks', file: 'stem_lab/stem_tool_rocks.js', state: {} });
      const canvasBox = await page.locator('canvas[data-rocks-canvas]').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(585);

      await page.locator('[data-rocks-density-trial="quartz"]').press('Enter');
      await page.locator('[data-rocks-density-action="freeze"]').tap();
      await page.locator('[data-rocks-density-trial="double-mass"]').tap();
      await expect.poll(async () => page.locator('[data-rocks-density-delta="ratio"]').textContent()).toContain('ρ 1.00× · V 2.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'rocks', async () => {
        expect(await page.locator('[data-rocks-density-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-rocks-density-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Galaxy Explorer: lifts Galaxy canvas above fold, interactive Hubble redshift bench, zero 320px overflow & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'galaxy', file: 'stem_lab/stem_tool_galaxy.js', state: {} });
      const canvasBox = await page.locator('canvas').first().boundingBox();
      expect(canvasBox).toBeTruthy();
      expect(canvasBox.y).toBeLessThan(595);

      await page.locator('[data-gal-hubble-trial="coma"]').press('Enter');
      await page.locator('[data-gal-hubble-action="freeze"]').tap();
      await page.locator('[data-gal-hubble-trial="double-dist"]').tap();
      await expect.poll(async () => page.locator('[data-gal-hubble-delta="ratio"]').textContent()).toContain('2.00×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'galaxy', async () => {
        expect(await page.locator('[data-gal-hubble-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-gal-hubble-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Moon Mission: fixes 320px 200% overflow (458->320), lifts cislunar trajectory, interactive rocket equation bench & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'moonMission', file: 'stem_lab/stem_tool_moonmission.js', state: {} });
      const plan = page.locator('[data-mm-plan-toggle]');
      expect(await plan.getAttribute('aria-expanded')).toBe('false');
      await plan.press('Enter');
      expect(await plan.getAttribute('aria-expanded')).toBe('true');
      const svgBox = await page.locator('.mm-trajectory-ribbon svg').first().boundingBox();
      expect(svgBox).toBeTruthy();
      expect(svgBox.y).toBeLessThan(530);

      await plan.press('Escape');
      expect(await plan.getAttribute('aria-expanded')).toBe('false');
      await page.locator('[data-mm-physics] > summary').tap();
      await page.locator('[data-moon-dv-trial="saturn_sic"]').press('Enter');
      await page.locator('[data-moon-dv-action="freeze"]').tap();
      await page.locator('[data-moon-dv-trial="upgrade-lh2"]').tap();
      await expect.poll(async () => page.locator('[data-moon-dv-delta="delta"]').textContent()).toContain('1.60×');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'moonMission', async () => {
        expect(await page.locator('[data-moon-dv-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-moon-dv-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);

  it('Data Studio: lifts Bar Chart SVG well above 900px fold, fixes 320px 200% overflow (407->320), interactive outlier & scaling bench & forced-colors', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    try {
      await mountStemTool(page, { id: 'dataStudio', file: 'stem_lab/stem_tool_datastudio.js', state: {} });
      const chartBox = await page.locator('svg[data-datastudio-chart]').first().boundingBox();
      expect(chartBox).toBeTruthy();
      expect(chartBox.y).toBeLessThan(730);

      await page.locator('[data-ds-stat-trial="symmetric"]').press('Enter');
      await page.locator('[data-ds-stat-action="freeze"]').tap();
      await page.locator('[data-ds-stat-trial="outlier"]').tap();
      await expect.poll(async () => page.locator('[data-ds-stat-delta="center"]').textContent()).toContain('73.3 / 45.0');

      await page.setViewportSize({ width: 390, height: 844 });
      await checkAccessibilityModes(page, 'dataStudio', async () => {
        expect(await page.locator('[data-ds-stat-bench]').isVisible()).toBe(true);
        expect(await page.locator('[data-ds-stat-svg]').isVisible()).toBe(true);
      });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 50000);
});
