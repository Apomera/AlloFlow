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

for (const [label, toolId, toolFile] of [
  ['Number Line', 'numberline', 'stem_lab/stem_tool_numberline.js'],
  ['Kitchen Lab', 'kitchenLab', 'stem_lab/stem_tool_kitchenlab.js'],
  ['City Lab', 'cityLab', 'stem_lab/stem_tool_citylab.js'],
  ['Climate Explorer', 'climateExplorer', 'stem_lab/stem_tool_climateExplorer.js'],
  ['Arch Studio', 'archStudio', 'stem_lab/stem_tool_archstudio.js'],
  ['Calculus', 'calculus', 'stem_lab/stem_tool_calculus.js'],
  ['Throw Lab', 'throwlab', 'stem_lab/stem_tool_throwlab.js'],
  ['Stats Lab', 'statsLab', 'stem_lab/stem_tool_statslab.js'],
  ['Wheel & Fire', 'wheelAndFire', 'stem_lab/stem_tool_wheelandfire.js'],
  ['Ratios', 'ratioLab', 'stem_lab/stem_tool_ratios.js'],
  ['Space Colony', 'spaceColony', 'stem_lab/stem_tool_spacecolony.js'],
  ['Epidemic Sim', 'epidemicSim', 'stem_lab/stem_tool_epidemic.js'],
] as const) {
  test.describe(`${label} embedded phone notice clearance & axe`, () => {
    const harness = new GlHarness({
      toolId,
      toolFile,
      preScripts: ['stem_lab/stem_lab_module.js'],
      layout: 'document',
      appStyles: true,
      width: 1280,
      height: 844,
    });
    test.beforeAll(async () => { await harness.start(); });
    test.afterEach(async ({ page }) => { await harness.destroy(page); });
    test.afterAll(async () => { await harness.stop(); });

    test('inherits platform notice clearance and passes axe audit', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await harness.mount(page, { [toolId]: {} }, undefined, { expectCanvas: false });
      await page.locator('#wrap').evaluate((node, id) => {
        node.style.width = '100%';
        node.setAttribute('data-stem-tool-shell', id);
      }, toolId);
      await embedTool(page, 134);

      const shell = page.locator(`[data-stem-tool-shell="${toolId}"]`);
      await expect(shell).toHaveAttribute('data-allo-notice-active', 'true');
      expect(await shell.evaluate((el) => parseInt(getComputedStyle(el).paddingBottom, 10))).toBeGreaterThanOrEqual(80);
      await axeScan(page);

      const notice = page.locator('[role=complementary]:has(> a[href="/app/"])');
      await notice.evaluate((node) => node.remove());
      await expect(shell).not.toHaveAttribute('data-allo-notice-active', 'true');
    });
  });
}
