// Track 5 STEAM visual & interactive learner-evidence browser verification:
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

it('Calculus Explorer: lifted Riemann graph, n ladder + 5-method convergence proof, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'calculus', file: 'stem_lab/stem_tool_calculus.js', state: { calculus: { tab: 'integral', a: 1, b: 0, c: 0, xMin: 0, xMax: 3, n: 20, mode: 'left', tutorialDismissed: true } } });
    const graphBox = await page.locator('svg[data-calc-fig="integral"]').first().boundingBox();
    expect(graphBox).toBeTruthy();
    expect(graphBox.y).toBeLessThan(670);

    // Step n via keyboard, answer Over/Under via tap, inspect 5-method bars
    await page.locator('[data-calc-n-step="8"]').press('Enter');
    await page.locator('[data-calc-overunder] button[aria-label*="UNDER"]').tap();
    await expect.poll(async () => page.locator('[data-calc-method-bars]').textContent()).toContain('9.0000');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'calculus', async () => {
      expect(await page.locator('[data-calc-convergence-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-calc-method-bars]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Angle Explorer: lifted puzzle diagram, explore partner/turn proof bench, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    // Default Angle puzzles diagram lifted vs 719 baseline
    await mountStemTool(page, { id: 'protractor', file: 'stem_lab/stem_tool_angles.js', state: { protractor: {} } });
    const pzBox = await page.locator('[data-angles-root] svg[aria-label^="Diagram:"]').first().boundingBox();
    expect(pzBox).toBeTruthy();
    expect(pzBox.y).toBeLessThan(660);

    // Explore tab partner relationships & turn-fraction proof
    await mountStemTool(page, { id: 'protractor', file: 'stem_lab/stem_tool_angles.js', state: { protractor: { activeTab: 'explore' } } });
    await page.locator('[data-angle-snap="60"]').click();
    await expect.poll(async () => page.locator('[data-angle-turn-badge]').textContent()).toContain('1/6 turn');
    await page.locator('[data-angle-swap="comp"]').press('Enter');
    await expect.poll(async () => page.locator('[data-angle-turn-badge]').textContent()).toContain('1/12 turn');
    await page.locator('[data-angle-swap="supp"]').tap();
    await expect.poll(async () => page.locator('[data-angle-class-badge="obtuse"]').isVisible()).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'protractor', async () => {
      expect(await page.locator('[data-angle-proof-bench]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('DNA Lab: Chargaff & thermal stability H-bond contrast, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'dnaLab', file: 'stem_lab/stem_tool_dna.js', state: { dnaLab: { tab: 'build' } } });
    const helixBox = await page.locator('[data-dna-workspace="build"] canvas').first().boundingBox();
    expect(helixBox).toBeTruthy();
    expect(helixBox.y).toBeLessThan(600);

    await page.locator('[data-dna-stability-trial="gcRich"]').press('Enter');
    await expect.poll(async () => page.locator('[data-dna-stability-delta]').textContent()).toContain('▲ +');
    await page.locator('[data-dna-stability-trial="atRich"]').tap();
    await expect.poll(async () => page.locator('[data-dna-stability-delta]').textContent()).toContain('▼');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'dnaLab', async () => {
      expect(await page.locator('[data-dna-chargaff-bench]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Probability Lab: unclipped legend, Law of Large Numbers gap proof, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'probability', file: 'stem_lab/stem_tool_probability.js', state: { probability: { mode: 'coin', results: [], counts: {}, trials: 0 } } });
    // Verify SVG viewBox height has bottom clearance for legend (H = 224)
    const vb = await page.locator('svg[data-probability-stage="coin"]').getAttribute('viewBox');
    expect(vb).toBe('0 0 340 224');

    await page.locator('[data-prob-lln-step="10"]').press('Enter');
    await expect.poll(async () => page.locator('[data-prob-lln-compare]').textContent()).toContain('N = 10:');
    await page.locator('[data-prob-lln-step="100"]').tap();
    await expect.poll(async () => page.locator('[data-prob-lln-compare]').textContent()).toContain('Full 110 gap:');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'probability', async () => {
      expect(await page.locator('[data-prob-lln-bench]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Physics Simulator: above-the-fold flight canvas, controlled launch comparison proofs, zero 320px 200% overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'physics', file: 'stem_lab/stem_tool_physics.js', state: { physics: { angle: 45, velocity: 20, gravity: 9.8, launchHeight: 0, airResist: false } } });
    const wbBox = await page.locator('[data-physics-workbench]').boundingBox();
    expect(wbBox).toBeTruthy();
    expect(wbBox.y).toBeLessThan(475);
    const canvasBox = await page.locator('#physicsCanvas').boundingBox();
    expect(canvasBox).toBeTruthy();
    expect(canvasBox.y).toBeLessThan(525);

    await page.locator('[data-phys-cmp-trial="complement"]').press('Enter');
    await expect.poll(async () => page.locator('[data-phys-cmp-delta]').textContent()).toContain('1.00×');
    await page.locator('[data-phys-cmp-clear]').tap();
    await page.locator('[data-phys-cmp-trial="doubleV"]').tap();
    await expect.poll(async () => page.locator('[data-phys-cmp-delta]').textContent()).toContain('4.00×');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'physics', async () => {
      expect(await page.locator('[data-phys-compare-bench]').isVisible()).toBe(true);
      expect(await page.locator('[data-phys-cmp-svg]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);
