import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const lab = new GlHarness({
  toolFile: 'stem_lab/stem_tool_raptorhunt.js', toolId: 'raptorHunt',
  width: 1280, height: 800, layout: 'document', appStyles: true,
});
test.use({ video: 'off', hasTouch: true });
test.describe.configure({ mode: 'serial', timeout: 120000 });
test.beforeAll(async () => { await lab.start(); });
test.afterEach(async ({ page }) => { await lab.destroy(page); });
test.afterAll(async () => { await lab.stop(); });

test('search opens the matching activity, bird or investigation without starting it', async ({ page }) => {
  await lab.mount(page, { raptorHunt: { selectedSpecies: 'redTail', rosterFamily: 'owls' } }, undefined, { expectCanvas: false });
  const search = page.getByRole('searchbox', { name: 'Search sections' });
  for (const [query, id] of [['talons', 'talons'], ['DDT', 'conservation'], ['peregrine', 'roster']]) {
    await search.fill(query);
    await search.press('Enter');
    await expect(page.locator('[data-raptorhunt-root]')).toHaveAttribute('data-raptor-active-section', id);
    await expect(page.locator('#rh-active-section-title')).toBeFocused();
  }
  await expect(page.locator('#rh-roster-search')).toHaveValue('peregrine');
  await expect(page.getByText('Peregrine Falcon', { exact: true }).first()).toBeVisible();
  await search.fill('distance');
  await page.locator('.rh-search-result').filter({ hasText: 'Distance investigation' }).click();
  const launch = page.locator('[data-raptor-distance-launch]');
  await expect(launch).toBeFocused();
  await expect(launch).toHaveAttribute('aria-expanded', 'false');
});

test('quick flights keep the chosen bird and the full picker stays in sync', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await lab.mount(page, { raptorHunt: { activeSection: 'hunt', selectedSpecies: 'greatHorned' } }, undefined, { expectCanvas: false });
  await page.addStyleTag({ content: '#wrap{width:100%;height:800px;overflow:auto}' });
  const species = page.locator('[data-raptor-species-select]');
  const start = page.locator('[data-raptor-start-flight]');
  const trail = page.locator('[data-quick-flight=flightTrail]');
  await expect(start).toBeInViewport({ ratio: .99 });
  await trail.tap();
  await expect(start).toBeInViewport({ ratio: .99 });
  await expect(species).toHaveValue('greatHorned');
  await expect(page.locator('#rh-launch-goal')).toContainText('five rings');
  await expect(page.locator('[data-raptor-mode-guide]')).toHaveAttribute('data-raptor-mode-guide', 'flightTrail');
  await page.locator('[data-browse-flights]').press('Enter');
  const checked = page.locator('.rh-mode-card input:checked');
  await expect(checked).toBeFocused();
  await expect(checked).toHaveValue('flightTrail');
  await page.keyboard.press('ArrowLeft');
  await expect(checked).toHaveValue('perchHunt');
  await expect(trail).toHaveAttribute('aria-pressed', 'false');
  await expect(species).toHaveValue('redTail');
  await page.getByRole('button', { name: /Review flight/ }).click();
  await expect(page.locator('.rh-launch')).toBeFocused();
  await expect(start).toBeInViewport({ ratio: .99 });
  await species.selectOption('peregrine');
  await page.locator('[data-quick-flight=open]').tap();
  await expect(species).toHaveValue('peregrine');
  await expect(checked).toHaveValue('open');
  await expect(page.locator('[data-raptor-canvas]')).toHaveCount(0);
});

for (const width of [390, 1280]) {
  test(`launch reveals the bird, lesson and controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await lab.mount(page, { raptorHunt: { graphicsQuality: 'low' } }, undefined, { expectCanvas: false });
    await page.addStyleTag({ content: '#wrap{width:100%;height:800px;overflow:auto}' });
    await page.getByText(/Start a flight mission/).tap();
    await expect(page.locator('[data-raptor-start-flight]')).toBeInViewport({ ratio: .99 });
    const tapPreference = page.getByRole('checkbox', { name: 'One-tap flight buttons' });
    await expect(tapPreference).not.toBeChecked();
    if (width === 390) await tapPreference.check();
    await page.locator('[data-raptor-start-flight]').tap();
    const canvas = page.locator('[data-raptor-canvas]');
    await expect(canvas).toBeFocused();
    await expect(canvas).toHaveAttribute('data-raptor-one-tap-enabled', String(width === 390));
    await expect(canvas).toBeInViewport({ ratio: 0.99 });
    await expect(page.getByRole('button', { name: 'Pause flight', exact: true })).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('.rh-flight-btn-strike')).toBeInViewport({ ratio: 0.99 });
    const copy = await page.locator('.rh-flight-coach-copy').boundingBox();
    const scenic = page.locator('.rh-scenic-toggle');
    expect((await scenic.boundingBox())!.y).toBeGreaterThanOrEqual(copy!.y + copy!.height);
    await page.getByRole('button', { name: 'Skip', exact: true }).tap();
    await expect(page.locator('.rh-flight-coach')).toHaveCount(0);
    await expect(page.locator('.rh-target-tracker[data-label-placement="guidance"]:visible')).toHaveCount(0);
    await expect(scenic).toBeVisible();
    await expect(canvas).toBeInViewport({ ratio: 0.99 });
    await expect(canvas).toHaveAccessibleDescription(/Hunt as long as you want/);
    await page.locator('[data-raptor-edit-flight]').click();
    await expect(page.locator('.rh-launch')).toBeFocused();
    await expect(page.locator('[data-raptor-start-flight]')).toBeInViewport({ ratio: .99 });
    await expect(canvas).toHaveCount(0);
    await expect(tapPreference).toBeChecked({ checked: width === 390 });
    expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
  });
}

test('section intro prev/next buttons meet 44px touch targets without overflow on 390px phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await lab.mount(page, { raptorHunt: { activeSection: 'talons' } }, undefined, { expectCanvas: false });
  await page.addStyleTag({ content: '#wrap{width:100%;height:800px;overflow:auto}' });
  const nav = page.locator('[data-raptor-section-nav="true"]');
  const buttons = nav.locator('.rh-section-intro-action');
  await expect(buttons).toHaveCount(3);
  const metrics = await page.evaluate(() => {
    const intro = document.querySelector('.rh-section-intro') as HTMLElement;
    const btns = Array.from(document.querySelectorAll('.rh-section-intro-action')) as HTMLButtonElement[];
    return {
      docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      introOverflow: intro.scrollWidth - intro.clientWidth,
      boxes: btns.map((btn) => {
        const r = btn.getBoundingClientRect();
        return { label: btn.getAttribute('aria-label'), width: r.width, height: r.height, disabled: btn.disabled };
      }),
    };
  });
  expect(metrics.docOverflow).toBeLessThanOrEqual(1);
  expect(metrics.introOverflow).toBeLessThanOrEqual(1);
  for (const box of metrics.boxes) {
    expect(box.disabled, String(box.label)).toBe(false);
    expect(box.height, `${box.label} height`).toBeGreaterThanOrEqual(44);
    expect(box.width, `${box.label} width`).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole('button', { name: 'Next section', exact: true }).tap();
  await expect(page.locator('[data-raptorhunt-root]')).toHaveAttribute('data-raptor-active-section', 'vision');
  await page.getByRole('button', { name: 'Previous section', exact: true }).tap();
  await expect(page.locator('[data-raptorhunt-root]')).toHaveAttribute('data-raptor-active-section', 'talons');
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});
