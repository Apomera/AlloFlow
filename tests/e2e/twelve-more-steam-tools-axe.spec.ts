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
  ['Skate Lab', 'skatelab', 'stem_lab/stem_tool_skatelab.js'],
  ['Fire Ecology', 'fireEcology', 'stem_lab/stem_tool_fireecology.js'],
  ['Sourcebook', 'sourcebook', 'stem_lab/stem_tool_sourcebook.js'],
  ['Nuclear Lab', 'nuclearLab', 'stem_lab/stem_tool_nuclearlab.js'],
  ['Economics Lab', 'economicsLab', 'stem_lab/stem_tool_economicslab.js'],
  ['LLM Literacy', 'llmLiteracy', 'stem_lab/stem_tool_llm_literacy.js'],
  ['Cyber Defense', 'cyberDefense', 'stem_lab/stem_tool_cyberdefense.js'],
  ['Heat Lab', 'heatLab', 'stem_lab/stem_tool_heatlab.js'],
  ['Music Synth', 'musicSynth', 'stem_lab/stem_tool_music.js'],
  ['GIS Studio', 'gisStudio', 'stem_lab/stem_tool_gisstudio.js'],
  ['Butterfly', 'butterfly', 'stem_lab/stem_tool_butterfly.js'],
  ['Geo Sandbox', 'geoSandbox', 'stem_lab/stem_tool_geosandbox.js'],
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
