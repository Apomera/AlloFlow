import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

// Observe the real render camera, including view offsets and transforms inherited
// from the planet. No test-only code is installed in the tool.
const probes = `const add = THREE.Scene.prototype.add;
THREE.Scene.prototype.add = function (...items) {
  if (items.some(item => item.name === 'solar-world-Saturn')) {
    window.__ringsScene = this;
    this.onBeforeRender = function (renderer, scene, camera) {
      window.__ringsCamera = camera; window.__ringsRenderer = renderer;
    };
  }
  return add.apply(this, items);
};`;
const harness = (width: number) => new GlHarness({
  toolFile: 'stem_lab/stem_tool_solarsystem.js', toolId: 'solarSystem',
  width, height: 900, appStyles: true, layout: 'document', probes,
});
const desktop = harness(1180), phone = harness(320);
test.describe.configure({ timeout: 180000 });
test.use({ video: 'off', trace: 'off' });
test.beforeAll(async () => { await desktop.start(); await phone.start(); });
test.afterAll(async () => { await desktop.stop(); await phone.stop(); });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { (window as any).AlloPostFXEnabled = false; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
});
test.afterEach(async ({ page }) => { await desktop.destroy(page); });

const initial = { tutorialDismissed: true, paused: true, orreryMode: false, solarMissionDashboardOpen: false };
const action = (page: Page, id: string) => page.locator('[data-ring-action="' + id + '"]');
const camera = (page: Page, id: string) => page.locator('[data-ring-camera="' + id + '"]');
const sky = (page: Page) => page.locator('canvas.solar3d-canvas');
const ringEntry = (page: Page) => page.locator('[data-solar-viewpoint="rings"]');
const frames = (page: Page, count = 3) => page.evaluate(async n => {
  for (let i = 0; i < n; i++) await new Promise<void>(done => requestAnimationFrame(() => done()));
  return (window as any).__ringsRenderer.info.render.frame;
}, count);

async function measure(page: Page) {
  await frames(page);
  return page.evaluate(() => {
    const w = window as any, scene = w.__ringsScene, camera = w.__ringsCamera;
    const saturn = scene.getObjectByName('solar-world-Saturn');
    const frame = scene.getObjectByName('solar-ring-motion');
    const size = saturn.geometry.parameters.radius;
    const v = () => new w.THREE.Vector3();
    const points = [0, 1].map(i => {
      const obj = scene.getObjectByName('solar-ring-particle-' + i);
      const world = obj.getWorldPosition(v()), screen = world.clone().project(camera);
      const local = frame.worldToLocal(world.clone());
      return {
        radius: world.distanceTo(saturn.position) / size * 60268,
        longitude: Math.atan2(-local.z, local.x), height: local.y,
        marker: obj.material.uniforms.pixels.value, screen: screen.toArray()
      };
    });
    return { points, planet: saturn.position.toArray(), spin: saturn.rotation.y,
      moon: scene.getObjectByName('solar-moon-titan').position.toArray(),
      row: scene.getObjectByName('solar-ring-ice-row').visible,
      ice: !!scene.getObjectByName('solar-ring-ice'),
      errors: w.__events.errors.filter((s: string) => !/ResizeObserver loop/.test(s)),
      glError: w.__ringsRenderer.getContext().getError() };
  });
}

test('the rendered particles, one-hour comparisons, keyboard timeline and journal agree', async ({ page }, info) => {
  await desktop.mount(page, { solarSystem: { ...initial, journalEntries: [{ observation: 'Earlier observation' }] } });
  await page.locator('[data-solar-target]').selectOption('Saturn');
  await ringEntry(page).click();
  const canvas = sky(page);
  await expect(canvas).toHaveAttribute('data-observation-view', 'rings');
  await expect(action(page, 'save')).toBeDisabled();
  const start = await measure(page);
  expect(start.ice).toBe(false);
  expect(start.points[0].longitude).toBeCloseTo(start.points[1].longitude, 9);
  await action(page, 'hour').click();
  await expect(page.locator('[data-ring-clock]')).toHaveText('01:00:00');
  await expect(page.locator('[data-ring-hour-pair] strong')).toHaveText(['25.4°', '15.3°', '10.1°', '4.2°']);
  const one = await measure(page);
  for (let i = 0; i < 2; i++) {
    const r = [83500, 129500][i], p = one.points[i];
    const radians = 3600 * Math.sqrt(37931206.23 / (r * r * r));
    const delta = p.longitude - start.points[i].longitude;
    expect(p.radius).toBeCloseTo(r, 5);
    expect(p.height).toBeCloseTo(0, 8);
    expect(Math.atan2(Math.sin(delta), Math.cos(delta))).toBeCloseTo(radians, 7);
    expect(p.screen.every((n: number) => Math.abs(n) < 1)).toBe(true);
    await expect(page.locator('[data-ring-angle="' + i + '"]')).toHaveText((radians * 180 / Math.PI).toFixed(2) + '°');
  }
  await page.screenshot({ path: info.outputPath('ring-one-hour.png') });
  await action(page, 'save').click();
  await expect(action(page, 'save')).toBeDisabled();
  const journal = await page.evaluate(() => (window as any).__toolData.solarSystem.journalEntries);
  expect(journal).toHaveLength(2);
  expect(journal[0].observation).toBe('Earlier observation');
  expect(journal[1].observation).toMatch(/83,500 km.*129,500 km.*52.65°.*27.26°.*25.4°/);
  await page.locator('[data-ring-hour-pair="gap"]').click();
  await expect(page.locator('[data-ring-pair]')).toHaveValue('gap');
  await expect(page.locator('[data-ring-clock]')).toHaveText('01:00:00');
  await expect(page.locator('[data-ring-lead]')).toHaveText('4.2°');
  await action(page, 'row').click();
  expect((await measure(page)).row).toBe(false);
  const slider = page.locator('[data-ring-seek]');
  await slider.press('Home');
  await expect(slider).toHaveValue('0');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('1');
  await slider.press('End');
  await expect(page.locator('[data-ring-angle="0"]')).toHaveText('360.00°');
  const end = await measure(page);
  expect(end.planet).toEqual(start.planet);
  expect(end.moon).toEqual(start.moon);
  expect(end.spin).toBe(start.spin);
  expect(end.points[0].longitude).toBeCloseTo(start.points[0].longitude, 7);
  expect(end.glError).toBe(0);
  expect(end.errors).toEqual([]);
  await action(page, 'exit').click();
  await expect(canvas).toHaveAttribute('data-observation-view', 'sunlit');
  await expect(canvas).toBeFocused();
  await expect(page.locator('[data-ring-panel]')).toHaveCount(0);
  expect(await page.evaluate(() => {
    const w = window as any;
    return [w.__ringsCamera.zoom, w.__ringsCamera.view.enabled,
      w.__ringsScene.getObjectByName('solar-ring-motion').visible];
  })).toEqual([1, false, false]);
});

test('320px map round trip preserves the selected region and runs the ice cameras on one renderer', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 880 });
  await phone.mount(page, { solarSystem: {
    ...initial, selectedPlanet: 'Earth', viewTab: 'overview', showRings: true, ringBand: 'division', ringOpening: 43
  } });
  const canvas = sky(page);
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute('data-inspection', 'true');
  const watch = page.locator('[data-rg-watch]');
  await expect(page.locator('[data-rg-motion]')).toContainText('4.2°');
  await watch.click();
  await expect(canvas).toBeFocused();
  await expect(canvas).toHaveAttribute('data-selected', 'Saturn');
  await expect(page.locator('[data-ring-pair]')).toHaveValue('gap');
  await camera(page, 'above').click();
  const { points: [a, b] } = await measure(page);
  const rect = await canvas.boundingBox();
  const distance = Math.hypot((b.screen[0] - a.screen[0]) * rect!.width / 2, (b.screen[1] - a.screen[1]) * rect!.height / 2);
  expect(a.marker + b.marker).toBeLessThan(distance);
  await action(page, 'hour').click();
  await expect(page.locator('[data-ring-hour-pair]')).toHaveCount(4);
  const wide = await page.locator('.srm-panel,.srm-clock,.srm-hud,.srm-chart,.srm-data,.srm-tools').evaluateAll(nodes =>
    nodes.filter(node => node.scrollWidth > node.clientWidth + 1 || node.getBoundingClientRect().right > 321).map(n => n.className));
  expect(wide).toEqual([]);
  await page.evaluate(() => { (window as any).__firstRenderer = (window as any).__ringsRenderer; });
  for (const [id, index] of [['inner', 0], ['outer', 1]] as const) {
    await camera(page, id).click();
    const scene = await measure(page);
    expect(scene.glError).toBe(0);
    expect(scene.errors).toEqual([]);
    expect(scene.ice).toBe(true);
    const [x, y, z] = scene.points[index].screen;
    expect(Math.abs(x)).toBeLessThan(0.01);
    expect(Math.abs(y)).toBeLessThan(0.35);
    expect(Math.abs(z)).toBeLessThan(1);
    const field = await page.evaluate(() => {
      const w = window as any, obj = (name: string) => w.__ringsScene.getObjectByName(name);
      const mesh = obj('solar-ring-ice'), dust = obj('solar-ring-grains');
      const range = dust.geometry.drawRange, attr = mesh.geometry.attributes.orbit;
      let forbidden = 0;
      for (let i = 0; i < range.start + range.count; i++) {
        const r = attr.getX(i);
        if ((r > 1.951 && r < 2.025) || (r > 2.214 && r < 2.219)) forbidden++;
      }
      return { forbidden, meshCount: mesh.geometry.instanceCount, dustStart: range.start,
        grains: range.count, sameRenderer: w.__ringsRenderer === w.__firstRenderer, km: mesh.userData.radius };
    });
    expect(field.forbidden).toBe(0);
    expect(field.km).toBe(index ? 125500 : 114500);
    expect(field.meshCount).toBeGreaterThan(0);
    expect(field.meshCount).toBeLessThanOrEqual(1320);
    expect(field.dustStart).toBe(field.meshCount);
    expect(field.grains).toBeGreaterThan(1000);
    expect(field.sameRenderer).toBe(true);
    const position = await canvas.getAttribute('data-camera');
    await canvas.press('ArrowRight');
    await expect(canvas).not.toHaveAttribute('data-camera', position!);
    await page.screenshot({ path: info.outputPath('ring-ride-' + id + '.png') });
  }
  await action(page, 'exit').click();
  await expect(watch).toBeFocused();
  await expect(watch).toBeInViewport();
  await expect(page.locator('#solar-saturn-rings')).toHaveAttribute('data-rg-selected', 'division');
  await expect(page.locator('#solar-saturn-rings')).toHaveAttribute('data-rg-opening', '43');
  await expect(canvas).toHaveAttribute('data-observation-view', 'sunlit');
});

test('playback sleeps offscreen, stops on the first lap and releases the scene on route changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await desktop.mount(page, { solarSystem: { ...initial, paused: false, selectedPlanet: 'Saturn' } });
  const canvas = sky(page);
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute('data-inspection', 'true');
  await ringEntry(page).click();
  await expect(canvas).toHaveAttribute('data-paused', 'true');
  const clock = page.locator('[data-ring-clock]');
  const slider = page.locator('[data-ring-seek]');
  const start = await measure(page);
  const settled = await frames(page, 5);
  expect(await frames(page, 5)).toBe(settled);
  await action(page, 'play').click();
  await expect(clock).not.toHaveText('00:00:00');
  await expect(action(page, 'save')).toBeDisabled();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => canvas.evaluate(c => c.getBoundingClientRect().bottom)).toBeLessThan(-200);
  const asleep = await frames(page, 4);
  const then = await clock.innerText();
  expect(await frames(page, 6)).toBe(asleep);
  await expect(clock).toHaveText(then);
  await canvas.scrollIntoViewIfNeeded();
  await expect(clock).not.toHaveText(then);
  await action(page, 'play').click();
  const paused = await measure(page);
  expect(paused.planet).toEqual(start.planet);
  expect(paused.moon).toEqual(start.moon);
  expect(paused.points[0].longitude).not.toBe(start.points[0].longitude);
  await slider.press('End');
  await slider.press('ArrowLeft');
  await action(page, 'play').click();
  await expect(action(page, 'play')).toContainText('Replay');
  await expect(slider).toHaveValue('1000');
  await camera(page, 'outer').click();
  await expect.poll(() => measure(page).then(m => m.ice)).toBe(true);
  const resources = await canvas.evaluate(c => {
    const w = window as any, root = w.__ringsScene.getObjectByName('solar-ring-motion');
    const resources = new Set<any>();
    w.__formerRings = c;
    w.__ringsDisposed = 0;
    root.traverse((o: any) => {
      if (o.material) resources.add(o.material);
      if (o.geometry) resources.add(o.geometry);
    });
    resources.forEach(x => x.addEventListener('dispose', () => w.__ringsDisposed++));
    return resources.size;
  });
  expect(resources).toBeGreaterThan(10);
  const route = (title: string) => page.locator('[data-solarsystem-route-switcher] button').filter({ hasText: title }).first();
  await route('Orrery Lab').click();
  await expect(canvas).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (window as any).__ringsDisposed)).toBe(resources);
  expect(await page.evaluate(() => (window as any).__formerRings._solarRingAction)).toBeNull();
  await route('3D Explorer').click();
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute('data-observation-view', 'rings');
  await expect(camera(page, 'outer')).toHaveAttribute('aria-pressed', 'true');
  await expect(slider).toHaveValue('1000');
  await expect(action(page, 'play')).toContainText('Replay');
  await canvas.press('Home');
  await expect(canvas).toHaveAttribute('data-inspection', 'false');
  await expect(page.locator('[data-ring-panel]')).toHaveCount(0);
  expect((await measure(page)).errors).toEqual([]);
});
