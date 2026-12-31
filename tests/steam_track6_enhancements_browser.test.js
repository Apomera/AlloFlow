// Track 6 STEAM visual & interactive learner-evidence browser verification:
// Desktop (1280x900) above-the-fold clarity, Phone (390x844) touch/keyboard,
// Narrow (320px) + 200% enlarged text + text spacing reflow,
// Light & Dark forced-colors + reduced-motion parity, zero errors.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { chromium } from 'playwright';
import { mountStemTool, measureStemReflow } from './helpers/stem_browser_shell.js';
import { auditTextSpacingReflow } from './helpers/stem_wcag_browser_checks.js';

let browser;
beforeAll(async () => { browser = await chromium.launch({ headless: true }); }, 30000);
afterAll(async () => { await browser?.close(); });

async function checkAccessibilityModes(page, id, verifyVisible) {
  const shell = page.locator('[data-stem-tool-shell="' + id + '"]');
  await shell.evaluate((el) => { el.id = 'tool-root'; });
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await verifyVisible();
    const { clientWidth, scrollWidth } = await measureStemReflow(page);
    expect(scrollWidth, id + ' forced-colors ' + colorScheme).toBeLessThanOrEqual(clientWidth + 1);
  }
  await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light', reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 780 });
  const reflow = await auditTextSpacingReflow(page);
  expect(reflow.scrollWidth, id + ' 320px text-spacing').toBeLessThanOrEqual(reflow.clientWidth + 1);

  const style = await page.addStyleTag({ content: 'html { font-size: 200% !important }' });
  try {
    const { clientWidth, scrollWidth } = await measureStemReflow(page);
    expect(scrollWidth, id + ' 320px 200% type').toBeLessThanOrEqual(clientWidth + 1);
  } finally {
    await style.evaluate((el) => el.remove());
  }
}

it("Circuit Builder: zero 390px/320px overflow, Ohm's Law series/parallel/2V proof bench, forced-colors", async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'circuit', file: 'stem_lab/stem_tool_circuit.js', state: { circuit: {} } });
    const boardBox = await page.locator('.cf-board').first().boundingBox();
    expect(boardBox).toBeTruthy();
    expect(boardBox.y).toBeLessThan(360);

    await page.locator('[data-circuit-proof-trial="single"]').press('Enter');
    await expect.poll(async () => page.locator('[data-circuit-proof-delta]').textContent()).toContain('180 mA');
    await page.locator('[data-circuit-proof-freeze]').tap();
    await page.locator('[data-circuit-proof-trial="parallel"]').tap();
    await expect.poll(async () => page.locator('[data-circuit-proof-delta]').textContent()).toContain('2.00×');

    await page.setViewportSize({ width: 390, height: 844 });
    const phoneRef = await measureStemReflow(page);
    expect(phoneRef.scrollWidth, 'circuit 390px phone').toBeLessThanOrEqual(phoneRef.clientWidth + 1);

    await checkAccessibilityModes(page, 'circuit', async () => {
      expect(await page.locator('[data-circuit-ohms-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-circuit-proof-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it("Optics Lab: empty-state home renders cleanly, prediction-gated Snell's Law proof bench, zero 320px 200% overflow & forced-colors", async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    // Default empty state now merges OPTICS_DEFAULTS cleanly (no blank body)
    await mountStemTool(page, { id: 'opticsLab', file: 'stem_lab/stem_tool_optics.js', state: { opticsLab: {} } });
    expect(await page.locator('[data-optics-hero-deck]').isVisible()).toBe(true);

    // Mount Refraction mode and verify prediction-gated Snell proof bench
    await mountStemTool(page, { id: 'opticsLab', file: 'stem_lab/stem_tool_optics.js', state: { opticsLab: { mode: 'refraction', refrN1: 1.0, refrN2: 1.52, refrTheta1: 30 } } });
    expect(await page.locator('[data-optics-snell-locked]').isVisible()).toBe(true);

    // Open prediction drawer, save prediction via keyboard/tap -> unlocks Snell invariant SVG
    await page.locator('#op-prelab-refraction > summary').click();
    await page.locator('#op-prelab-refraction textarea').fill('Light bends toward the normal in glass.');
    await page.locator('#op-prelab-refraction button', { hasText: 'Save prediction' }).tap();
    await expect.poll(async () => page.locator('[data-optics-snell-svg]').textContent()).toContain('0.500');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'opticsLab', async () => {
      expect(await page.locator('[data-optics-snell-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-optics-snell-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Coordinate Grid: lifted grid, slope/distance/midpoint proof bench, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'coordinate', file: 'stem_lab/stem_tool_coordgrid.js', state: { coordinate: {} } });
    const gridBox = await page.locator('svg[aria-label^="Coordinate grid visualization"]').first().boundingBox();
    expect(gridBox).toBeTruthy();
    expect(gridBox.y).toBeLessThan(700);

    await page.locator('[data-coord-proof-trial="tri345"]').press('Enter');
    await expect.poll(async () => page.locator('[data-coord-proof-readout]').textContent()).toContain('5.00 = √(25)');
    await page.locator('[data-coord-proof-freeze]').tap();
    await page.locator('[data-coord-proof-trial="reflectY"]').tap();
    await expect.poll(async () => page.locator('[data-coord-slope-badge="horizontal"]').isVisible()).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'coordinate', async () => {
      expect(await page.locator('[data-coord-geometry-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-coord-proof-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Data Plotter: lifted chart, outlier sensitivity & shift invariance bench, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'dataPlot', file: 'stem_lab/stem_tool_dataplot.js', state: { dataPlot: {} } });
    const chartBox = await page.locator('svg[aria-label="Chart of the current data set"]').first().boundingBox();
    expect(chartBox).toBeTruthy();
    expect(chartBox.y).toBeLessThan(500);

    await page.locator('[data-dp-outlier-load]').press('Enter');
    await page.locator('[data-dp-outlier-freeze]').tap();
    await page.locator('[data-dp-outlier-trial="highOutlier"]').tap();
    await expect.poll(async () => page.locator('[data-dp-outlier-svg]').isVisible()).toBe(true);
    await page.locator('[data-dp-outlier-trial="shift5"]').tap();
    await expect.poll(async () => page.locator('[data-dp-outlier-delta]').textContent()).toContain('ΔIQR = 0');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'dataPlot', async () => {
      expect(await page.locator('[data-dataplot-outlier-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-dp-outlier-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Water Cycle: zero 320px 200% overflow, controlled watershed contrast bench, forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'waterCycle', file: 'stem_lab/stem_tool_watercycle.js', state: { waterCycle: {} } });
    const canvasBox = await page.locator('canvas').first().boundingBox();
    expect(canvasBox).toBeTruthy();
    expect(canvasBox.y).toBeLessThan(300);

    await page.locator('[data-wc-contrast-trial="urban"]').press('Enter');
    await expect.poll(async () => page.locator('[data-wc-contrast-delta]').textContent()).toContain('▲ +');
    await page.locator('[data-wc-contrast-trial="forest"]').tap();
    await expect.poll(async () => page.locator('[data-wc-contrast-svg]').isVisible()).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'waterCycle', async () => {
      expect(await page.locator('[data-wc-contrast-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-wc-contrast-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);
