import { expect, test, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

test.use({ video: 'off', hasTouch: true });
test.describe.configure({ timeout: 180_000 });

const harness = new GlHarness({
  toolId: 'coralReef',
  toolFile: 'stem_lab/stem_tool_coralreef.js',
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
  await harness.mount(page, { coralReef: state }, undefined, { expectCanvas: false });
  await page.locator('#wrap').evaluate((node) => {
    node.style.width = '100%';
    node.setAttribute('data-stem-tool-shell', 'coralReef');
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

test.describe('Coral Reef Lab deep UX, keyboard & embedded 3D survey', () => {
  test('transect point scoring supports 1-7 and [/] keyboard shortcuts with live cover tally', async ({ page }) => {
    await mount(page, { section: 'survey', surveySiteId: 'reserve', surveyStage: 'points', surveyView: '2d' }, 390, 844);
    const pointHeading = page.locator('#cr-point-title');
    await expect(pointHeading).toContainText('Point 1 of 40');
    await expect(page.locator('[data-cr-live-tally]')).toHaveCount(0);

    // Focus inside the point card and score points 1 and 2 via number keys 1 (HC) and 4 (NIA).
    const firstBtn = page.locator('[aria-keyshortcuts="1"]');
    await expect(firstBtn).toBeVisible();
    await firstBtn.focus();
    await page.keyboard.press('1');
    await expect(pointHeading).toContainText('Point 2 of 40');
    await expect(page.locator('[data-cr-live-tally]')).toContainText('HC 1');

    await page.keyboard.press('4');
    await expect(pointHeading).toContainText('Point 3 of 40');
    await expect(page.locator('[data-cr-live-tally]')).toContainText('HC 1');
    await expect(page.locator('[data-cr-live-tally]')).toContainText('NIA 1');

    // Step backward and forward with [ and ].
    await page.keyboard.press('[');
    await expect(pointHeading).toContainText('Point 2 of 40');
    await page.keyboard.press(']');
    await expect(pointHeading).toContainText('Point 3 of 40');

    await axeScan(page);
  });

  test('embedded 3D survey dive adapts to phone viewport notice and supports v viewpoint shortcut', async ({ page }) => {
    await mount(page, { section: 'survey', surveySiteId: 'reserve', surveyStage: 'points', surveyView: '3d' }, 360, 740);
    await embedTool(page, 134);
    const dive = page.locator('[data-survey-dive]');
    const canvas = dive.locator('canvas[role=application]');
    await expect(dive).toHaveAttribute('data-cr-dive-inset', 'true');
    await expect(dive.locator('[data-survey-dive-controls]')).toBeVisible({ timeout: 60_000 });

    const canvasHeightBefore = (await canvas.boundingBox())!.height;
    expect(canvasHeightBefore).toBeLessThan(360);

    // Toggle Diver view <-> Whole transect with keyboard shortcut v.
    const overviewBtn = dive.getByRole('button', { name: 'Whole transect' });
    await expect(overviewBtn).toHaveAttribute('aria-pressed', 'false');
    await overviewBtn.focus();
    await page.keyboard.press('v');
    await expect(overviewBtn).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('v');
    await expect(overviewBtn).toHaveAttribute('aria-pressed', 'false');

    // Dismissing the direct-link notice expands available room for the 3D canvas.
    const notice = page.locator('[role=complementary]:has(> a[href="/app/"])');
    await notice.evaluate((node) => node.remove());
    await expect.poll(async () => (await canvas.boundingBox())!.height).toBeGreaterThan(canvasHeightBefore);

    await axeScan(page);
  });
});
