// Track 7 STEAM visual & interactive learner-evidence browser verification:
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

it('Magnetism Lab: lifted compass field, dipole 1/r³ & 2:1 proof bench, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'magnetism', file: 'stem_lab/stem_tool_magnetism.js', state: { magnetism: {} } });
    const fieldBox = await page.locator('.mag-field-view').first().boundingBox();
    expect(fieldBox).toBeTruthy();
    expect(fieldBox.y).toBeLessThan(440);

    await page.locator('[data-mag-dipole-trial="axial1"]').press('Enter');
    await page.locator('[data-mag-dipole-freeze]').tap();
    await page.locator('[data-mag-dipole-trial="axial2"]').tap();
    await expect.poll(async () => page.locator('[data-mag-dipole-delta]').textContent()).toContain('0.125×');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'magnetism', async () => {
      expect(await page.locator('[data-mag-dipole-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-mag-dipole-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Cell Simulator: zero 320px 200% overflow, SA:V = 6/d scale proof bench & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'cell', file: 'stem_lab/stem_tool_cell.js', state: { cell: {} } });
    const petriBox = await page.locator('canvas').first().boundingBox();
    expect(petriBox).toBeTruthy();
    expect(petriBox.y).toBeLessThan(430);

    await page.locator('[data-cell-scale-freeze]').press('Enter');
    await page.locator('[data-cell-scale-trial="doubleD"]').tap();
    await expect.poll(async () => page.locator('[data-cell-scale-delta]').textContent()).toContain('SA 4.00× · Vol 8.00×');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'cell', async () => {
      expect(await page.locator('[data-cell-scale-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-cell-scale-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Chemistry Lab: lifted hub, stoichiometric scaling & mass-conservation proof bench, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, {
      id: 'chemBalance',
      file: 'stem_lab/stem_tool_chembalance.js',
      state: { chemBalance: { subtool: 'balance', _everPicked: true, _activeCategory: 'core', coefficients: [2, 1, 2] } }
    });
    await page.locator('[data-chem-mass-freeze]').press('Enter');
    await page.locator('[data-chem-mass-trial="double"]').tap();
    await expect.poll(async () => page.locator('[data-chem-mass-delta]').textContent()).toContain('4 : 2 : 4');
    await page.locator('[data-chem-mass-trial="reduce"]').tap();
    await expect.poll(async () => page.locator('[data-chem-mass-delta]').textContent()).toContain('2 : 1 : 2');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'chemBalance', async () => {
      expect(await page.locator('[data-chem-mass-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-chem-mass-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Number Line: signed distance, opposites & absolute-value proof bench, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'numberline', file: 'stem_lab/stem_tool_numberline.js', state: { _numberline: { tab: 'explore' } } });
    await page.locator('[data-nl-dist-trial="crossZero"]').press('Enter');
    await page.locator('[data-nl-dist-freeze]').tap();
    await page.locator('[data-nl-dist-trial="swap"]').tap();
    await expect.poll(async () => page.locator('[data-nl-dist-delta]').textContent()).toContain('−8');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'numberline', async () => {
      expect(await page.locator('[data-nl-distance-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-nl-distance-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Area Model: lifted SVG above fold, binomial identity & place-value proof bench, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'areamodel', file: 'stem_lab/stem_tool_areamodel.js', state: { areamodel: {} } });
    const svgBox = await page.locator('svg[data-algebra-model]').first().boundingBox();
    expect(svgBox).toBeTruthy();
    expect(svgBox.y).toBeLessThan(790);

    await page.locator('[data-am-proof-trial="base10"]').press('Enter');
    await expect.poll(async () => page.locator('[data-am-proof-delta]').textContent()).toContain('156');
    await page.locator('[data-am-proof-freeze]').tap();
    await page.locator('[data-am-proof-trial="swap"]').tap();
    await expect.poll(async () => page.locator('[data-am-proof-delta]').textContent()).toContain('1.00×');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'areamodel', async () => {
      expect(await page.locator('[data-areamodel-proof-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-am-proof-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);
