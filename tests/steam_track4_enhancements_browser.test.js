// Track 4 STEAM visual & interactive learner-evidence browser verification:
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

it('Fraction Lab: above-the-fold pie, equivalence & benchmark proof, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'fractionViz', file: 'stem_lab/stem_tool_fractions.js', state: { _fractions: { tab: 'practice', pieces: { numerator: 3, denominator: 4 } } } });
    const stageBox = await page.locator('[data-study-stage="partition"]').first().boundingBox();
    expect(stageBox).toBeTruthy();
    expect(stageBox.y).toBeLessThan(620);

    // Keyboard & touch on Equivalence & benchmark proof
    await page.locator('[data-frac-equiv-k="3"]').press('Enter');
    await expect.poll(async () => page.locator('[data-frac-equiv-readout]').textContent()).toContain('3/4 = 9/12');
    await page.locator('[data-frac-equiv-apply]').tap();
    await expect.poll(async () => page.locator('[data-frac-equiv-simplify]').isVisible()).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'fractionViz', async () => {
      expect(await page.locator('[data-frac-equiv-bench]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Ratios Lab: above-the-fold tape/diagram, starting-fee (+b) comparator & k-bars, mobile & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    // First check default proportional mode above-the-fold improvement (#ratio-challenge-section above fold, graph lifted vs 1105 baseline)
    await mountStemTool(page, { id: 'ratioLab', file: 'stem_lab/stem_tool_ratios.js', state: { _ratioLab: {} } });
    const challengeBox = await page.locator('#ratio-challenge-section').boundingBox();
    expect(challengeBox).toBeTruthy();
    expect(challengeBox.y).toBeLessThan(700);
    const firstSvgBox = await page.locator('[data-rl-fig="prop-graph"] svg').first().boundingBox();
    expect(firstSvgBox).toBeTruthy();
    expect(firstSvgBox.y).toBeLessThan(1020);

    // Mount proportional mode and expand Free exploration to verify starting-fee comparator & y ÷ x bar chart
    await mountStemTool(page, { id: 'ratioLab', file: 'stem_lab/stem_tool_ratios.js', state: { _ratioLab: { view: 'practice', mode: 'proportional', predictFirst: false, propX: '1, 2, 4', propY: '3, 6, 12' } } });
    await page.locator('[data-ratio-exploration] > summary').click();
    await page.locator('[data-ratio-fee-btn="3"]').press('Enter');
    await expect.poll(async () => page.locator('[data-ratio-k-bars]').textContent()).toContain('shifts y ÷ x');
    await page.locator('[data-ratio-fee-btn="0"]').tap();
    await expect.poll(async () => page.locator('[data-ratio-k-bars]').textContent()).toContain('constant rate k =');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'ratioLab', async () => {
      expect(await page.locator('[data-ratio-fee-lab]').isVisible()).toBe(true);
      expect(await page.locator('[data-ratio-k-bars]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Molecule Lab: above-the-fold viewer, side-by-side VSEPR contrast pairs, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'molecule', file: 'stem_lab/stem_tool_molecule.js', state: { molecule: { moleculeMode: 'viewer', tutorialDismissed: true, formula: 'H₂O' } } });
    const stageBox = await page.locator('[data-molecule-tool] svg[aria-label*="molecule structure"]').first().boundingBox();
    expect(stageBox).toBeTruthy();
    expect(stageBox.y).toBeLessThan(500);

    // Open classic H2O vs CO2 contrast pair via keyboard
    await page.locator('[data-mol-pair="H2O-CO2"]').press('Enter');
    await expect.poll(async () => page.locator('[data-mol-angle-delta]').textContent()).toContain('75.5°');
    await page.locator('[data-mol-pair="CH4-NH3"]').tap();
    await expect.poll(async () => page.locator('[data-mol-angle-delta]').textContent()).toContain('2.5°');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'molecule', async () => {
      expect(await page.locator('[data-mol-compare-panel]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Ecosystem Simulator: above-the-fold graph, controlled shock comparison, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'ecosystem', file: 'stem_lab/stem_tool_ecosystem.js', state: { ecosystem: { tab: 'explore', tutorialDismissed: true } } });
    const canvasBox = await page.locator('[data-ecosystem-tool] canvas').first().boundingBox();
    expect(canvasBox).toBeTruthy();
    expect(canvasBox.y).toBeLessThan(860);

    // Trigger Drought shock via tap & restore via keyboard
    await page.locator('[data-eco-shock-trial="drought"]').tap();
    await expect.poll(async () => page.locator('[data-eco-shock-delta]').textContent()).toContain('Peak Prey');
    await expect.poll(async () => page.locator('[data-eco-shock-svg]').isVisible()).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'ecosystem', async () => {
      expect(await page.locator('[data-eco-shock-bar]').isVisible()).toBe(true);
      expect(await page.locator('[data-eco-shock-delta]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Function Grapher: above-the-fold 2D graph, Transform vs Parent lab, mobile & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'funcGrapher', file: 'stem_lab/stem_tool_funcgrapher.js', state: { funcGrapher: { type: 'quadratic', a: 1, b: 0, c: 0, compare: false, traceX: 1 } } });
    const svgBox = await page.locator('svg[aria-label*="Function graph"]').first().boundingBox();
    expect(svgBox).toBeTruthy();
    expect(svgBox.y).toBeLessThan(620);

    // Shift +2 via keyboard & Reflect via tap
    await page.locator('[data-fg-xform="shiftUp"]').press('Enter');
    await expect.poll(async () => page.locator('[data-fg-transform-diff]').textContent()).toContain('Δy = +2');
    await page.locator('[data-fg-xform="reflect"]').tap();
    await expect.poll(async () => page.locator('[data-fg-transform-diff]').textContent()).toContain('Reflected across x-axis');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'funcGrapher', async () => {
      expect(await page.locator('[data-fg-transform-lab]').isVisible()).toBe(true);
      expect(await page.locator('[data-fg-transform-diff]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);
