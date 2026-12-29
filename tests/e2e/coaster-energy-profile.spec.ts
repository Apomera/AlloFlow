import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_coasterlab.js', toolId: 'coasterLab', width: 1440, height: 960,
  probes: "document.head.insertAdjacentHTML('beforeend', '<style>#wrap{width:100%}.clab-root{width:100%;height:100vh!important}</style>');" });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });
test('the energy profile edits heights by keyboard and pointer, and explains a stall', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { localStorage.setItem('coaster_lab_onboarding_v1', 'complete'); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 960 });
  await harness.mount(page, {}, "document.querySelector('[aria-label=\"Coaster Lab 3-D designer\"]')._lab");
  const heights = () => page.evaluate(() => JSON.parse((document.querySelector('[aria-label="Coaster Lab 3-D designer"]') as any)._lab.exportDesign()).points.map((p: any) => p.y));
  const node = (i: number) => page.locator('.clab-profile-node[data-node="' + i + '"]');
  const note = page.locator('#clab-profileNote');
  await expect(note).toContainText('The train makes it round');
  await expect(page.locator('.clab-profile-node[tabindex="0"]')).toHaveCount(1);

  // keyboard: arrows move between nodes and change height; one undo steps back
  await node(0).focus();
  for(let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await expect(node(4)).toBeFocused();
  const start = (await heights())[4];
  await page.keyboard.press('ArrowUp');
  await expect.poll(async () => (await heights())[4]).toBeCloseTo(start + 0.5, 5);
  await expect(node(4)).toHaveAttribute('aria-valuetext', (start + 0.5).toFixed(1) + ' meters');
  await page.waitForTimeout(500);
  await page.locator('#clab-btnUndo').click();
  await expect.poll(async () => (await heights())[4]).toBeCloseTo(start, 5);

  // pointer: drag the fourth node above the energy line and the lab says why it stops
  const dot = node(4).locator('.dot');
  await dot.scrollIntoViewIfNeeded();
  await page.locator('#clab-energyProfile').screenshot({ path: testInfo.outputPath('energy-profile-clear.png') });
  const box = (await dot.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  for(let i = 1; i <= 8; i++) await page.mouse.move(x, y - i * 14);
  await page.mouse.up();
  await expect.poll(async () => (await heights())[4]).toBeGreaterThan(start + 8);
  await expect(note).toContainText('stops near node');
  await expect(note).toHaveClass(/warn/);
  await expect(page.locator('#clab-safetySummary')).not.toHaveText('Geometry, forces, and energy look clear');
  await page.locator('#clab-energyProfile').screenshot({ path: testInfo.outputPath('energy-profile-stall.png') });

  // nothing spills sideways on a phone
  await page.setViewportSize({ width: 390, height: 844 });
  const spill = await page.locator('#clab-energyProfile').evaluate(el => el.scrollWidth - el.clientWidth);
  expect(spill).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});
