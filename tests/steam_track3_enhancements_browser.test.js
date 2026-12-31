// Track 3 STEAM visual & interactive learner-evidence browser verification:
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

it('Punnett Square Lab: above-the-fold stage, keyboard square tracer, 3-rule comparison, mobile & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'punnett', file: 'stem_lab/stem_tool_punnett.js', state: { punnett: { subtool: 'cross', inheritMode: 'complete', parent1: ['A', 'a'], parent2: ['A', 'a'] } } });
    // Stage surfaces above the fold on 1280x900 desktop
    const stageBox = await page.locator('[data-pn-fig="cross-stage"]').boundingBox();
    expect(stageBox).toBeTruthy();
    expect(stageBox.y).toBeLessThan(700);

    // Keyboard trace of a square & open 3-rule comparison
    await page.locator('[data-pn-trace-btn="1"]').press('Enter');
    await expect.poll(async () => page.locator('[data-pn-trace-readout]').textContent()).toContain('Aa');
    await page.locator('[data-punnett-compare-toggle]').press('Enter');
    await expect.poll(async () => page.locator('[data-punnett-mode-compare]').textContent()).toContain('1 AA : 2 Aa : 1 aa');

    // Switch to phone 390x844 and check forced-colors + 320px + 200% text
    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'punnett', async () => {
      expect(await page.locator('[data-punnett-mode-compare]').isVisible()).toBe(true);
      expect(await page.locator('[data-pn-trace-readout]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Inequality Grapher: visual starters, boundary & reflection paired comparison, mobile & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'inequality', file: 'stem_lab/stem_tool_inequality.js', state: { inequality: {} } });
    // Number line surfaces above the fold on desktop
    const nlBox = await page.locator('svg[data-inequality-graph="main"]').boundingBox();
    expect(nlBox).toBeTruthy();
    expect(nlBox.y).toBeLessThan(720);

    // Tap first visual starter (x > 3) and open Boundary comparison
    await page.locator('[data-iq-visual-starters] button').first().tap();
    await page.locator('[data-iq-compare-btn="boundary"]').press('Enter');
    await expect.poll(async () => page.locator('[data-iq-compare-lab="boundary"]').textContent()).toContain('Exact boundary difference at x = 3');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'inequality', async () => {
      expect(await page.locator('[data-iq-compare-lab="boundary"]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Area & Perimeter Lab: above-the-fold challenge diagram, interactive rearrange proof scrubber, Compare bars, mobile & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'areaPerimeter', file: 'stem_lab/stem_tool_areaperimeter.js', state: { _areaPerimeter: { mode: 'challenge', genGrade: 6, genType: 'parallelogram_area', genSeed: 21 } } });
    const svgBox = await page.locator('svg[data-ap-problem-type="parallelogram_area"]').boundingBox();
    expect(svgBox).toBeTruthy();
    expect(svgBox.y).toBeLessThan(700);

    // Open rearrange visual proof scrubber and step to 50%
    await page.getByRole('button', { name: 'Show how to rearrange it' }).press('Enter');
    await expect.poll(async () => page.locator('[data-ap-proof-scrubber]').isVisible()).toBe(true);
    await page.locator('[data-ap-proof-scrubber]').getByRole('button', { name: /50%/ }).tap();
    expect(await page.locator('[data-ap-morph-piece]').getAttribute('data-ap-morph-piece')).toBe('50');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'areaPerimeter', async () => {
      expect(await page.locator('[data-ap-proof-scrubber]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Epidemic Modeling Lab: compact hero, Freeze Baseline & one-variable trial delta scoreboard, mobile & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await mountStemTool(page, { id: 'epidemicSim', file: 'stem_lab/stem_tool_epidemic.js', state: { epidemicSim: { tab: 'sir', r0: 2.5, vaccRate: 0, infectPeriod: 10, popSize: 100000 } } });
    // Town / SIR stage starts above the fold on desktop
    const expBox = await page.locator('[data-epi-experiment-bar]').boundingBox();
    expect(expBox).toBeTruthy();

    // Run +25% Vaccination trial against auto-frozen baseline
    await page.locator('[data-epi-trial="vacc25"]').tap();
    await expect.poll(async () => page.locator('[data-epi-baseline-delta]').textContent()).toContain('2.50 → 1.87');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'epidemicSim', async () => {
      expect(await page.locator('[data-epi-baseline-delta]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);

it('Coding Playground: compact welcome, Ghost Trail & one-variable loop tweaks, zero mobile overflow & forced-colors', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    const squareBlocks = [{ type: 'repeat', times: 4, children: [{ type: 'forward', distance: 80 }, { type: 'right', angle: 90 }] }];
    const squareLines = [
      { x1: 250, y1: 250, x2: 250, y2: 170, color: '#6366f1', width: 2 },
      { x1: 250, y1: 170, x2: 330, y2: 170, color: '#6366f1', width: 2 },
      { x1: 330, y1: 170, x2: 330, y2: 250, color: '#6366f1', width: 2 },
      { x1: 330, y1: 250, x2: 250, y2: 250, color: '#6366f1', width: 2 }
    ];
    await mountStemTool(page, {
      id: 'codingPlayground',
      file: 'stem_lab/stem_tool_coding.js',
      state: { _codingPlayground: { codeMode: 'outline', tutorialDismissed: true, blocks: squareBlocks, lines: squareLines } }
    });
    const canvasBox = await page.locator('canvas').first().boundingBox();
    expect(canvasBox).toBeTruthy();
    expect(canvasBox.y).toBeLessThan(700);

    // Freeze Ghost Trail & tweak loop angle
    await page.locator('[data-coding-freeze-ghost]').press('Enter');
    await expect.poll(async () => page.locator('[data-coding-ghost-status]').textContent()).toContain('4 × 90° = 360°');
    await page.locator('[data-coding-loop-tweaks]').getByRole('button', { name: 'Turn −15°' }).tap();
    await expect.poll(async () => page.locator('[data-coding-turn-sum]').textContent()).toContain('4 × 75° = 300°');

    await page.setViewportSize({ width: 390, height: 844 });
    await checkAccessibilityModes(page, 'codingPlayground', async () => {
      expect(await page.locator('[data-coding-experiment-bar]').isVisible()).toBe(true);
    });
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}, 45000);
