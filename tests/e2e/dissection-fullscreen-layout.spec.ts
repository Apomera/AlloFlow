import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

// In fullscreen the specimen gets the room: controls beside it on a wide screen, above it on an upright one, and no panel covers a name.
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_dissection.js', toolId: 'dissection', width: 1180, height: 900, appStyles: true, preScripts: ['stem_lab/stem_lab_module.js'] });
const opened = { inspected: true, incisionStarted: true, incisionExtended: true, retracted: true, pins: [], probed: true, tissueState: { moisture: 70, tension: 30, exposure: 98, trauma: 2, clarity: 96, stability: 92, risk: 4 } };
test.describe.configure({ retries: 0 });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await harness.unmount(page); });

async function open(page: Page, width: number, height: number, extra: Record<string, unknown> = {}) {
  await page.setViewportSize({ width, height });
  await harness.mount(page, { dissection: { specimen: 'frog', _dissLoadedSpec: 'frog', activeLayer: 'organs', anatomicalView: 'ventral', workspaceMode: 'advanced', toolbarViewOpen: true, reducedMotion: true, soundEnabled: false,
    revealedLayers: { skin: true, muscle: true, organs: true }, procedureByLayer: { organs: opened, 'frog|organs': opened }, ...extra } }, undefined, { expectCanvas: false });
  await page.evaluate(() => { const tag = document.querySelector('meta[name="viewport"]') || document.head.appendChild(document.createElement('meta')); tag.setAttribute('name', 'viewport'); tag.setAttribute('content', 'width=device-width, initial-scale=1'); });
  await page.addStyleTag({ content: '#wrap { width:100% !important; max-width:1180px; }' });
  await page.getByRole('button', { name: 'Enter fullscreen specimen mode with view and tool controls', exact: true }).click();
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
  const canvas = page.locator('[data-diss-canvas]');
  await expect.poll(() => canvas.evaluate((el: any) => { el._drawDissectionNow(); return !!el._marginShown; })).toBe(true);
  return canvas;
}

for (const [width, height, large] of [[1366, 768, false], [1366, 768, true], [1024, 768, false], [844, 390, false], [390, 844, false], [390, 844, true]] as [number, number, boolean][]) {
  test(`fullscreen gives the specimen the room at ${width} by ${height}${large ? ' with large text' : ''}`, async ({ page }) => {
    const canvas = await open(page, width, height, { largeText: large });
    const seen = await page.evaluate(() => {
      const box = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; };
      const bar = document.querySelector('.diss-fullscreen-dock')!;
      return { bar: box(bar), canvas: box(document.querySelector('[data-diss-canvas]')!), next: box(bar.querySelector('.diss-fullscreen-dock__handoff')!),
        controls: [...bar.querySelectorAll('button, select')].map(el => ({ ...box(el), size: parseFloat(getComputedStyle(el).fontSize) })), wide: bar.scrollWidth - bar.clientWidth };
    });
    const { bar, canvas: shown } = seen;
    if (width > height) { expect(bar.r).toBeLessThanOrEqual(shown.x); expect(shown.h).toBeGreaterThan(height * 0.9); expect(shown.r).toBeLessThanOrEqual(width); }
    else { expect(bar.b).toBeLessThanOrEqual(shown.y); expect(shown.w).toBeGreaterThan(width * 0.9); expect(shown.b).toBeLessThanOrEqual(height); }
    expect(Math.abs(shown.h / shown.w - 1.2)).toBeLessThan(0.02);
    expect(seen.wide).toBeLessThanOrEqual(1);
    for (const control of seen.controls) { expect(control.h).toBeGreaterThanOrEqual(47.9); expect(control.size).toBeGreaterThanOrEqual(large ? 16 : 14); }
    if (width >= 1024) expect(seen.next.b, 'the next step can be read without scrolling').toBeLessThanOrEqual(bar.b);
    const covered = await canvas.evaluate((el: any) => el._marginPlan.cards.flatMap((c: any) => el._canvasHudBoxes.filter((b: any) => Math.min(b.x + b.width, c.x + c.w) - Math.max(b.x, c.x) > 0.5 && Math.min(b.y + b.height, c.y + c.h) - Math.max(b.y, c.y) > 0.5).map((b: any) => c.id + ' under ' + b.id)));
    expect(covered).toEqual([]);
    expect(await canvas.evaluate((el: any) => el._canvasHudBoxes.some((b: any) => b.id === 'system-key'))).toBe(shown.w >= 420);
  });
}

test('menus show one arrow, on the page and in fullscreen', async ({ page }) => {
  await open(page, 1366, 768);
  const menu = page.locator('.diss-fullscreen-dock select');
  const look = await menu.evaluate(el => { const c = getComputedStyle(el); return { image: c.backgroundImage.includes('svg'), repeat: c.backgroundRepeat, end: parseFloat(c.paddingRight) }; });
  expect(look).toEqual({ image: true, repeat: 'no-repeat', end: 32 });
  await page.evaluate(() => document.exitFullscreen());
  const others = await page.evaluate(() => [...document.querySelectorAll('[data-dissection-root] select')].map(el => getComputedStyle(el)).filter(c => !c.backgroundImage.includes('svg') || c.backgroundRepeat !== 'no-repeat').length);
  expect(others).toBe(0);
});
