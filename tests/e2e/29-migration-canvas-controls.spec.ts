import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

/**
 * Migration — do the 2D canvas controls actually reach the canvas?
 *
 * Every canvas in this tool is created by a ref callback guarded by a
 * `canvas._xxInit` flag. React hands the SAME <canvas> element back on every
 * render, the guard bails, and so `frame()` — plus any listener registered
 * beside it — keeps the FIRST render's closure for the life of the canvas.
 * Anything those callbacks read from render scope is therefore pinned to mount
 * time. The tool already carries a `_liveVals` ref for exactly this reason;
 * the bugs are the places that forgot to use it.
 *
 * This is the READ side of the class recorded against Moon Mission, where the
 * same frozen closure corrupted WRITES (each append rebuilt from a stale
 * snapshot). Reads fail more quietly: state updates, the React panels around
 * the canvas update, and only the picture is wrong — so it looks like a
 * rendering nicety rather than a dead control.
 *
 * Three shipped bugs this pins, all found by driving the real controls:
 *   1. Wind — arming "Mountain" and clicking the field placed NOTHING. The
 *      click listener closed over `placingObj` from the first render (null),
 *      so the tab's whole point was unreachable.
 *   2. Wind — the Lines/Dots toggle flipped state and left the canvas alone.
 *      (The rebuilt lab always draws lines, so the speed slider and the side
 *      buttons stand in for it: both must reach the mounted canvas.)
 *   3. Routes — picking a species set `selectedSpecies` and left consecutive
 *      canvas frames byte-identical: the bird never flew its route.
 *      (A bird now flies when "Fly this route" is pressed, not on selection.)
 *
 * jsdom cannot catch any of this (no canvas, no rAF) and a screenshot test
 * cannot either, because mounting WITH the state already set renders correctly.
 * The failure only appears when the control is operated after mount.
 *
 * PREMISE GUARDED. Run against the commit that shipped these bugs
 * (`MIG_TOOL_FILE=<old copy> npx playwright test ...`) this suite reports 3
 * failed / 1 passed: the three above fail, and the fourth — the coefficient
 * plot — passes because that one was fixed a day earlier and is already in
 * that copy. Its own failing state was demonstrated separately against a
 * pre-fix build. Every test here has been seen to fail where its bug lives.
 * That was the first version of this lab. The rebuild renamed the controls, so
 * this file can no longer be run against those old copies.
 */

test.describe.configure({ timeout: 150_000 });

// MIG_TOOL_FILE lets this suite be pointed at an older copy of the tool to
// confirm it still FAILS there. A regression test that has never been seen to
// fail is not a regression test.
const TOOL_FILE = process.env.MIG_TOOL_FILE || 'stem_lab/stem_tool_migration.js';

const harness = new GlHarness({
  toolFile: TOOL_FILE,
  toolId: 'migration',
  width: 1100,
  height: 900,
  probes: `
// Perceptual-ish signature of the whole surface: two calls that differ prove the
// canvas repainted, two that match prove it did not.
window.__mgHash = function () {
  var cv = document.querySelector('#wrap canvas');
  if (!cv) return null;
  var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  var s = 0;
  for (var i = 0; i < d.length; i += 16) s = (s * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) % 2147483647;
  return s;
};
window.__mgClick = function (needle) {
  var els = document.querySelectorAll('#wrap button');
  for (var i = 0; i < els.length; i++) {
    if ((els[i].textContent || '').indexOf(needle) >= 0) { els[i].click(); return true; }
  }
  return false;
};
window.__mgSetRange = function (selector, v) {
  var el = document.querySelector('#wrap ' + selector);
  if (!el) return false;
  var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(el, String(v));
  el.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
};
window.__mgCanvasBox = function () {
  var cv = document.querySelector('#wrap canvas');
  // The question card comes first, so the picture may start below the window.
  cv.scrollIntoView({ block: 'center', behavior: 'instant' });
  var r = cv.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height };
};
`,
});

// These tabs are 2D, so the harness must not wait for a WebGL context.
const MOUNT = { expectCanvas: false } as const;

test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

test('wind: arming a feature and clicking the field places it', async ({ page }) => {
  await harness.mount(page, { migration: { tab: 'wind' } }, undefined, MOUNT);
  await page.waitForTimeout(1200);

  const armed = await page.evaluate(() => (window as any).__mgClick('Mountain'));
  expect(armed, 'no Mountain button found').toBe(true);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => (window as any).__toolData.migration.placingObj)).toBe('mountain');

  const box = await page.evaluate(() => (window as any).__mgCanvasBox());
  await page.mouse.click(box.x + box.w * 0.4, box.y + box.h * 0.4);
  await page.waitForTimeout(600);

  const objects = await page.evaluate(() => (window as any).__toolData.migration.windObjects || []);
  expect(objects.length, 'clicking the wind field placed nothing').toBeGreaterThan(0);
  expect(objects[0].type).toBe('mountain');
});

test('wind: the speed slider and the side buttons change the air that is drawn', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await harness.mount(page, {
    migration: { tab: 'wind', windSpeed: 0, windDir: 0, windObjects: [{ type: 'mountain', x: 420, y: 170 }] },
  }, undefined, MOUNT);

  // Read the strokes the tool submits. Orange lines are rising air and blue
  // lines are sinking air, so a finished frame says which side has which.
  await page.evaluate(() => {
    const canvas = document.querySelector('#wrap canvas') as HTMLCanvasElement;
    const context = canvas.getContext('2d')!;
    const { clearRect, stroke, moveTo } = context;
    const inks: Record<string, 'up' | 'down'> = { '#d2480b': 'up', '#2457c5': 'down' };
    let active: { up: number[]; down: number[] } = { up: [], down: [] };
    let start = 0;
    (window as any).__mgAir = null;
    context.moveTo = function(x: number, y: number) { start = x; return moveTo.call(this, x, y); };
    context.clearRect = function(...args: Parameters<CanvasRenderingContext2D['clearRect']>) {
      // The next clear starts a new frame, so publish only a completed frame.
      const middle = (list: number[]) => list.length ? list.reduce((sum, x) => sum + x, 0) / list.length : null;
      (window as any).__mgAir = { up: active.up.length, down: active.down.length, upAt: middle(active.up), downAt: middle(active.down) };
      active = { up: [], down: [] };
      return clearRect.apply(this, args);
    };
    context.stroke = function(...args: any[]) {
      const kind = inks[String(this.strokeStyle)];
      if (kind) active[kind].push(start);
      return stroke.apply(this, args as []);
    };
  });
  const air = () => page.evaluate(() => (window as any).__mgAir as { up: number; down: number; upAt: number; downAt: number } | null);

  await expect.poll(async () => (await air()) !== null).toBe(true);
  expect(await air(), 'still air should not rise or sink').toMatchObject({ up: 0, down: 0 });

  expect(await page.evaluate(() => (window as any).__mgSetRange('[data-wind-speed]', 20))).toBe(true);
  await expect.poll(async () => { const now = await air(); return !!now && now.up > 0 && now.down > 0 && now.upAt < now.downAt; },
    { message: 'wind from the left should rise on the left of the mountain and sink on its right' }).toBe(true);

  await page.locator('#wrap [data-wind-from="right"]').click();
  await expect.poll(async () => { const now = await air(); return !!now && now.up > 0 && now.down > 0 && now.upAt > now.downAt; },
    { message: 'wind from the right should swap the two sides' }).toBe(true);

  // Back again: a one-time repaint cannot satisfy both directions.
  await page.locator('#wrap [data-wind-from="left"]').click();
  await expect.poll(async () => { const now = await air(); return !!now && now.up > 0 && now.upAt < now.downAt; }).toBe(true);
});

test('routes: picking a species changes the map, and flying the route moves the bird', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await harness.mount(page, { migration: { tab: 'routes' } }, undefined, MOUNT);
  await page.waitForTimeout(1400);
  const sample = () => page.evaluate(() => (window as any).__mgHash());
  const before = await sample();

  expect(await page.evaluate(() => (window as any).__mgClick('Snow Goose'))).toBe(true);
  await expect.poll(() => page.evaluate(() => (window as any).__toolData.migration.selectedSpecies)).toBe('snow_goose');
  // The map zooms to the route, then rests. Two equal samples prove that it is
  // at rest, so any later change comes from the flight.
  await expect.poll(async () => { const one = await sample(); await page.waitForTimeout(400); return one === await sample(); },
    { message: 'the map should come to rest after it zooms', timeout: 20_000 }).toBe(true);
  expect(await sample(), 'map never repainted after a species was selected').not.toBe(before);

  await page.locator('#wrap [data-route-fly]').click();
  await page.waitForTimeout(500);
  const a = await sample();
  await page.waitForTimeout(700);
  expect(await sample(), 'the bird never flew its route').not.toBe(a);
});

test('wings: the picture and the graph follow the tilt slider', async ({ page }) => {
  // With motion reduced the picture is painted once and then left alone, so a
  // change in it can only come from the slider.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await harness.mount(page, {
    migration: { tab: 'aero', aoa: 4, selectedWing: 'soaring' },
  }, undefined, MOUNT);
  await page.waitForTimeout(1400);
  const sample = () => page.evaluate(() => (window as any).__mgHash());
  const before = await sample();
  await page.waitForTimeout(500);
  expect(await sample(), 'the still picture should not change on its own').toBe(before);
  const dots = await page.locator('#wrap [data-wing-chart] .mg-lift-dot').count();

  expect(await page.evaluate(() => (window as any).__mgSetRange('[data-wing-tilt]', 12))).toBe(true);
  await expect.poll(sample, { message: 'picture is pinned to the tilt it mounted with' }).not.toBe(before);
  // The graph gains a dot for the tilt that was just tested.
  await expect.poll(() => page.locator('#wrap [data-wing-chart] .mg-lift-dot').count()).toBe(dots + 1);
});
