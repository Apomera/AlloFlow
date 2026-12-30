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

test.describe('Calculus Explorer 3D studio stages', () => {
  const harness = new GlHarness({
    toolFile: 'stem_lab/stem_tool_calculus.js',
    toolId: 'calculus',
    preScripts: ['stem_lab/stem_lab_module.js'],
    appStyles: true, layout: 'document', width: 1080, height: 920,
  });
  test.beforeAll(async () => { await harness.start(); });
  test.afterAll(async () => { await harness.stop(); });
  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('Integral 3D slabs/revolve and Derivative 3D slope track live math, respect predict mode, and keep 2D Compare handles', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));

    await harness.mount(page, { calculus: { tab: 'integral', mode: 'left', n: 8, xMin: 0, xMax: 4 } }, undefined, { expectCanvas: false });
    const rStage = page.locator('[data-study-stage="riemann"]');

    // 3D slabs updates live across rules and sign-changing functions
    await rStage.locator('[data-study-view="1"]').click();
    const rGl = rStage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas');
    await expect(rGl).toBeVisible();
    await expect(rStage).toContainText(/sum\s*≈/i);
    const leftShot = await rGl.screenshot({ animations: 'disabled' });

    await page.evaluate(() => (window as any).__ctx.updateMulti('calculus', { fnMode: 'typed', fnText: 'sin(x)', xMin: -3, xMax: 3, n: 10, mode: 'left' }));
    await expect.poll(async () => !(await rGl.screenshot({ animations: 'disabled' })).equals(leftShot)).toBe(true);
    const sinLeftShot = await rGl.screenshot({ animations: 'disabled' });

    await page.evaluate(() => (window as any).__ctx.updateMulti('calculus', { mode: 'trapezoid', n: 6 }));
    await expect.poll(async () => !(await rGl.screenshot({ animations: 'disabled' })).equals(sinLeftShot)).toBe(true);
    const trapShot = await rGl.screenshot({ animations: 'disabled' });

    await page.evaluate(() => (window as any).__ctx.updateMulti('calculus', { mode: 'simpson', n: 6 }));
    await expect.poll(async () => !(await rGl.screenshot({ animations: 'disabled' })).equals(trapShot)).toBe(true);

    // Revolve 3D displays cutaway solid and disk/frustum volume
    await rStage.locator('[data-study-view="2"]').click();
    await expect(rStage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas')).toBeVisible();
    await expect(rStage).toContainText(/V\s*≈/i);

    // predictOpen withholds numeric sum and volume in both 3D captions
    await page.evaluate(() => (window as any).__ctx.updateMulti('calculus', { fnMode: 'quad', xMin: 0, xMax: 4, n: 8, mode: 'left', predictMode: true, predictSubmitted: false }));
    await expect(rStage).toContainText(/commit your estimate/i);
    await expect(rStage).not.toContainText(/V\s*≈/i);
    await rStage.locator('[data-study-view="1"]').click();
    await expect(rStage).toContainText(/commit your estimate/i);
    await expect(rStage).not.toContainText(/sum\s*≈/i);

    // Compare mode keeps 2D Integral SVG and draggable bound handles mounted
    await page.evaluate(() => (window as any).__ctx.updateMulti('calculus', { predictMode: false }));
    await rStage.locator('[data-study-view="3"]').click();
    await expect(page.locator('[data-calc-int-graph]')).toBeVisible();
    await expect(page.locator('[data-calc-bound-handle]').first()).toBeVisible();

    // Derivative tab 3D slope + Compare
    await page.evaluate(() => (window as any).__ctx.updateMulti('calculus', { tab: 'derivative', fnMode: 'typed', fnText: 'sin(x)', xMin: -3, xMax: 3, x0: 0.7, secantH: 0.8 }));
    const dStage = page.locator('[data-study-stage="derivative"]');
    await dStage.locator('[data-study-view="1"]').click();
    const dGl = dStage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas');
    await expect(dGl).toBeVisible();
    const slopeShot = await dGl.screenshot({ animations: 'disabled' });
    await page.evaluate(() => (window as any).__ctx.updateMulti('calculus', { x0: -0.9 }));
    await expect.poll(async () => !(await dGl.screenshot({ animations: 'disabled' })).equals(slopeShot)).toBe(true);
    await dStage.locator('[data-study-view="2"]').click();
    await expect(page.locator('[data-calc-deriv-graph]')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('blocked WebGL keeps 2D Calculus graphs usable and phone layouts avoid overflow', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await blockWebgl(page);
    await harness.mount(page, { calculus: { tab: 'integral' } }, undefined, { expectCanvas: false });
    await page.addStyleTag({ content: '#wrap{width:100%}' });

    for (const [tab, stageName, sel] of [['integral', 'riemann', '[data-calc-int-graph]'], ['derivative', 'derivative', '[data-calc-deriv-graph]']] as const) {
      await page.evaluate((t) => (window as any).__ctx.updateMulti('calculus', { tab: t }), tab);
      const st = page.locator(`[data-study-stage="${stageName}"]`);
      await st.locator('[data-study-view="1"]').click();
      await expect(st.locator('.allo-orbit-study')).toHaveAttribute('data-orbit-status', 'failed');
      await expect(page.locator(sel)).toBeVisible();
    }

    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
  });
});
