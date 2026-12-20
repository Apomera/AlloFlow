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

test.describe('Semiconductor Lab 3D studio stages', () => {
  const harness = new GlHarness({
    toolFile: 'stem_lab/stem_tool_semiconductor.js',
    toolId: 'semiconductor',
    preScripts: ['stem_lab/stem_lab_module.js'],
    appStyles: true, layout: 'document', width: 1080, height: 920,
  });
  test.beforeAll(async () => { await harness.start(); });
  test.afterAll(async () => { await harness.stop(); });
  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('band gap, P-N junction, and transistor 3D views track live parameters and keep 2D canvases in Compare mode', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));

    await harness.mount(page, { semiconductor: { mode: 'explore', subtool: 'bandgap', material: 'silicon', showFermi: true, showPhoton: true, photonNm: 450 } }, undefined, { expectCanvas: false });
    const bgStage = page.locator('[data-study-stage="bandgap"]');
    await bgStage.locator('[data-study-view="1"]').click();
    const bgGl = bgStage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas');
    await expect(bgGl).toBeVisible();
    await expect(bgStage).toContainText('1.12 eV');
    // Temperature slider remains accessible while 3D bands are open
    await expect(page.locator('#semiconductor-material-select')).toBeVisible();

    const allowedShot = await bgGl.screenshot({ animations: 'disabled' });
    await page.evaluate(() => (window as any).__ctx.updateMulti('semiconductor', { photonNm: 1400 }));
    await expect.poll(async () => !(await bgGl.screenshot({ animations: 'disabled' })).equals(allowedShot)).toBe(true);

    // Compare mode keeps original 2D canvas visible
    await bgStage.locator('[data-study-view="2"]').click();
    await expect(page.locator('#semi-bandgap-canvas')).toBeVisible();

    // P-N junction 3D responds to forward vs reverse bias
    await page.evaluate(() => (window as any).__ctx.updateMulti('semiconductor', { subtool: 'pnjunction', pnBias: 0.5, pnLedMode: true }));
    const pnStage = page.locator('[data-study-stage="pnjunction"]');
    await pnStage.locator('[data-study-view="1"]').click();
    const pnGl = pnStage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas');
    await expect(pnGl).toBeVisible();
    const fwdShot = await pnGl.screenshot({ animations: 'disabled' });
    await page.evaluate(() => (window as any).__ctx.updateMulti('semiconductor', { pnBias: -2.0, pnLedMode: false }));
    await expect.poll(async () => !(await pnGl.screenshot({ animations: 'disabled' })).equals(fwdShot)).toBe(true);

    // Transistor 3D covers NMOS, BJT, CMOS, and preserves existing 3D device cutaway button
    await page.evaluate(() => (window as any).__ctx.updateMulti('semiconductor', { subtool: 'transistor', transistorType: 'mosfet-n', showCMOS: false, gateVoltage: 3.5, drainVoltage: 5.0 }));
    await expect(page.getByRole('button', { name: '3D device cutaway' })).toBeVisible();
    const trStage = page.locator('[data-study-stage="transistor"]');
    await trStage.locator('[data-study-view="1"]').click();
    await expect(trStage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas')).toBeVisible();
    await page.evaluate(() => (window as any).__ctx.updateMulti('semiconductor', { showCMOS: true, gateVoltage: 0.0 }));
    await trStage.locator('[data-study-view="2"]').click();
    await expect(page.locator('#semi-transistor-canvas')).toBeVisible();

    // Load guided setup auto-expands the step list
    await page.evaluate(() => (window as any).__ctx.updateMulti('semiconductor', { subtool: 'bandgap' }));
    await page.getByRole('button', { name: 'Load guided setup' }).click();
    await expect(page.locator('.semi-guided-fold')).toHaveAttribute('open', '');
    expect(errors).toEqual([]);
  });

  test('blocked WebGL keeps original 2D canvases usable and phone layouts avoid overflow', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await blockWebgl(page);
    await harness.mount(page, { semiconductor: { mode: 'explore', subtool: 'bandgap' } }, undefined, { expectCanvas: false });
    await page.addStyleTag({ content: '#wrap{width:100%}' });

    for (const [subtool, canvasSel] of [['bandgap', '#semi-bandgap-canvas'], ['pnjunction', '#semi-pn-canvas'], ['transistor', '#semi-transistor-canvas']] as const) {
      await page.evaluate((s) => (window as any).__ctx.updateMulti('semiconductor', { subtool: s }), subtool);
      const st = page.locator(`[data-study-stage="${subtool}"]`);
      await st.locator('[data-study-view="1"]').click();
      await expect(st.locator('.allo-orbit-study')).toHaveAttribute('data-orbit-status', 'failed');
      await expect(page.locator(canvasSel)).toBeVisible();
    }

    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
  });
});
