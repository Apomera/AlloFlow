/**
 * World Builder — travelling between rooms was impossible without a mouse.
 *
 * The room nodes on the world map declared role="button" and an aria-label ("Travel to
 * the Great Hall") and then supplied neither tabIndex nor a key handler. A screen reader
 * announced a travel control that could not be focused or pressed. Travel is the only
 * navigation in the world, so this was not an awkward path — there was no path.
 *
 * Drive the real world chooser for travel. Seed saved rooms for the illustration,
 * draft, model and partial-save checks, all of which run without an image service.
 */
import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const harness = new GlHarness({
  toolId: 'worldBuilder',
  toolFile: 'stem_lab/stem_tool_worldbuilder.js',
  preScripts: ['stem_lab/stem_lab_module.js'],
  width: 1100,
  height: 950,
});

test.describe.configure({ timeout: 300_000 });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

test('the landscape follows the world settings and keeps the chart and writing accessible', async ({ page }) => {
  await harness.mount(page);
  const panel = page.locator('.wb-inquiry-card');
  const model = panel.locator('canvas[data-wb-landscape]');
  await expect(model).toBeVisible();
  const original = await model.elementHandle();
  const camera = panel.locator('.allo-orbit-study [role="group"][tabindex]');
  await camera.press('ArrowLeft');
  await camera.press('+');
  await camera.press('Home');
  await camera.press('Tab');
  const controls = panel.getByRole('toolbar', { name: 'View controls' });
  await expect(controls.getByRole('button', { name: 'Turn left' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(controls.getByRole('button', { name: 'Zoom in' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await expect(controls.getByRole('button', { name: 'Turn left' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(panel.getByRole('button', { name: 'Reset view' })).toBeFocused();
  await page.keyboard.press('Enter');
  await panel.locator('details[data-worldbuilder-presets] > summary').click();
  await panel.getByRole('button', { name: /Frontier Tension/ }).click();
  const sliders = panel.getByRole('slider');
  await expect(sliders).toHaveCount(4);
  await expect(sliders.first()).toHaveValue('110');
  await sliders.first().press('ArrowRight');
  const note = panel.getByRole('textbox', { name: 'World collapse hypothesis' });
  await note.fill('Compare the same town on two islands.');
  for (const biome of ['Arctic', 'Desert', 'Steppe', 'Temperate', 'Tropical', 'Island archipelago']) {
    const button = panel.locator('.wb-biomes button', { hasText: biome });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(camera).toHaveAccessibleName(new RegExp(biome));
    await page.evaluate(() => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    await expect(model).toBeVisible();
  }
  expect(await model.evaluate((el, initial) => el === initial, original)).toBe(true);
  await panel.getByRole('button', { name: 'Stress chart' }).press('Enter');
  await expect(panel.getByRole('img', { name: 'Orbit diagram' })).toBeVisible();
  await expect(model).toHaveCount(0);
  await expect(sliders.first()).toHaveValue('111');
  await panel.getByRole('button', { name: '3D landscape' }).click();
  await expect(model).toBeVisible();
  await expect(note).toHaveValue('Compare the same town on two islands.');
  await panel.locator('.wb-choose-link').press('Enter');
  await expect(page.locator('[data-wb-choose]')).toBeFocused();
});

test('a failed graphics engine leaves the chart, presets and sliders usable', async ({ page }) => {
  await page.goto(`${(harness as any).base}/__harness`);
  await page.evaluate(() => {
    (window as any).StemLab.ensureThree = () => Promise.reject(new Error('offline'));
    (window as any).__mount({});
  });
  const panel = page.locator('.wb-inquiry-card');
  await expect(panel.getByRole('button', { name: 'Retry 3D' })).toBeVisible();
  await expect(panel.getByRole('img', { name: 'Orbit diagram' })).toBeVisible();
  await panel.locator('details[data-worldbuilder-presets] > summary').click();
  await panel.getByRole('button', { name: /Utopian Oasis/ }).click();
  await expect(panel.getByRole('slider').first()).toHaveValue('45');
});

/** Open a world by clicking it, exactly as a student would. */
async function enterWorld(page: import('@playwright/test').Page) {
  await page.goto(`${(harness as any).base}/__harness`);
  await page.waitForFunction(() => !!(window as any).StemLab?._registry?.worldBuilder, null, { timeout: 30000 });
  await page.evaluate(() => (window as any).__mount({}));
  await page.waitForTimeout(500);
  await page.locator('#wrap button', { hasText: 'Enchanted Realm' }).first().click();
  await page.waitForSelector('[data-wb-room]', { timeout: 30000 });
  await page.waitForTimeout(300);
}

const room = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as any).__toolData?.worldBuilder?.currentRoom ?? null);

test('the room model and map follow travel without dropping a draft or replacing the viewer', async ({ page }) => {
  await harness.mount(page, { worldBuilder: {
    selectedWorld: 'fantasy', currentRoom: 'castle', roomsVisited: ['castle'], writingPower: 30,
    structures: [{ roomId: 'castle', name: 'Observatory' }, { roomId: 'lake', name: 'Pier' }],
  } });
  await page.setViewportSize({ width: 390, height: 844 });
  // The GL harness normally fixes #wrap at 1100px for desktop snapshots.
  await page.addStyleTag({ content: '#wrap{display:block;width:100%;height:auto}' });
  const model = page.locator('canvas[data-wb-room-model]');
  const original = await model.elementHandle();
  const displays = async (id: string) => model.evaluate((canvas, name) =>
    !!(window as any).__glRecord(canvas)?.scene?.getObjectByName(name)?.isMesh, id);
  await expect.poll(() => displays('fantasy/castle')).toBe(true);
  await expect(page.locator('.wb-location')).toContainText('Structures here: 1');
  await page.locator('.wb-jump-write').press('Enter');
  const draft = page.locator('[data-wb-writing]');
  await expect(draft).toBeFocused();
  await draft.fill('Watch the green canopy tremble.');
  await page.getByRole('button', { name: 'Go to map' }).press('Enter');
  const forest = page.locator('[data-wb-room="forest"]');
  await expect(forest).toBeFocused();
  expect(await forest.locator('tspan').allTextContents().then(lines => lines.join(' '))).toBe('The Whispering Woods');
  await forest.press('Enter');
  await expect.poll(() => displays('fantasy/forest')).toBe(true);
  await expect(draft).toHaveValue('Watch the green canopy tremble.');
  await expect(page.locator('.wb-location')).not.toContainText('Structures here:');
  expect(await model.evaluate((canvas, ref) => canvas === ref, original)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await harness.unmount(page);
  expect(await harness.leakedAfterUnmount(page)).toHaveLength(0);
});

test('losing a live scene preserves the map and draft, and Retry replaces only the viewer', async ({ page }) => {
  await harness.mount(page, { worldBuilder: {
    selectedWorld: 'scifi', currentRoom: 'garden', roomsVisited: ['bridge', 'lab', 'garden'],
  } });
  const panel = page.locator('.wb-location');
  const model = panel.locator('canvas[data-wb-room-model]');
  const draft = page.locator('[data-wb-writing]');
  const first = await model.elementHandle();
  await draft.fill('The leaves catch light from the station.');
  const lost = await model.evaluate((canvas: HTMLCanvasElement) => {
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const ext = gl?.getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return !!ext;
  });
  expect(lost).toBe(true);
  await expect(panel.locator('.wb-realm-art svg')).toBeVisible();
  await expect(panel.locator('[data-wb-room="quarters"]')).toBeVisible();
  await panel.getByRole('button', { name: 'Retry 3D' }).click();
  await expect(model).toBeVisible();
  await expect.poll(() => model.evaluate((canvas, previous) => canvas !== previous &&
    !!(window as any).__glRecord(canvas)?.scene?.getObjectByName('scifi/garden'), first)).toBe(true);
  await expect(draft).toHaveValue('The leaves catch light from the station.');
  expect(await room(page)).toBe('garden');
  expect(await page.evaluate(() => (window as any).StemLab._orbitViewers.length)).toBe(1);
});

test('saved artwork opens first and can be revisited after inspecting a 3D room', async ({ page }) => {
  const sceneImage = 'data:image/svg+xml,' + encodeURIComponent('<svg width="12" height="12" xmlns="http://www.w3.org/2000/svg"><circle cx="6" cy="6" r="4"/></svg>');
  await harness.mount(page, { worldBuilder: {
    selectedWorld: 'mystery', currentRoom: 'tower', roomsVisited: ['tower'], sceneImage,
  } }, undefined, { expectCanvas: false });
  const art = page.getByRole('img', { name: 'The Clock Tower illustration' });
  await expect(art).toBeVisible();
  await page.getByRole('button', { name: '3D scene', exact: true }).click();
  await expect(page.locator('canvas[data-wb-room-model]')).toBeVisible();
  await page.getByRole('button', { name: 'Illustration', exact: true }).click();
  await expect(art).toHaveAttribute('src', sceneImage);
  await expect(page.locator('canvas[data-wb-room-model]')).toHaveCount(0);
  expect(await room(page)).toBe('tower');
});

test('a partial save shows the entrance without changing progress until travel', async ({ page }) => {
  const saved = { selectedWorld: 'historical', currentRoom: 'unknown', roomsVisited: ['palace'], totalXP: 23 };
  await harness.mount(page, { worldBuilder: saved });
  await expect(page.locator('[data-wb-location]')).toHaveAttribute('data-wb-location', 'bazaar');
  await expect(page.locator('canvas[data-wb-room-model]')).toBeVisible();
  expect(await page.evaluate(() => (window as any).__toolData.worldBuilder)).toMatchObject(saved);
  await page.locator('[data-wb-room="temple"]').press('Enter');
  await expect.poll(() => room(page)).toBe('temple');
});

test('a blocked viewer keeps the room description, map, writing and local illustration', async ({ page }) => {
  await page.goto(`${(harness as any).base}/__harness`);
  await page.evaluate(() => {
    (window as any).StemLab.ensureThree = () => Promise.reject(new Error('offline'));
    (window as any).__mount({ worldBuilder: { selectedWorld: 'scifi', currentRoom: 'bridge' } });
  });
  const panel = page.locator('.wb-location');
  await expect(panel.getByRole('button', { name: 'Retry 3D' })).toBeVisible();
  await expect(panel.locator('.wb-realm-art svg')).toBeVisible();
  await expect(panel.locator('.wb-room-copy')).toContainText('Command Bridge');
  await panel.locator('[data-wb-room="lab"]').press('Enter');
  await expect(panel.locator('.wb-room-copy')).toContainText('Research Laboratory');
  await page.locator('.wb-jump-write').press('Enter');
  await expect(page.locator('[data-wb-writing]')).toBeFocused();
});

test('every travelable room is focusable and named', async ({ page }) => {
  await enterWorld(page);
  const nodes = await page.evaluate(() =>
    [...document.querySelectorAll('[data-wb-room]')].map((e) => ({
      tab: (e as HTMLElement).tabIndex,
      role: e.getAttribute('role'),
      label: e.getAttribute('aria-label') || '',
    })));
  expect(nodes.length).toBeGreaterThan(0);
  for (const n of nodes) {
    expect(n.role).toBe('button');
    // The role was already here. The tabIndex was not, which is what made the
    // announcement a promise the control could not keep.
    expect(n.tab, 'declares role=button but cannot be focused').toBe(0);
    expect(n.label).toMatch(/^Travel to /);
  }
});

test('Enter travels to the room, which no keyboard could do before', async ({ page }) => {
  await enterWorld(page);
  const start = await room(page);
  expect(start).toBeTruthy();

  const first = page.locator('[data-wb-room]').first();
  const target = await first.getAttribute('data-wb-room');
  await first.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);

  const now = await room(page);
  expect(now, 'Enter did not move the player').not.toBe(start);
  expect(now).toBe(target);
});

test('Space travels too', async ({ page }) => {
  await enterWorld(page);
  const start = await room(page);
  const first = page.locator('[data-wb-room]').first();
  const target = await first.getAttribute('data-wb-room');
  await first.focus();
  await page.keyboard.press(' ');
  await page.waitForTimeout(400);
  expect(await room(page)).toBe(target);
  expect(await room(page)).not.toBe(start);
});

test('does not swallow Tab', async ({ page }) => {
  await enterWorld(page);
  await page.locator('[data-wb-room]').first().focus();
  const id = await page.locator('[data-wb-room]').first().getAttribute('data-wb-room');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(250);
  const stuck = await page.evaluate((rid) =>
    (document.activeElement as HTMLElement)?.getAttribute?.('data-wb-room') === rid, id);
  expect(stuck, 'Tab was swallowed — focus is trapped on the map').toBe(false);
});
