import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const harness = new GlHarness({
  toolFile: 'stem_lab/stem_tool_nuclearlab.js',
  toolId: 'nuclearLab',
  preScripts: ['stem_lab/stem_lab_module.js'],
  appStyles: true, layout: 'document', width: 1080, height: 960,
});
test.describe.configure({ timeout: 90_000 });
test.use({ actionTimeout: 15_000, video: 'off' });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

test('moving the 3D detector leaves the previous reading untouched until the next measurement', async ({ page }) => {
  await harness.mount(page, {}, undefined, {expectCanvas:false});
  const model = page.locator('canvas[data-ns-distance-model]');
  const rig = () => model.evaluate(el => {
    const root = (window as any).__glRecord(el)?.scene;
    const probe = root?.getObjectByName('Detector carriage');
    const mark = root?.getObjectByName('Saved position');
    return [probe?.position.x, mark?.visible, mark?.position.x];
  });
  await expect(model).toBeVisible();
  await expect(page.locator('[data-ns-first-run]')).toHaveCount(0);
  await expect(page.locator('[data-ns-reading]')).toHaveText('—');
  await page.getByRole('button', {name:'Half as much'}).press('Enter');
  await expect.poll(async () => (await rig())[0]).toBeCloseTo(0,4);
  await page.locator('[data-ns-first-run="near"]').press('Enter');
  await expect(page.locator('[data-ns-reading]')).toHaveText('100%');
  await page.locator('[data-ns-first-move]').press('Enter');
  await expect(page.locator('[data-ns-first-run="far"]')).toBeFocused();
  await expect.poll(rig).toEqual([3.54, true, 0]);
  await expect(page.locator('[data-ns-reading]')).toHaveText('100%');
  await page.getByRole('button', {name:'Side diagram'}).click();
  await expect(page.locator('[data-ns-first-position-image]')).toBeVisible();
  await expect(page.locator('[data-ns-first-detector="current"]')).toHaveAttribute('data-distance','2');
  await page.getByRole('button', {name:'3D detector'}).click();
  await expect.poll(rig).toEqual([3.54, true, 0]);
  await page.locator('[data-ns-first-run="far"]').press('Enter');
  await expect(page.locator('[data-ns-first-bar="2"]')).toContainText('25%');
  await expect(model).toHaveCount(0);
  await page.getByRole('button', {name:/same output spreads/}).click();
  await expect(page.locator('[data-ns-first-discovery]')).toHaveAttribute('data-ns-first-discovery','done');
});

test('phone users see the detector before the predictions and can reach the next reading by keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await harness.mount(page, {}, undefined, { expectCanvas: false });
  await page.addStyleTag({ content: '#wrap{width:100%}' });
  const model = page.locator('canvas[data-ns-distance-model]');
  const prompt = page.locator('[data-ns-first-heading]');
  await expect(model).toBeVisible();
  await expect(model).toBeInViewport();
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(async () => {
      const box = (await model.boundingBox())!;
      return box.width >= 200 && box.y + box.height <= (await prompt.boundingBox())!.y;
    }).toBe(true);
    await expect(page.locator('.ns-first-progress li')).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.getByRole('button', { name: 'One quarter' }).press('Enter');
  await expect(prompt).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-ns-first-run="near"]')).toBeFocused();
  await expect(page.locator('[data-ns-reading]')).toHaveText('—');
});

test('the reactor camera and cutaway do not start the experiment or replace its chart', async ({ page }) => {
  await harness.mount(page, { _nuclearLab: { nkView: 'reactor' } }, undefined, {expectCanvas:false});
  const host = page.locator('.nk-rx-core-view canvas');
  const controls = page.locator('[data-nk-rx-camera]');
  const chart = page.locator('canvas[aria-describedby~="rx-live-readings"]');
  await expect(host).toBeVisible();
  const original = await chart.elementHandle();
  const before = await page.locator('#rx-live-readings').innerText();
  const extent = () => host.evaluate(el => {
    const root = (window as any).__glRecord(el)?.scene;
    const values:number[] = [];
    root?.traverse((obj:any) => {
      if (obj.geometry?.parameters?.openEnded) values.push(obj.geometry.parameters.thetaLength);
    });
    return values.filter(x => x < 6).length;
  });
  await expect.poll(extent).toBeGreaterThanOrEqual(2);
  for (const label of ['Turn right','Tilt up','Zoom in','Reset view','Cutaway']) {
    await controls.getByRole('button',{name:label}).press('Enter');
  }
  await expect(controls.getByRole('button',{name:'Cutaway'})).toHaveAttribute('aria-pressed','false');
  await expect.poll(extent).toBe(0);
  expect(await page.locator('#rx-live-readings').innerText()).toBe(before);
  expect(await chart.evaluate((el, first) => el === first, original)).toBe(true);
});

test('a damaged reference save keeps each range, spoken value and output in agreement', async ({ page }) => {
  await harness.mount(page, { _nuclearLab: {
    nkView: 'reference', halves: 1e9, rods: NaN, rodsMoved: true, c14Frac: Infinity,
    cdDist: -100, thick: NaN, absorbedMGy: NaN,
  } }, undefined, { expectCanvas: false });

  for (const [id, value, spoken] of [
    ['nk-halves', '10', '10'], ['nk-rods', '65', '65%'], ['nk-c14', '50', '50%'],
    ['nk-thick', '2', '2 cm'], ['nk-absorbed', '1', '1 mGy'], ['nk-cd-dist', '3', '3 cm'],
  ]) {
    const slider = page.locator('#' + id);
    await expect(slider).toHaveValue(value);
    await expect(slider).toHaveAttribute('aria-valuetext', spoken);
    await expect(page.locator(`output[for="${id}"]`)).toHaveText(spoken);
  }
  await expect(page.locator('#wrap')).not.toContainText(/NaN|Infinity/);
  expect(await page.evaluate(() => !!(window as any).__toolData._nuclearLab.heldCritical)).toBe(false);
  await page.locator('#nk-halves').press('ArrowLeft');
  await expect(page.locator('#nk-halves')).toHaveAttribute('aria-valuetext', '9.75');
});

test('the chart preserves readings and history without a 2D surface and returns to canvas on recovery', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', message => { if (message.text().includes('Reactor sim error')) errors.push(message.text()); });
  await page.addInitScript(() => {
    const prototype = HTMLCanvasElement.prototype;
    const real = prototype.getContext;
    prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type === '2d' && this.matches('[aria-describedby~="rx-live-readings"]') && !(window as any).restorePanel) return null;
      return Reflect.apply(real, this, [type, ...args]);
    } as typeof real;
  });
  await harness.mount(page, { _nuclearLab: { nkView: 'reactor' } }, undefined, { expectCanvas: false });
  const trace = page.locator('[data-nk-rx-trace]');
  const chart = page.locator('canvas[aria-describedby~="rx-live-readings"]');
  const count = () => trace.locator('polyline').evaluate(el => (el as SVGPolylineElement).points.numberOfItems);
  await expect(trace).toBeVisible();
  await expect(chart).toBeHidden();
  await expect(page.locator('.nk-rx-core-view canvas')).toBeVisible();
  await trace.scrollIntoViewIfNeeded();
  await expect(trace.locator('[data-rx-trace-value]')).toHaveText('100%');
  const initial = await count();
  const start = page.getByRole('button', { name: /^Run\./ });
  await start.press('Enter');
  await expect(page.locator('#rx-live-state')).toHaveText('Running');
  await expect.poll(count).toBeGreaterThan(initial + 2);
  const recorded = await count();
  await chart.evaluate(el => {
    (window as any).restorePanel = true;
    el.dispatchEvent(new Event('contextrestored'));
  });
  await expect(chart).toBeVisible();
  await expect(trace).toBeHidden();
  await expect.poll(() => chart.evaluate(el => {
    const canvas = el as HTMLCanvasElement;
    return canvas.getContext('2d')!.getImageData(1, 1, 1, 1).data[3];
  })).toBe(255);
  await chart.evaluate(el => el.dispatchEvent(new Event('contextlost')));
  await expect(trace).toBeVisible();
  await expect.poll(count).toBeGreaterThanOrEqual(recorded);
  await page.getByRole('button', { name: /^Reset\./ }).press('Enter');
  await expect(page.locator('#rx-live-state')).toHaveText('Paused');
  await expect(trace.locator('[data-rx-trace-value]')).toHaveText('100%');
  expect(errors).toEqual([]);
});

test('the reactor chart fits the four values into two rows on a phone and one on desktop', async ({ page }) => {
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype;
    const draw = proto.fillText;
    proto.fillText = function (text, x, y, maxWidth) {
      if (this.canvas.matches('[aria-describedby~="rx-live-readings"]') && /^(POWER|FUEL TEMP|REACTIVITY|XENON)$/.test(text)) {
        const target = this.canvas as any;
        target.labels ||= {};
        target.labels[text] = [x, y, x + Math.min(this.measureText(text).width, maxWidth ?? Infinity), target.width];
      }
      if (maxWidth === undefined) draw.call(this, text, x, y);
      else draw.call(this, text, x, y, maxWidth);
    };
  });
  await harness.mount(page, { _nuclearLab: { nkView: 'reactor' } }, undefined, { expectCanvas: false });
  await page.addStyleTag({ content: '#wrap{width:100%}' });
  const panel = page.locator('canvas[aria-describedby~="rx-live-readings"]');
  for (const [width, columns] of [[320, 2], [1200, 4]]) {
    await page.setViewportSize({ width, height: 880 });
    await panel.scrollIntoViewIfNeeded();
    await expect.poll(() => panel.evaluate((el, cols) => {
      const c = el as HTMLCanvasElement;
      const marks = (c as any).labels || {};
      const labels = ['POWER', 'FUEL TEMP', 'REACTIVITY', 'XENON'].map(name => marks[name]);
      if (labels.some(label => !label) || Math.abs(c.width - c.clientWidth * Math.min(2, devicePixelRatio)) > 2) return false;
      return new Set(labels.map(row => row[1])).size === 4 / cols &&
        labels.every(([x, y, right, w], i) => w === c.width && y < c.height &&
          x >= (i % cols) * w / cols && right < (i % cols + 1) * w / cols);
    }, columns)).toBe(true);
  }
});
