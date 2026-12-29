import { expect, test, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

test.use({ video: 'off', hasTouch: true });
test.describe.configure({ timeout: 180_000, retries: 0 });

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

test.describe('Aquaculture embedded phone layout & accessibility', () => {
  const harness = new GlHarness({
    toolId: 'aquacultureLab',
    toolFile: 'stem_lab/stem_tool_aquaculture.js',
    preScripts: ['stem_lab/stem_lab_module.js'],
    layout: 'document',
    appStyles: true,
    width: 1280,
    height: 844,
  });
  test.beforeAll(async () => { await harness.start(); });
  test.afterEach(async ({ page }) => { await harness.destroy(page); });
  test.afterAll(async () => { await harness.stop(); });

  test('embedded phone layout clears the direct-link notice, restores on dismiss, and passes axe audit', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await harness.mount(page, { aquacultureLab: {} }, undefined, { expectCanvas: false });
    await page.locator('#wrap').evaluate((node) => {
      node.style.width = '100%';
      node.setAttribute('data-stem-tool-shell', 'aquacultureLab');
    });
    await embedTool(page, 134);

    const root = page.locator('.aq-lab-shell');
    await expect(root).toHaveAttribute('data-aqc-inset', 'true');
    expect(await root.evaluate((el) => parseInt(getComputedStyle(el).paddingBottom, 10))).toBeGreaterThanOrEqual(80);
    await axeScan(page);

    const notice = page.locator('[role=complementary]:has(> a[href="/app/"])');
    await notice.evaluate((node) => node.remove());
    await expect(root).not.toHaveAttribute('data-aqc-inset', 'true');
  });
});

test.describe('Astronomy embedded phone layout & accessibility', () => {
  const harness = new GlHarness({
    toolId: 'astronomy',
    toolFile: 'stem_lab/stem_tool_astronomy.js',
    preScripts: ['stem_lab/stem_lab_module.js'],
    layout: 'document',
    appStyles: true,
    width: 1280,
    height: 844,
  });
  test.beforeAll(async () => { await harness.start(); });
  test.afterEach(async ({ page }) => { await harness.destroy(page); });
  test.afterAll(async () => { await harness.stop(); });

  test('embedded phone layout clears the direct-link notice, restores on dismiss, and passes axe audit', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await harness.mount(page, { astronomy: {} }, undefined, { expectCanvas: false });
    await page.locator('#wrap').evaluate((node) => {
      node.style.width = '100%';
      node.setAttribute('data-stem-tool-shell', 'astronomy');
    });
    await embedTool(page, 134);

    const root = page.locator('[data-astronomy-tool="true"]');
    await expect(root).toHaveAttribute('data-astronomy-inset', 'true');
    expect(await root.evaluate((el) => parseInt(getComputedStyle(el).paddingBottom, 10))).toBeGreaterThanOrEqual(80);
    await axeScan(page);

    const notice = page.locator('[role=complementary]:has(> a[href="/app/"])');
    await notice.evaluate((node) => node.remove());
    await expect(root).not.toHaveAttribute('data-astronomy-inset', 'true');
  });
});
