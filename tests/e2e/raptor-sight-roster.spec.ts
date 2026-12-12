import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const lab = new GlHarness({
  toolFile: 'stem_lab/stem_tool_raptorhunt.js', toolId: 'raptorHunt',
  width: 1280, height: 800, appStyles: true, layout: 'document',
});
test.beforeAll(async () => { await lab.start(); });
test.afterEach(async ({ page }) => { await lab.destroy(page); });
test.afterAll(async () => { await lab.stop(); });

test('phone roster expands a keyboard selection and keeps it visible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await lab.mount(page, { raptorHunt: { activeSection: 'roster' } }, undefined, { expectCanvas: false });
  await page.addStyleTag({ content: '#wrap{width:100%}' });
  const owl = page.getByRole('button', { name: 'Select Great Horned Owl', exact: true });
  await expect(owl.locator('.rh-roster-span')).toBeVisible();
  expect((await owl.boundingBox())!.height).toBeLessThan(175);
  await owl.press('Enter');
  await expect(owl).toBeFocused();
  await expect(owl).toHaveAttribute('aria-pressed', 'true');
  await expect(owl.locator('.rh-roster-metrics')).toBeVisible();
  await expect(owl).toBeInViewport({ ratio: .98 });
  await expect(page.locator('.rh-roster-specimen[aria-pressed=true]')).toHaveCount(1);
  await expect(page.locator('.rh-roster-span:visible')).toHaveCount(22);
});

test('vision comparison follows the initial flight bird and leaves the flight profile alone', async ({ page }) => {
  await lab.mount(page, { raptorHunt: { activeSection: 'vision', selectedSpecies: 'greatHorned' } }, undefined, { expectCanvas: false });
  const picker = page.getByLabel('Compare with a human');
  await expect(picker).toHaveValue('greatHorned');
  await expect(picker.locator('option')).toHaveCount(23);
  await expect(page.locator('.rh-sight-data')).toContainText('110°');
  await picker.selectOption('peregrine');
  await expect(page.locator('.rh-sight-name')).toHaveText('Peregrine Falcon');
  await expect(page.locator('.rh-sight-data')).toContainText('2.6×');
  await expect(page.locator('.rh-sight-data')).toContainText('200°');
  await expect(page.locator('.rh-sight-data')).toContainText('Human 180°');
  for (const width of [1280, 390, 320]) {
    await page.addStyleTag({ content: '#wrap{width:' + width + 'px}' });
    for (const sel of ['.rh-sight', '.rh-vision-field-map']) {
      expect(await page.locator(sel).evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    }
  }
  await page.locator('[data-raptor-section-switcher]').selectOption('roster');
  await expect(page.getByRole('button', { name: 'Select Great Horned Owl', exact: true })).toHaveAttribute('aria-pressed', 'true');
});
