import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

/**
 * Titration Lab — the safety-drill countdown must not outlive the tool.
 *
 * The drill runs a window-level setInterval that is started and stopped from inside
 * render(). While the walkthrough keeps rendering that is fine. The moment it stops —
 * the student picks a different tool, or finishes the walkthrough — the stop branch
 * never runs again, and the interval keeps calling upd() five times a second for the
 * rest of the session, re-rendering the host over a tool nobody is looking at.
 *
 * This can only be tested in a real browser. The jsdom suites render through
 * renderToStaticMarkup, which never invokes a ref, so the teardown they would be
 * exercising does not exist there. It also cannot be caught by the render-smoke gate,
 * which renders once and never unmounts.
 */

const harness = new GlHarness({
  toolFile: 'stem_lab/stem_tool_titration.js',
  toolId: 'titrationLab',
  preScripts: ['stem_lab/stem_lab_module.js'],
  width: 900,
  height: 900,
  probes: `
    // Watch the actual 200 ms clock. Each lab now owns its interval in an effect.
    const drillIntervals = new Set();
    const schedule = window.setInterval.bind(window);
    const cancel = window.clearInterval.bind(window);
    window.setInterval = function(fn, ms, ...args) {
      const id = schedule(fn, ms, ...args);
      if (ms === 200) drillIntervals.add(id);
      return id;
    };
    window.clearInterval = function(id) { drillIntervals.delete(id); cancel(id); };
    window.__timer = function () { return [...drillIntervals][0] || null; };
    window.__drillClocks = function () { return drillIntervals.size; };
    // Count how often the tool writes state, so a leaked interval is visible as
    // writes continuing after the tool is gone rather than merely as a live handle.
    window.__writes = 0;
    window.__watchWrites = function () {
      var inner = window.__ctx.update;
      window.__ctx.update = function () { window.__writes++; return inner.apply(this, arguments); };
    };
  `,
});

test.describe.configure({ timeout: 150_000 });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });

// The walkthrough gate has no 3D surface, so the canvas wait has to be switched off —
// mount({ expectCanvas: false }) exists for exactly this.
async function mountGate(page: any, extra: Record<string, unknown> = {}) {
  await harness.mount(page, {
    titrationLab: Object.assign({
      safetyChecked: false, safetyStation: 4,
      drillActive: true, drillStartTime: Date.now(), drillAnswer: null, drillResult: null,
    }, extra),
  }, undefined, { expectCanvas: false });
  await page.evaluate(() => (window as any).__watchWrites());
}

test.describe('safety drill countdown lifecycle', () => {
  test('a running drill holds exactly one interval', async ({ page }) => {
    await mountGate(page);
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => (window as any).__timer()),
      'the countdown never started').not.toBeNull();

    // It must not stack a new interval on every tick.
    const before = await page.evaluate(() => (window as any).__timer());
    await page.waitForTimeout(900);
    const after = await page.evaluate(() => (window as any).__timer());
    expect(after, 'the interval id changed — a second timer was started').toBe(before);
    expect(await page.evaluate(() => (window as any).__drillClocks())).toBe(1);
    expect(await page.evaluate(() => (window as any).__toolData.titrationLab._drillTick)).toBeGreaterThan(0);
  });

  // THE regression this spec exists for.
  test('unmounting the tool stops the countdown', async ({ page }) => {
    await mountGate(page);
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => (window as any).__timer())).not.toBeNull();

    await page.evaluate(() => (window as any).__destroy());
    await page.waitForTimeout(300);

    expect(await page.evaluate(() => (window as any).__timer()),
      'the countdown survived unmount — it will keep firing for the rest of the session').toBeNull();

    // And prove it by watching for further writes.
    const settled = await page.evaluate(() => (window as any).__writes);
    await page.waitForTimeout(1200);
    const later = await page.evaluate(() => (window as any).__writes);
    expect(later, `${later - settled} state writes after unmount`).toBe(settled);
  });

  test('finishing the walkthrough also stops it', async ({ page }) => {
    await mountGate(page);
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => (window as any).__timer())).not.toBeNull();

    // Completing the gate swaps the whole subtree for the lab, which is an unmount.
    await page.evaluate(() => (window as any).__ctx.update('titrationLab', 'safetyChecked', true));
    await page.waitForTimeout(600);

    expect(await page.evaluate(() => (window as any).__timer()),
      'the countdown kept running after the student entered the lab').toBeNull();
  });
});

/**
 * The animated titration-curve canvas must survive a re-render.
 *
 * It was declared as an inline `ref: function (cvEl) {...}`, i.e. a new function
 * identity on every render, so React tore the animation down and set it up again on
 * every state change — resetting its clock and snapping the curve back to frame one
 * each time the volume slider moved, and rebuilding the canvas backing store, the
 * ResizeObserver and the visibilitychange listener along with it.
 *
 * Observe the actual canvas and its per-mount teardown function.
 */
test.describe('animated curve canvas lifecycle', () => {
  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('re-rendering does not restart the animation', async ({ page }) => {
    await harness.mount(page,
      { titrationLab: { safetyChecked: true, labTab: 'titrate', presetId: 'sa_sb', volumeAdded: 5 } },
      undefined, { expectCanvas: false });
    await page.waitForTimeout(900);
    const canvas = page.locator('[data-titration-anim="true"]');
    await expect(canvas).toHaveCount(1);
    const initial = await canvas.evaluateHandle((el: any) => el._ttCleanup);
    expect(await initial.evaluate(fn => typeof fn), 'the animation never started').toBe('function');

    // Ten ordinary state changes — exactly what dragging the volume slider produces.
    for (let i = 0; i < 10; i++) {
      await page.evaluate((v) => (window as any).__ctx.update('titrationLab', 'volumeAdded', v), 6 + i);
      await page.waitForTimeout(60);
      expect(await canvas.evaluate((el: any, original) => el._ttCleanup === original, initial)).toBe(true);
    }
    await page.waitForTimeout(400);
    expect(await canvas.evaluate((el: any, original) => el._ttCleanup === original, initial)).toBe(true);
    await initial.dispose();
  });

  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`leaving the tool tears the animation down (${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await harness.mount(page,
        { titrationLab: { safetyChecked: true, labTab: 'titrate', presetId: 'sa_sb', volumeAdded: 5 } },
        undefined, { expectCanvas: false });
      await page.waitForTimeout(700);
      const canvas = await page.locator('[data-titration-anim="true"]').elementHandle();
      expect(await canvas!.evaluate((el: any) => typeof el._ttCleanup)).toBe('function');

      await page.evaluate(() => (window as any).__destroy());
      await page.waitForTimeout(400);
      expect(await canvas!.evaluate((el: any) => [el.isConnected, !!el._ttCleanup, !!el._ttAnim, !!el._ttSetPaused]))
        .toEqual([false, false, false, false]);
      await canvas!.dispose();
    });
  }
});
