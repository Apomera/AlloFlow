import { expect, test, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

test.use({ video: 'off', hasTouch: true });
test.describe.configure({ timeout: 180_000 });

const harness = new GlHarness({
  toolId: 'evoLab',
  toolFile: 'stem_lab/stem_tool_evolab.js',
  preScripts: ['stem_lab/stem_lab_module.js'],
  layout: 'document',
  appStyles: true,
  width: 1280,
  height: 844,
});

test.beforeAll(async () => { await harness.start(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });
test.afterAll(async () => { await harness.stop(); });

async function mount(page: Page, state: Record<string, unknown>, width = 390, height = 844) {
  await page.setViewportSize({ width, height });
  await harness.mount(page, { evoLab: state }, undefined, { expectCanvas: false });
  await page.locator('#wrap').evaluate((node) => {
    node.style.width = '100%';
    node.setAttribute('data-stem-tool-shell', 'evoLab');
  });
}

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

test.describe('EvoLab deep UX, keyboard & embedded layout', () => {
  test('Galápagos Beak Lab supports keyboard shortcuts, cumulative delta badge, and embedded notice clearance', async ({ page }) => {
    await mount(page, { view: 'beakLab' }, 360, 740);
    await embedTool(page, 134);
    const root = page.locator('[data-evolab-tool]');
    await expect(root).toHaveAttribute('data-evo-inset', 'true');
    expect(await root.evaluate((el) => parseInt(getComputedStyle(el).paddingBottom, 10))).toBeGreaterThanOrEqual(80);

    // Trigger drought, step 1 year, step 5 years, and toggle Grant Data via keyboard shortcuts.
    const run1 = page.locator('[aria-keyshortcuts="1"]');
    await run1.focus();
    await page.keyboard.press('d');
    await expect(page.locator('[aria-keyshortcuts="d"]')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('1');
    await expect(page.locator('[data-beak-shift]')).toBeVisible();
    await page.keyboard.press('5');
    await page.keyboard.press('g');
    await expect(page.locator('[aria-keyshortcuts="g"]')).toHaveAttribute('aria-pressed', 'true');

    await axeScan(page);

    // Reset via 'r' clears shift badge cleanly.
    await page.keyboard.press('r');
    await expect(page.locator('[data-beak-shift]')).toHaveCount(0);

    // Dismissing the direct-link notice removes the inset clearance cleanly.
    const notice = page.locator('[role=complementary]:has(> a[href="/app/"])');
    await notice.evaluate((node) => node.remove());
    await expect(root).not.toHaveAttribute('data-evo-inset', 'true');
  });

  test('Selection Sandbox uses 2-column phone stats, supports 1/0/r shortcuts, and passes axe audit', async ({ page }) => {
    await mount(page, { view: 'selectionSandbox' }, 360, 740);
    await expect(page.locator('canvas')).toBeVisible();
    const step1 = page.locator('[aria-keyshortcuts="1"]');
    await step1.focus();
    await page.keyboard.press('1');
    await page.keyboard.press('0');
    await expect(page.locator('[data-evolab-tool]')).toContainText('11');
    await axeScan(page);
    await page.keyboard.press('r');
    await expect(page.locator('[data-evolab-tool]')).toContainText('Generation');
  });
});
