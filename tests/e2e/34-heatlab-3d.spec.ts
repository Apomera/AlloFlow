import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const harness = new GlHarness({
  toolFile: 'stem_lab/stem_tool_heatlab.js',
  toolId: 'heatLab',
  preScripts: ['stem_lab/stem_lab_module.js'],
  layout: 'document',
  appStyles: true,
  width: 1100,
  height: 930,
});
test.describe.configure({ timeout: 90_000 });
test.use({ actionTimeout: 10_000, video: 'off' });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

test('the mechanism toolbar uses one tab stop and only activates a deliberate choice', async ({ page }) => {
  await harness.mount(page, { _heatLab: { htTopic: 'conduction', mode: 'conduction' } }, undefined, { expectCanvas: false });
  const bar = page.getByRole('toolbar', { name: 'Heat transfer mechanism' });
  const hot = bar.getByRole('button', { name: 'Show Conduction' });
  const flow = bar.getByRole('button', { name: 'Show Convection' });
  const light = bar.getByRole('button', { name: 'Show Radiation' });
  await hot.focus();
  await hot.press('ArrowLeft');
  await expect(light).toBeFocused();
  await light.press('Home');
  await expect(hot).toBeFocused();
  await hot.press('ArrowRight');
  await expect(flow).toBeFocused();
  await expect(hot).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-ht-toggle-cutaway]')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(hot).toBeFocused();
  await hot.press('End');
  await page.keyboard.press('Space');
  await expect(light).toHaveAttribute('aria-pressed', 'true');
  await light.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(flow).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'View 3D tank', exact: true })).toBeVisible();
  await expect(bar.locator('[tabindex="0"]')).toHaveCount(1);
});

test('the cutaway follows the same probes, thermal palette, and race as the measuring surface', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await harness.mount(page, { _heatLab: { htTopic: 'conduction' } }, undefined, { expectCanvas: false });
  const chart = page.locator('[data-ht-stage] canvas');
  const initial = await chart.elementHandle();
  const toggle = page.locator('[data-ht-toggle-cutaway]');
  await toggle.press('Enter');
  const view = page.locator('canvas[data-ht-cutaway]');
  await expect(view).toBeVisible();
  const pos = () => view.evaluate(el => {
    const root = (window as any).__glRecord(el)?.scene;
    return root?.getObjectByName('P1')?.position.x;
  });
  const profile = () => view.evaluate(el => {
    const root = (window as any).__glRecord(el)?.scene;
    return root?.getObjectByName('Temperature profile 0')?.instanceColor?.array.join(',');
  });
  await expect.poll(pos).toBe(-2);
  const cold = await profile();
  await page.locator('[data-ht-cutaway-step]').click();
  await expect.poll(profile).not.toBe(cold);
  await page.locator('#heat-probe-0').press('ArrowRight');
  await view.scrollIntoViewIfNeeded();
  await expect.poll(pos).toBeCloseTo(-1.6, 4);
  const heated = await profile();
  await page.locator('[data-ht-ir-controls="bar"]').getByRole('button', { name: /Thermal camera/ }).click();
  await expect.poll(profile).not.toBe(heated);
  await expect(page.locator('[data-ht-fr-start]')).toBeDisabled();
  await page.locator('[data-ht-fr-opt="b"]').click();
  await page.locator('[data-ht-fr-start]').click();
  await expect.poll(() => view.evaluate(el =>
    !!(window as any).__glRecord(el)?.scene?.getObjectByName('Temperature profile 1'))).toBe(true);
  await toggle.press('Enter');
  await expect(view).toHaveCount(0);
  expect(await chart.evaluate((el, original) => el === original, initial)).toBe(true);
  await expect(page.locator('[data-ht-fr-guess]')).toHaveAttribute('data-ht-fr-guess', 'b');
});

test('the 3D tank remains interactive alongside the scaled section and the driver', async ({ page }) => {
  await harness.mount(page, { _heatLab: { mode: 'convection' } }, undefined, { expectCanvas: false });
  await page.getByRole('button', { name: 'View 3D tank' }).click();
  const section = page.locator('[data-ht-sec="convection3d"]');
  const frame = section.locator('[aria-describedby="ht-convection3d-description"] canvas');
  await expect(frame).toBeVisible();
  await expect(section.locator('[data-ht-vis="convection"]')).toBeVisible();
  for (const label of ['Rotate left', 'Tilt up', 'Zoom in', 'Reset view']) {
    await section.getByRole('button', { name: label, exact: true }).press('Enter');
  }
  await section.getByRole('button', { name: '10 cm tank' }).click();
  await section.getByRole('button', { name: 'Heater on top' }).click();
  await expect(section.locator('[data-ht-cv-status]')).toContainText(/stable|still/i);
  const walls = section.getByRole('button', { name: 'Show details for Tank walls', exact: true });
  await walls.press('Enter');
  await expect(section.getByRole('button', { name: 'Hide details for Tank walls' })).toBeVisible();
  await expect(section.locator('[data-heat-3d-snapshot]')).toContainText('Tank walls');
  await expect(frame).toBeVisible();
});
