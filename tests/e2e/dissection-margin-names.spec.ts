import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

// Names stand beside the body, on a laptop and on a phone, and the name of a chosen part is never covered by another one.
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_dissection.js', toolId: 'dissection', width: 1180, height: 900, appStyles: true, preScripts: ['stem_lab/stem_lab_module.js'] });
const opened = { inspected: true, incisionStarted: true, incisionExtended: true, retracted: true, pins: [], probed: true, tissueState: { moisture: 70, tension: 30, exposure: 98, trauma: 2, clarity: 96, stability: 92, risk: 4 } };
test.describe.configure({ retries: 0 });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.unmount(page); });

async function mount(page: Page, specimen: string, view: string, extra: Record<string, unknown> = {}) {
  await harness.mount(page, { dissection: { specimen, _dissLoadedSpec: specimen, activeLayer: 'organs', anatomicalView: view, reducedMotion: true, soundEnabled: false,
    revealedLayers: { skin: true, muscle: true, organs: true }, procedureByLayer: { organs: opened, [specimen + '|organs']: opened }, ...extra } }, undefined, { expectCanvas: false });
  await page.evaluate(() => { const tag = document.querySelector('meta[name="viewport"]') || document.head.appendChild(document.createElement('meta')); tag.setAttribute('name', 'viewport'); tag.setAttribute('content', 'width=device-width, initial-scale=1'); });
  await page.addStyleTag({ content: '#wrap { width:100% !important; max-width:1180px; }' });
  const canvas = page.locator('[data-diss-canvas]'); await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => canvas.evaluate((el: any) => el._dissInViewport)).toBe(true);
}

for (const [width, height] of [[1180, 900], [390, 844], [320, 700]]) for (const [specimen, view] of [['frog', 'ventral'], ['pig', 'lateral'], ['sheepHeart', 'ventral']]) {
  test(`names keep clear of each other: ${specimen} at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height }); await mount(page, specimen, view);
    const canvas = page.locator('[data-diss-canvas]');
    await expect.poll(() => canvas.evaluate((el: any) => { el._drawDissectionNow(); return el._marginShown && el._marginPlan.cards.length; })).toBeGreaterThan(0);
    const plan = await canvas.evaluate((el: any) => ({ w: el._logicalW, h: el._logicalH, cards: el._marginPlan.cards.map((c: any) => ({ id: c.id, x: c.x, y: c.y, w: c.w, h: c.h })), organs: el._drawOrgans.map((o: any) => o.id) }));
    for (const [i, a] of plan.cards.entries()) {
      expect(a.x).toBeGreaterThanOrEqual(0); expect(a.x + a.w).toBeLessThanOrEqual(plan.w); expect(a.y).toBeGreaterThanOrEqual(0); expect(a.y + a.h).toBeLessThanOrEqual(plan.h);
      for (const b of plan.cards.slice(i + 1)) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.id} on ${b.id}`).toBe(true);
    }
    for (const id of plan.organs) {
      await page.evaluate(id => (window as any).__ctx.updateMulti('dissection', { selectedOrgan: id }), id);
      await expect.poll(() => canvas.evaluate((el: any) => el._drawD.selectedOrgan)).toBe(id);
      const covered = await canvas.evaluate((el: any, id) => {
        el._drawDissectionNow(); const boxes = el._hotspotLabelBoxes, own = boxes.find((b: any) => b.id === id), names = new Set(el._marginPlan.cards.map((c: any) => c.id)); if (!own) return ['no name for ' + id];
        return boxes.filter((b: any) => b.id !== id && names.has(b.id) && Math.min(b.x + b.width, own.x + own.width) - Math.max(b.x, own.x) > 0.001 && Math.min(b.y + b.height, own.y + own.height) - Math.max(b.y, own.y) > 0.001).map((b: any) => b.id);
      }, id);
      expect(covered, `names under ${id}`).toEqual([]);
    }
  });
}

// The detailed workspace adds a direction panel and a next-step sign, which move on a phone.
for (const width of [1180, 390, 320]) for (const [specimen, view] of [['frog', 'ventral'], ['frog', 'lateral'], ['pig', 'lateral'], ['earthworm', 'ventral']]) {
  test(`names keep clear of the fixed panels in Advanced: ${specimen} ${view} at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 }); await mount(page, specimen, view, { workspaceMode: 'advanced' });
    const canvas = page.locator('[data-diss-canvas]');
    await expect.poll(() => canvas.evaluate((el: any) => { el._drawDissectionNow(); return el._marginShown && el._marginPlan.cards.length; })).toBeGreaterThan(0);
    const seen = await canvas.evaluate((el: any) => ({ panels: el._canvasHudBoxes.map((b: any) => b.id), covered: el._marginPlan.cards.flatMap((c: any) => el._canvasHudBoxes.filter((b: any) => Math.min(b.x + b.width, c.x + c.w) - Math.max(b.x, c.x) > 0.5 && Math.min(b.y + b.height, c.y + c.h) - Math.max(b.y, c.y) > 0.5).map((b: any) => c.id + ' under ' + b.id)) }));
    expect(seen.panels).toContain('orientation'); expect(seen.covered).toEqual([]);
  });
}
