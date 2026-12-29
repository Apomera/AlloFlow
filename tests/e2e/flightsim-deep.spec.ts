import { expect, test, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

test.use({ video: 'off', hasTouch: true });
test.describe.configure({ timeout: 180_000, retries: 0 });

const harness = new GlHarness({
  toolId: 'flightSim',
  toolFile: 'stem_lab/stem_tool_flightsim.js',
  preScripts: ['stem_lab/stem_lab_module.js'],
  layout: 'document',
  appStyles: true,
  width: 1280,
  height: 844,
  probes: `
    var mountFlight = window.__mount;
    window.__mount = function (toolData) {
      var mounted = mountFlight(toolData);
      var data = window.__toolData;
      var apply = function (fnOrVal) {
        var next = typeof fnOrVal === 'function' ? fnOrVal(data) : fnOrVal;
        if (next && next !== data) Reflect.ownKeys(next).forEach(function (k) { data[k] = next[k]; });
        window.__rerender();
      };
      window.__ctx.setToolData = apply;
      window.__ctx.setLabToolData = apply;
      return mounted;
    };
  `,
});

test.beforeAll(async () => { await harness.start(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });
test.afterAll(async () => { await harness.stop(); });

async function embedTool(page: Page, headerHeight = 134) {
  await page.locator('#wrap').evaluate((node, top) => {
    const scroll = document.createElement('div');
    scroll.setAttribute('data-stem-scroll-region', 'true');
    scroll.style.cssText = 'position:fixed;inset:0;overflow:auto;padding:12px;box-sizing:border-box';
    scroll.style.top = top + 'px';
    document.body.appendChild(scroll);
    scroll.appendChild(node);
    const notice = document.createElement('div');
    notice.setAttribute('role', 'complementary');
    notice.style.cssText = 'position:fixed;bottom:16px;left:10px;right:10px;height:62px;z-index:40';
    const link = document.createElement('a');
    link.href = '/app/';
    notice.appendChild(link);
    document.body.appendChild(notice);
  }, headerHeight);
}

async function axeScan(page: Page) {
  await page.addScriptTag({ path: '../node_modules/axe-core/axe.min.js' });
  const violations = await page.evaluate(async () => {
    const res = await (window as any).axe.run('#wrap', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
    });
    return res.violations.map((v: any) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 3).map((n: any) => n.target.join(' ')),
    }));
  });
  expect(violations).toEqual([]);
}

test.describe('Flight Sim embedded cockpit layout & keyboard metadata', () => {
  test('embedded phone flight deck stays above the direct-link notice, exposes aria-keyshortcuts, and passes axe audit', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await harness.mount(page, { flightSim: { view: 'menu', railCollapsed: false, graphicsQuality: 'low' } }, undefined, { expectCanvas: false });
    await page.locator('#wrap').evaluate((node) => {
      node.style.width = '100%';
      node.setAttribute('data-stem-tool-shell', 'flightSim');
    });
    await embedTool(page, 134);
    await page.getByRole('button', { name: 'Free Flight from Portland, ME', exact: true }).first().click();

    const deck = page.locator('#skyschool-flight-container');
    await expect(deck).toBeVisible({ timeout: 30_000 });
    await expect(deck).toHaveAttribute('data-flightsim-inset', 'true');

    const notice = page.locator('[role=complementary]:has(> a[href="/app/"])');
    const deckBoxBefore = (await deck.boundingBox())!;
    const noticeBox = (await notice.boundingBox())!;
    expect(deckBoxBefore.y + deckBoxBefore.height).toBeLessThanOrEqual(noticeBox.y + 1);

    // Expand the rail on phone if collapsed by default, then verify aria-keyshortcuts.
    const expandBtn = deck.locator('.skyschool-command-rail button[aria-expanded]');
    if ((await expandBtn.getAttribute('aria-expanded')) === 'false') {
      await expandBtn.click();
    }
    await expect(deck.locator('canvas[role=application]')).toHaveAttribute('aria-keyshortcuts', /Space/);
    await expect(deck.locator('[data-flight-read-status]')).toHaveAttribute('aria-keyshortcuts', 'i');
    await expect(deck.locator('[data-flight-brakes]')).toHaveAttribute('aria-keyshortcuts', 'x');

    await axeScan(page);

    // Dismissing the direct-link notice removes the inset cap and expands the flight deck.
    await notice.evaluate((node) => node.remove());
    await expect(deck).not.toHaveAttribute('data-flightsim-inset', 'true');
    await expect.poll(async () => (await deck.boundingBox())!.height).toBeGreaterThan(deckBoxBefore.height);
  });
});
