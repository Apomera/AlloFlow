import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';
// The energy wall, the path to the fair and the trees, seen the way a student sees them.
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_coasterlab.js', toolId: 'coasterLab', width: 1440, height: 960,
  probes: "document.head.insertAdjacentHTML('beforeend', '<style>#wrap{width:100%}.clab-root{width:100%;height:100vh!important}</style>');" });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

const ROOT = '[aria-label="Coaster Lab 3-D designer"]';
const lab = (page: Page, read: string) => page.evaluate(([root, code]) => new Function('L', 'return ' + code)((document.querySelector(root) as any)._lab), [ROOT, read]);
async function open(page: Page, size = { width: 1440, height: 960 }, store: Record<string, string> = {}) {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(saved => { localStorage.setItem('coaster_lab_onboarding_v1', 'complete'); for (const k in saved) localStorage.setItem(k, saved[k]); }, store);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(size);
  await harness.mount(page, {}, `document.querySelector('${ROOT}')._lab`);
  return errors;
}

test('the wall turns on and off, and its numbers match the physics lens', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const errors = await open(page), button = page.locator('#clab-btnWall'), key = page.locator('#clab-wallKey');
  await expect(key).toBeHidden();
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(key).toBeVisible();
  await expect(key).toContainText('Tall blue means fast');
  expect(await lab(page, 'L.energyWall().columns.length')).toBeGreaterThan(200);
  // the path to the fair is there, and starts at the station
  const path: any = await lab(page, 'L.parkPath()');
  expect(path.shown).toBe(true);
  expect(path.spots.length).toBeGreaterThan(8);

  // the three parts are the same energy the lens talks about
  await page.locator('#clab-btnLens').click();
  await page.locator('#clab-lensWalk').fill('260');   // meters along the track, well past the loop
  await expect.poll(() => lab(page, 'L.energyWall().post')).toBe(true);
  await expect.poll(() => lab(page, 'Math.round(L.energyWall().split.s)')).toBe(260);
  const split: any = await lab(page, 'L.energyWall().split');
  expect(split.heat).toBeGreaterThan(0.5);
  await expect(key.locator('[data-part="motion"] b')).toHaveText(split.motion.toFixed(0) + ' m');
  await expect(key.locator('[data-part="heat"] b')).toHaveText(split.heat.toFixed(0) + ' m');
  const speed = parseFloat((await page.locator('#clab-hud').innerText()).match(/([\d.]+)\s*m\/s/)![1]);
  expect(Math.abs(Math.sqrt(2 * 9.81 * split.motion) - speed)).toBeLessThan(0.15);
  // the dashboard's three shares add up too
  await expect.poll(async () => (await Promise.all(['ke', 'pe', 'heat'].map(k => page.locator(`#clab-${k}Pct`).innerText()))).reduce((sum, t) => sum + parseInt(t, 10), 0)).toBeGreaterThan(97);
  await page.screenshot({ path: testInfo.outputPath('wall.png') });

  await page.locator('#clab-lens').press('Escape');
  // without friction the only heat left is in the brakes
  await page.evaluate(() => (document.querySelector('#clab-btnFric') as HTMLButtonElement).click());
  await expect(page.locator('#clab-wallSay')).toContainText('only the brakes make heat');
  const heat: any = await lab(page, 'L.energyWall().columns.map(c => c.given - c.left)');
  expect(Math.max(...heat.slice(0, Math.floor(heat.length * 0.8)))).toBeLessThan(0.15);   // meters; the track dips a few centimeters just before the lift climbs
  expect(Math.max(...heat)).toBeGreaterThan(5);

  // shortcuts belong to the 3-D view; a focused button keeps its own keys
  await button.focus();
  await page.keyboard.press('e');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await page.locator(ROOT).focus();
  await page.keyboard.press('e');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(key).toBeHidden();
  expect(errors).toEqual([]);
});

test('the wall follows an edit, stops at a hill that is too high, and hides from the front seat', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await page.locator('#clab-btnWall').click();
  const before: any = await lab(page, 'L.energyWall().columns');
  await lab(page, `(d => { d.points[Math.floor(d.points.length * 0.7)].y = Math.max(...d.points.map(p => p.y)) * 0.98; L.loadDesignObject(d); })(JSON.parse(L.exportDesign()))`);
  await expect.poll(() => lab(page, 'L.energyWall().stalled')).toBe(true);
  expect((await lab(page, 'L.energyWall().columns') as any).length).toBeLessThan(before.length);
  await expect(page.locator('#clab-wallSay')).toContainText('runs out of energy');

  await page.locator(ROOT).focus();
  await page.keyboard.press('c');
  await expect(page.locator('#clab-btnCam')).toContainText('Onboard', { ignoreCase: true });
  await expect.poll(() => lab(page, 'L.energyWall().visible')).toBe(false);
  await expect(page.locator('#clab-wallKey')).toBeHidden();
  expect(errors).toEqual([]);
});

test('on a phone the wall, its key and its button fit the screen', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const errors = await open(page, { width: 390, height: 844 }, { coaster_lab_fx: 'lite' }), button = page.locator('#clab-btnWall');
  await button.click();
  await expect(page.locator('#clab-wallKey')).toBeVisible();
  const [b, k, v] = await Promise.all([button, page.locator('#clab-wallKey'), page.locator('#clab-viewport')].map(part => part.boundingBox()));
  expect(b!.height).toBeGreaterThanOrEqual(44);
  expect(b!.x + b!.width).toBeLessThanOrEqual(390);
  expect(k!.x).toBeGreaterThanOrEqual(v!.x);
  expect(k!.y + k!.height).toBeLessThanOrEqual(b!.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect((await lab(page, 'L.parkPath()') as any).shown).toBe(false);   // FX Lite keeps the trees but not the fair
  await page.screenshot({ path: testInfo.outputPath('phone.png') });
  expect(errors).toEqual([]);
});
