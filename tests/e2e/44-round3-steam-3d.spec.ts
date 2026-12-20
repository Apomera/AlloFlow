import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

test.describe.configure({ timeout: 120_000 });
test.use({ actionTimeout: 15_000, video: 'off' });

async function blockWebgl(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: any[]) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return orig.apply(this, [type, ...args] as any);
    };
  });
}

test.describe('Wheel & Fire 3D studio stage', () => {
  const harness = new GlHarness({
    toolFile: 'stem_lab/stem_tool_wheelandfire.js',
    toolId: 'wheelAndFire',
    preScripts: ['stem_lab/stem_lab_module.js'],
    appStyles: true, layout: 'document', width: 1080, height: 920,
  });
  test.beforeAll(async () => { await harness.start(); });
  test.afterAll(async () => { await harness.stop(); });
  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('cutaway wall gauge is independent of shaping, presets expand, and risk inspection returns to Shape clay', async ({ page }) => {
    await harness.mount(page, { wheelAndFire: { tutorialDismissed: true } }, undefined, { expectCanvas: false });
    const stage = page.locator('[data-study-stage="pottery"]');
    const beforeRadii = await page.evaluate(() => JSON.stringify((window as any).__toolData.wheelAndFire?.vessel?.radii || null));

    await stage.locator('[data-study-view="1"]').click();
    await expect(stage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas')).toBeVisible();
    await stage.locator('[data-study-view="2"]').click();
    await expect(stage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas')).toBeVisible();

    const gauge = page.getByLabel('Inspect wall thickness by ring');
    await gauge.fill('20');
    await expect(page.locator('.wf-section-readout')).toContainText('Ring 20');
    expect(await page.evaluate(() => JSON.stringify((window as any).__toolData.wheelAndFire?.vessel?.radii || null))).toBe(beforeRadii);

    await page.locator('.wf-presets summary').click();
    await expect(page.locator('.wf-preset-chip').first()).toBeVisible();

    await page.locator('[data-wheel-fire-ring-risk-inspect="true"]').click();
    await expect(stage.locator('[data-study-view="0"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(stage.locator('[data-study-editor]')).toBeVisible();
  });

  test('blocked WebGL keeps the shaping editor visible and phone layouts avoid overflow', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await blockWebgl(page);
    await harness.mount(page, { wheelAndFire: { tutorialDismissed: true } }, undefined, { expectCanvas: false });
    const stage = page.locator('[data-study-stage="pottery"]');
    await stage.locator('[data-study-view="1"]').click();
    await expect(stage.locator('.allo-orbit-study')).toHaveAttribute('data-orbit-status', 'failed');
    await expect(stage.locator('[data-study-editor]')).toBeVisible();
    await page.addStyleTag({ content: '#wrap{width:100%}' });
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
  });
});

test.describe('Wave Simulator 3D studio stage', () => {
  const harness = new GlHarness({
    toolFile: 'stem_lab/stem_tool_wave.js',
    toolId: 'wave',
    preScripts: ['stem_lab/stem_lab_module.js'],
    appStyles: true, layout: 'document', width: 1100, height: 920,
  });
  test.beforeAll(async () => { await harness.start(); });
  test.afterAll(async () => { await harness.stop(); });
  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('Compare keeps the 2D canvas mounted, paused amplitude edits repaint 3D, all 7 modes work, and mount/dispose stays clean', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await harness.mount(page, { wave: { tutorialDismissed: true, waveMode: 'free', paused: true, amplitude: 40 } }, undefined, { expectCanvas: false });

    const stage = page.locator('[data-study-stage="wave"]');
    const canvas2d = page.locator('canvas[data-wave-canvas]');
    await expect(canvas2d).toBeVisible();
    const initialHandle = await canvas2d.elementHandle();

    await stage.locator('[data-study-view="2"]').press('Enter');
    const glCanvas = stage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas');
    await expect(glCanvas).toBeVisible();
    expect(await canvas2d.evaluate((el, first) => el === first, initialHandle)).toBe(true);

    const before = await glCanvas.screenshot({ animations: 'disabled' });
    await page.evaluate(() => (window as any).__ctx.updateMulti('wave', { amplitude: 95, paused: true }));
    await expect.poll(async () => !(await glCanvas.screenshot({ animations: 'disabled' })).equals(before)).toBe(true);

    for (const waveMode of ['standing', 'ripple', 'reflection', 'longitudinal', 'doppler', 'spectrum', 'free']) {
      await page.evaluate((m) => (window as any).__ctx.updateMulti('wave', { waveMode: m }), waveMode);
      await expect(glCanvas).toBeVisible();
    }

    for (let i = 0; i < 5; i++) {
      await stage.locator('[data-study-view="0"]').click();
      await stage.locator('[data-study-view="1"]').click();
      await expect(glCanvas).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test('blocked WebGL preserves the live wave diagram under reduced motion and narrow phone widths', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await blockWebgl(page);
    await harness.mount(page, { wave: { tutorialDismissed: true } }, undefined, { expectCanvas: false });
    const stage = page.locator('[data-study-stage="wave"]');
    await stage.locator('[data-study-view="1"]').click();
    await expect(stage.locator('.allo-orbit-study')).toHaveAttribute('data-orbit-status', 'failed');
    await expect(page.locator('canvas[data-wave-canvas]')).toBeVisible();
    await page.addStyleTag({ content: '#wrap{width:100%}' });
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
  });
});

for (const regId of ['fractions', 'fractionViz'] as const) {
  test.describe(`Fraction Lab 3D stage (${regId})`, () => {
    const harness = new GlHarness({
      toolFile: 'stem_lab/stem_tool_fractions.js',
      toolId: regId,
      preScripts: ['stem_lab/stem_lab_module.js'],
      appStyles: true, layout: 'document', width: 960, height: 900,
    });
    test.beforeAll(async () => { await harness.start(); });
    test.afterAll(async () => { await harness.stop(); });
    test.afterEach(async ({ page }) => { await harness.destroy(page); });

    test('canvas tap updates fraction, Split each shows equivalence, Compare shows 3D strips, and identify challenge hides answers', async ({ page }) => {
      await harness.mount(page, { _fractions: { tutorialDismissed: true, navMode: 'learn', tab: 'practice', pieces: { numerator: 3, denominator: 8 } } }, undefined, { expectCanvas: false });
      const stage = page.locator('[data-study-stage="partition"]');
      await stage.locator('[data-study-view="2"]').click();
      await expect(stage).toContainText(/3\/8\s*=\s*6\/16/);

      await stage.locator('[data-study-view="1"]').click();
      const canvas = page.locator('canvas[data-fraction-pieces]');
      await expect(canvas).toBeVisible();
      const box = (await canvas.boundingBox())!;
      let changed = false;
      for (const [fx, fy] of [[0.3, 0.55], [0.28, 0.45], [0.55, 0.72], [0.7, 0.55], [0.4, 0.72]]) {
        await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
        const now = await page.evaluate(() => (window as any).__toolData._fractions.pieces.numerator);
        if (now !== 3) { changed = true; break; }
      }
      expect(changed).toBe(true);

      await page.evaluate(() => (window as any).__ctx.updateMulti('_fractions', { navMode: 'learn', tab: 'compare', num1: 2, den1: 3, num2: 3, den2: 4 }));
      const cmp = page.locator('[data-study-stage="compare-pieces"]');
      await cmp.locator('[data-study-view="1"]').click();
      await expect(cmp.locator('.allo-orbit-study[data-orbit-status="ready"] canvas')).toBeVisible();
      await expect(cmp).toContainText('Back');
      await expect(cmp).toContainText('Front');

      await page.evaluate(() => (window as any).__ctx.updateMulti('_fractions', {
        navMode: 'learn', tab: 'practice', pieces: { numerator: 3, denominator: 8 },
        challenge: { answered: false, type: 'identify', numerator: 3, denominator: 8 },
      }));
      await expect(stage.locator('[data-study-view]')).toHaveCount(2);
      await stage.locator('[data-study-view="1"]').click();
      await expect(canvas).toBeVisible();
      await expect(stage).toContainText('How many equal parts are filled?');
      await expect(stage).not.toContainText('3/8');
      const idBox = (await canvas.boundingBox())!;
      for (const [fx, fy] of [[0.3, 0.55], [0.55, 0.72], [0.7, 0.55]]) {
        await page.mouse.click(idBox.x + idBox.width * fx, idBox.y + idBox.height * fy);
        await page.waitForTimeout(100);
      }
      expect(await page.evaluate(() => (window as any).__toolData._fractions.pieces.numerator)).toBe(3);
    });

    test('blocked WebGL keeps the 2D fraction editor visible', async ({ page }) => {
      await blockWebgl(page);
      await harness.mount(page, { _fractions: { tutorialDismissed: true, navMode: 'learn', tab: 'practice', pieces: { numerator: 3, denominator: 8 } } }, undefined, { expectCanvas: false });
      const stage = page.locator('[data-study-stage="partition"]');
      await stage.locator('[data-study-view="1"]').click();
      await expect(stage.locator('.allo-orbit-study')).toHaveAttribute('data-orbit-status', 'failed');
      await expect(stage.locator('[data-study-editor]')).toBeVisible();
    });
  });
}
