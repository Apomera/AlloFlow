import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { GlHarness } from './helpers/stem_gl_harness';

test.describe.configure({ timeout: 240_000 });
test.use({ video: 'off', trace: 'off' });
const report = 'reports/dinolab-living-animals';
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_dinolab.js', toolId: 'dinoLab', width: 1180, height: 920, appStyles: true });
test.beforeAll(async () => { fs.mkdirSync(report, { recursive: true }); await harness.start(); });
test.afterAll(async () => harness.stop());
test.afterEach(async ({ page }) => harness.destroy(page));

async function mount(page, state, { reduced = false, width = 1180, height = 920 } = {}) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await harness.mount(page, { dinoLab: state }, undefined, { expectCanvas: false });
  const css = fs.readFileSync('app_styles_module.js', 'utf8'), start = css.indexOf(':root, .theme-default {'), end = css.indexOf('/* ─', css.indexOf('--allo-stem-button-border:#00ff00', start));
  await page.addStyleTag({ content: css.slice(start, end) });
  await page.evaluate(() => { document.body.className = 'theme-default'; document.getElementById('wrap')!.style.cssText = 'width:100%;height:auto;display:block'; });
}
const station = (page) => page.locator('[data-dinolab-living]');
const theatre = (page) => page.locator('[data-dinolab-anatomy]');
const ready = (view) => expect(view).toHaveAttribute('data-status', /^ready( ready)?$/, { timeout: 90_000 });
const frames = (view) => view.locator('canvas').evaluate((c: HTMLCanvasElement) => Number(c.dataset.frames || 0));
const errors = (page) => page.evaluate(() => (window as any).__events.errors);
async function axe(page, selector) {
  const found = [];
  if (!await page.evaluate(() => !!(window as any).axe)) await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  for (const theme of ['theme-default', 'theme-dark', 'theme-contrast']) {
    await page.evaluate((t) => { document.body.className = t; (window as any).__rerender(); }, theme); await page.waitForTimeout(400);
    const hits = await page.evaluate(async (sel) => (await (window as any).axe.run(sel, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => v.id + ': ' + v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160) + ' ' + (n.any[0]?.message || '')).join(' | ')), selector);
    hits.forEach((h) => found.push(theme + ' ' + h));
  }
  await page.evaluate(() => { document.body.className = 'theme-default'; (window as any).__rerender(); });
  return found;
}
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

test('a living animal walks in its habitat and keeps the same model for evidence scanning', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'tyrannosaurus' });
  const view = station(page); await ready(view);
  await expect(view).toHaveAttribute('data-dinolab-living', 'tyrannosaurus');
  await view.getByRole('button', { name: 'Walk', exact: true }).click();
  // The animation pauses automatically when the viewer leaves the viewport.
  await view.locator('.dinolab-3d-canvas').scrollIntoViewIfNeeded();
  await expect(view.locator('.dinolab-living-readouts dd').first()).toContainText(/^Walking/);
  const a = await frames(view); await expect.poll(() => frames(view)).toBeGreaterThan(a + 5);
  await view.getByRole('button', { name: 'Freeze', exact: true }).click();
  await view.locator('canvas').focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('+');
  await view.locator('[data-living-layer="xray"]').click();
  await expect(view.locator('[data-living-layer="xray"]')).toHaveAttribute('aria-pressed', 'true');
  await view.screenshot({ path: report + '/station-xray.png' });
  expect(await axe(page, '.dinolab-root')).toEqual([]);
  const canvas = await view.locator('.dinolab-3d-canvas').elementHandle();
  await page.getByRole('button', { name: 'Step 2 Scan, Ready' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Step 2 Scan, Current' })).toBeVisible();
  await expect(station(page)).toHaveCount(1);
  await ready(station(page));
  expect(await canvas!.evaluate(c => c.isConnected && document.querySelector('.dinolab-3d-canvas') === c)).toBe(true);
  expect(await errors(page)).toEqual([]);
});

test('reduced motion shows a still pose until the learner asks for movement', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'velociraptor' }, { reduced: true });
  const view = station(page); await ready(view); await page.waitForTimeout(1500);
  const a = await frames(view); await page.waitForTimeout(1200); expect((await frames(view)) - a).toBeLessThan(4);
  await view.getByRole('button', { name: 'Play movement anyway' }).click();
  await view.getByRole('button', { name: 'Walk', exact: true }).click();
  await expect(view.getByText('Motion is paused by your device preference.')).toHaveCount(0);
  await expect(view.getByRole('button', { name: 'Pause motion', exact: true })).toBeEnabled();
  await view.locator('.dinolab-3d-canvas').scrollIntoViewIfNeeded();
  const b = await frames(view); await expect.poll(() => frames(view)).toBeGreaterThan(b + 5);
  await view.getByRole('button', { name: 'Stop movement', exact: true }).press('Enter');
  await expect(view.getByText('Motion is paused by your device preference.')).toBeVisible();
  expect(await errors(page)).toEqual([]);
});

test('the anatomy view links matching regions, on a phone as well', async ({ page }) => {
  await mount(page, { tab: 'compare', compareA: 'velociraptor', compareB: 'triceratops' });
  const view = theatre(page); await ready(view);
  await view.locator('[data-anatomy-region="hips"]').click();
  await expect(view.locator('[data-anatomy-region="hips"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(view.getByText(/each evolved this separately/)).toBeVisible();
  await expect.poll(() => view.locator('.dinolab-living-dot:visible').count()).toBe(2);
  await view.locator('[data-anatomy-region="arm"]').click();
  await expect(view.getByText('Arm length ÷ leg length').first()).toBeVisible();
  await view.getByRole('button', { name: 'Use a living chicken' }).click();
  await expect(view).toHaveAttribute('data-dinolab-anatomy', 'velociraptor-chicken'); await ready(view);
  await view.screenshot({ path: report + '/anatomy.png' });
  expect(await axe(page, '[data-dinolab-anatomy]')).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(600);
  expect(await fits(page)).toBe(true); await view.screenshot({ path: report + '/anatomy-mobile.png' });
  expect(await errors(page)).toEqual([]);
});

test('leaving the page releases the graphics contexts', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'compsognathus' }); await ready(station(page));
  await harness.unmount(page); expect(await harness.leakedAfterUnmount(page)).toEqual([]);
  await mount(page, { tab: 'compare' }); await ready(theatre(page));
  await harness.unmount(page); expect(await harness.leakedAfterUnmount(page)).toEqual([]);
  expect(await errors(page)).toEqual([]);
});

const press = async (locator) => { await locator.focus(); await locator.press('Enter'); };

test('a trackway can be solved from the keyboard without giving the answers away', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'allosaurus' });
  const view = station(page); await ready(view); await press(view.locator('[data-task="tracks"]'));
  const task = view.locator('[data-dinolab-task="tracks"]'); await expect(task).toHaveAttribute('data-step', '0');
  await expect(view.locator('.dinolab-living-readouts')).toHaveCount(0);
  await press(task.locator('[data-print="R2"]')); await expect(task.getByText(/^Foot length/)).toBeVisible();
  expect(await axe(page, '[data-dinolab-living]')).toEqual([]);
  await press(task.locator('[data-next="1"]'));
  await press(task.locator('[data-print="R1"]')); await press(task.locator('[data-print="L2"]'));
  await expect(task.getByRole('status')).toContainText(/step/); await expect(task.locator('[data-next="2"]')).toHaveCount(0);
  await press(task.locator('[data-print="R1"]')); await press(task.locator('[data-print="R2"]'));
  await expect(task.getByRole('status')).toContainText(/^Yes/); await press(task.locator('[data-next="2"]'));
  for (const gait of ['run', 'trot', 'walk']) { if (await task.locator('[data-next="3"]').count()) break; await press(task.locator('[data-gait="' + gait + '"]')); }
  await press(task.locator('[data-next="3"]')); await expect(task.getByText(/^Your estimate/)).toBeVisible();
  await expect(view.locator('.dinolab-living-readouts')).toHaveCount(1);
  await press(task.getByRole('button', { name: /^Watch it/ })); const a = await frames(view); await expect.poll(() => frames(view)).toBeGreaterThan(a + 5);
  expect(await errors(page)).toEqual([]);
});

test('group, plant, voice and moonlight activities open, answer and close', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'parasaurolophus' });
  const view = station(page); await ready(view);
  await press(view.locator('[data-task="plants"]')); await press(view.locator('[data-plant]').first()); await press(view.locator('[data-answer="no"]').first()); await expect(view.locator('fieldset [role="status"]')).toContainText(/too late/);
  await press(view.locator('[data-answer="yes"]')); await expect(view.locator('fieldset [role="status"]')).toContainText(/^Right/); expect(await axe(page, '[data-dinolab-living]')).toEqual([]);
  await press(view.locator('[data-task="voice"]')); const tube = view.locator('#dino-voice-len'); await tube.focus(); const low = await tube.getAttribute('aria-valuetext'); await tube.press('ArrowLeft'); expect(await tube.getAttribute('aria-valuetext')).not.toBe(low);
  await press(view.locator('[data-voice-play]')); expect(await axe(page, '[data-dinolab-living]')).toEqual([]);
  await press(view.locator('[data-task="group"]')); await press(view.locator('[data-group-toggle]')); await expect(view.locator('[data-group-toggle]')).toHaveAttribute('aria-pressed', 'true');
  await press(view.locator('[data-task="group"]')); await expect(view.locator('.dinolab-living-task')).toHaveCount(0);
  await press(view.getByRole('button', { name: 'Moonlight' })); await expect(view.locator('[data-night-note]')).toBeVisible(); await page.waitForTimeout(800); await view.screenshot({ path: report + '/moonlight.png' });
  await press(view.getByRole('button', { name: 'Rain', exact: true })); await expect(view.locator('[data-rain-note]')).toBeVisible(); await expect(view.locator('[data-night-note]')).toHaveCount(0); await page.waitForTimeout(800); await view.screenshot({ path: report + '/rain.png' });
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(500); expect(await fits(page)).toBe(true);
  expect(await errors(page)).toEqual([]);
});

test('the bone challenge can be finished with buttons alone', async ({ page }) => {
  await mount(page, { tab: 'compare', compareA: 'tyrannosaurus' });
  const view = theatre(page); await ready(view); await press(view.locator('[data-bone-quiz]'));
  await expect.poll(() => view.locator('.dinolab-living-letter:visible').count()).toBe(4);
  await press(view.locator('[data-bone-choice="no"]').first()); await expect(view.locator('[data-dinolab-task="bones"] [role="status"]')).toContainText(/^That letter marks/);
  expect(await axe(page, '[data-dinolab-anatomy]')).toEqual([]);
  for (let n = 0; n < 6; n++) { await press(view.locator('[data-bone-choice="yes"]')); await press(view.locator('[data-bone-next]')); }
  await expect(view.locator('[data-dinolab-task="bones"] [role="status"]')).toContainText('5 of 6');
  await press(view.locator('[data-bone-quiz]')); await expect(view.locator('.dinolab-living-letter:visible')).toHaveCount(0);
  expect(await errors(page)).toEqual([]);
});

test('the line to birds and the shared scene build, answer, fit a phone and clean up', async ({ page }) => {
  await mount(page, { tab: 'birds' });
  const line = page.locator('[data-dinolab-lineage]'); await expect(line).toHaveAttribute('data-dinolab-lineage', 'ready', { timeout: 120_000 });
  await press(line.locator('[data-line-trait="wings"]')); await page.waitForTimeout(1500); await line.screenshot({ path: report + '/line-wings.png' });
  await press(line.locator('[data-choice="feathers"]')); expect(await axe(page, '[data-dinolab-lineage]')).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(600); expect(await fits(page)).toBe(true);
  await harness.unmount(page); expect(await harness.leakedAfterUnmount(page)).toEqual([]);
  await mount(page, { tab: 'ecosystem', ecoOpen: 'Hell Creek' });
  const scene = page.locator('[data-dinolab-ecoscene]'); await expect(scene).toHaveAttribute('data-dinolab-ecoscene', 'ready', { timeout: 120_000 });
  await press(scene.locator('[data-eco3d="triceratops"]')); await press(scene.locator('[data-diet="animals"]')); await press(scene.locator('[data-diet="plants"]')); await expect(scene).toContainText('1 of 5');
  // The animal that was crossing the scene stops when it is visited, so it stays in view.
  await page.waitForTimeout(9000); const tag = scene.locator('.dinolab-living-name').filter({ hasText: 'Triceratops' }); await expect(tag).toBeVisible();
  const at = await tag.boundingBox(), stage = await scene.locator('.dinolab-living-stage').boundingBox(), mid = (at!.x + at!.width / 2 - stage!.x) / stage!.width; expect(mid).toBeGreaterThan(.15); expect(mid).toBeLessThan(.85);
  await scene.screenshot({ path: report + '/shared-scene.png' }); expect(await axe(page, '[data-dinolab-ecoscene]')).toEqual([]);
  const rain = scene.getByRole('button', { name: 'Rain', exact: true }); await press(rain); await expect(rain).toHaveAttribute('aria-pressed', 'true'); await page.waitForTimeout(600); await scene.screenshot({ path: report + '/shared-scene-rain.png' });
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(600); expect(await fits(page)).toBe(true);
  await harness.unmount(page); expect(await harness.leakedAfterUnmount(page)).toEqual([]);
  expect(await errors(page)).toEqual([]);
});

test('look inside: organs, evidence, pulse and the same organ in two animals', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'brachiosaurus' }, { reduced: true });
  const view = station(page); await ready(view);
  await view.locator('[data-task="inside"]').click(); const task = view.locator('[data-dinolab-task="inside"]'); await expect(task).toBeVisible();
  await expect(view.getByRole('button', { name: 'Organs', exact: true })).toHaveAttribute('aria-pressed', 'true');
  for (const [organ, evidence] of [['sacs', 'bone'], ['gut', 'fossil'], ['heart', 'kin']]) { const b = task.locator('[data-organ-pick="' + organ + '"]'); await b.focus(); await page.keyboard.press('Enter'); await expect(b).toHaveAttribute('aria-pressed', 'true'); await expect(task.locator('[data-evidence="' + evidence + '"]')).toBeVisible(); }
  await expect(task.getByText(/blood had to climb/)).toBeVisible();
  await task.locator('#dino-inside-pulse').fill('20'); await expect(task.getByText(/80 beats a minute/)).toBeVisible();
  await task.locator('[data-answer="yes"]').click(); await expect(task.getByText(/^Right\./)).toBeVisible();
  expect(await axe(page, '.dinolab-root')).toEqual([]);
  await view.screenshot({ path: report + '/inside.png' });
  await view.locator('[data-task="inside"]').click(); await expect(view.getByRole('button', { name: 'Skin', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(await errors(page)).toEqual([]); await harness.destroy(page);
  await mount(page, { tab: 'compare', compareA: 'tyrannosaurus', compareB: 'triceratops' }, { reduced: true, width: 390, height: 844 });
  const both = theatre(page); await ready(both); await both.getByRole('button', { name: 'Organs', exact: true }).click();
  await both.locator('[data-organ-pick="sacs"]').click(); await expect(both.locator('[data-inside-compare="sacs"]')).toContainText('Shown without air sacs'); expect(await both.locator('.dinolab-living-dot:visible').count()).toBe(0);
  expect(await fits(page)).toBe(true); expect(await axe(page, '.dinolab-root')).toEqual([]);
  await both.getByRole('button', { name: 'Skeleton', exact: true }).click(); await expect(both.locator('[data-anatomy-region="hips"]')).toBeVisible();
  expect(await errors(page)).toEqual([]);
});

test('growing up: four ages, a ring count from the keyboard and a phone', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'tyrannosaurus' }, { reduced: true });
  const view = station(page); await ready(view); await view.locator('[data-task="growth"]').click();
  const task = view.locator('[data-dinolab-task="growth"]'); await expect(task).toBeVisible();
  await expect.poll(() => task.locator('[data-trail]:visible').count(), { timeout: 30_000 }).toBe(4);
  const rings = Number(await task.getAttribute('data-rings')), next = task.locator('[data-ring-next]'); await next.focus(); for (let i = 0; i < rings; i++) await page.keyboard.press('Enter');
  await expect(task.getByText(/last one before the edge/)).toBeVisible(); await expect(next).toBeDisabled();
  await task.locator('#dino-growth-age').fill(String(rings + 3)); await page.locator('#dino-growth-age').press('Enter'); await expect(task.getByText(/fewer rings/)).toBeVisible(); await expect(task).toHaveAttribute('data-step', '0');
  await task.locator('#dino-growth-age').fill(String(rings)); await page.locator('#dino-growth-age').press('Enter'); await expect(task).toHaveAttribute('data-step', '1');
  await task.locator('[data-answer="yes"]').click(); await expect(task.getByRole('img', { name: /Growth chart/ })).toBeVisible();
  expect(await axe(page, '.dinolab-root')).toEqual([]);
  await task.locator('[data-ring-new]').click(); await expect(task).toHaveAttribute('data-step', '0');
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(500); expect(await fits(page)).toBe(true);
  await view.locator('[data-task="growth"]').click(); await expect(task).toHaveCount(0); expect(await errors(page)).toEqual([]);
});

test('reading teeth: close view, a wrong try, the evidence, then back to the earlier view', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'diplodocus' }, { reduced: true });
  const view = station(page), layer = (name) => view.getByRole('button', { name, exact: true }); await ready(view);
  await layer('X-ray').click(); await view.locator('[data-task="teeth"]').click(); const task = view.locator('[data-dinolab-task="teeth"]'); await expect(task).toHaveAttribute('data-tooth', 'peg');
  await expect(layer('Skeleton')).toHaveAttribute('aria-pressed', 'true');
  await task.locator('[data-answer="no"]').first().click(); await expect(task.getByText(/needs a different shape/)).toBeVisible();
  const yes = task.locator('[data-answer="yes"]'); await yes.focus(); await page.keyboard.press('Enter'); await expect(task.locator('[data-evidence="bone"]')).toBeVisible();
  await view.screenshot({ path: report + '/teeth.png' }); expect(await axe(page, '.dinolab-root')).toEqual([]);
  await expect(view.locator('[data-task="teeth"]')).toHaveAccessibleName('Read the teeth, finished'); const notes = view.locator('[data-field-notes="1"]'); await notes.locator('summary').click(); await expect(notes.locator('li')).toContainText('Thin pegs');
  await view.locator('[data-task="inside"]').click(); await expect(layer('Organs')).toHaveAttribute('aria-pressed', 'true');
  await view.locator('[data-task="inside"]').click(); await expect(layer('X-ray')).toHaveAttribute('aria-pressed', 'true');
  expect(await errors(page)).toEqual([]);
});

test('Yi opens skin wings, then shows its skeleton in the rain and fits a phone', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'yi' }, { reduced: true });
  const view = station(page); await ready(view); await press(view.getByRole('button', { name: 'Open its wings' }));
  await expect(view.locator('[data-wing-note]')).toContainText(/skin, not long feathers/); await page.waitForTimeout(700); await view.locator('canvas').screenshot({ path: report + '/yi-wings.png' });
  await press(view.getByRole('button', { name: 'Skeleton', exact: true })); await press(view.getByRole('button', { name: 'Rain', exact: true })); await expect(view.locator('[data-rain-note]')).toContainText(/footprints/); await ready(view);
  expect(await axe(page, '[data-dinolab-living]')).toEqual([]);
  await press(view.getByRole('button', { name: 'Morning', exact: true })); await expect(view.locator('[data-rain-note]')).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(500); expect(await fits(page)).toBe(true);
  expect(await errors(page)).toEqual([]);
});

test('Stegosaurus lies down, then answers a threat with its tail', async ({ page }) => {
  await mount(page, { tab: 'field3d', selected: 'stegosaurus' }, { reduced: true });
  const view = station(page); await ready(view); await press(view.getByRole('button', { name: 'Rest', exact: true }));
  await expect(view.locator('[data-rest-note]')).toBeVisible(); await expect(view).toContainText('Resting'); await page.waitForTimeout(500); await view.screenshot({ path: report + '/rest.png' });
  await press(view.locator('[data-task="defence"]')); const panel = view.locator('[data-dinolab-task="defence"]'); await expect(panel.locator('[data-defence-answer]')).toHaveCount(0);
  await press(panel.locator('[data-defence-pick="bite"]')); await expect(panel.locator('[data-defence-answer]')).toHaveAttribute('data-defence-answer', 'tail'); await expect(panel).toContainText('Allosaurus');
  await press(panel.locator('[data-defence-pick="tail"]')); await page.waitForTimeout(500); await view.screenshot({ path: report + '/strike.png' }); expect(await axe(page, '[data-dinolab-living]')).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(500); expect(await fits(page)).toBe(true);
  await press(view.locator('[data-task="defence"]')); await expect(panel).toHaveCount(0); expect(await errors(page)).toEqual([]);
});

test('lining up the legs finds the real ankle and compares two animals with a person', async ({ page }) => {
  await mount(page, { tab: 'compare', compareA: 'tyrannosaurus' });
  const view = theatre(page); await ready(view); await press(view.locator('[data-levers]')); const task = view.locator('[data-dinolab-task="levers"]'); await expect(task.locator('[data-lever-result]')).toHaveCount(0);
  await press(task.locator('[data-lever-joint="1"]')); await expect(task.locator('[role="status"]')).toContainText('knee'); await press(task.locator('[data-lever-joint="2"]')); await expect(task.locator('[role="status"]')).toContainText(/^Yes, joint 3/); await expect(task.locator('[data-lever-result] tbody tr')).toHaveCount(3);
  await task.screenshot({ path: report + '/levers.png' }); expect(await axe(page, '[data-dinolab-anatomy]')).toEqual([]);
  await press(task.locator('[data-lever-limb="arm"]')); await expect(task.locator('[data-lever-result]')).toHaveCount(0); await press(task.locator('[data-lever-joint="2"]')); await expect(task.locator('[role="status"]')).toContainText('wrist');
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(500); expect(await fits(page)).toBe(true);
  await press(view.locator('[data-bone-quiz]')); await expect(task).toHaveCount(0); expect(await errors(page)).toEqual([]);
});

const valley = (page) => page.locator('[data-dinolab-valley]');
const valleyReady = (page) => expect(valley(page)).toHaveAttribute('data-dinolab-valley', 'ready', { timeout: 120_000 });
const valleyFrames = (page) => valley(page).locator('.dinolab-living-stage canvas').evaluate((c: HTMLCanvasElement) => Number(c.getAttribute('data-frames') || 0));

test('the living valley runs, can be steered, and answers a fair test', async ({ page }) => {
  await mount(page, { tab: 'valley' });
  await valleyReady(page); const view = valley(page), hud = view.locator('[data-valley-hud]');
  const a = await valleyFrames(page); await expect.poll(() => valleyFrames(page), { timeout: 60_000 }).toBeGreaterThan(a + 5);
  await expect(hud).toContainText('Year 1, wet season'); await expect(hud).toContainText('Edmontosaurus');
  // Follow one animal and read what it needs.
  await view.locator('[data-valley-follow="0"]').click();
  await expect(view.locator('[data-valley-one]')).not.toHaveAttribute('data-valley-one', 'none'); await expect(view.locator('[data-valley-one]')).toContainText(/Food\d+%/);
  // Trials pause the valley. Leaving them early starts it again.
  const play = view.locator('[data-valley-play]'); await view.locator('[data-guess="less"]').click(); await view.locator('[data-valley-run]').click(); await expect(play).toHaveAttribute('data-valley-play', 'off');
  await view.locator('[data-valley-test="cool"]').click(); await expect(play).toHaveAttribute('data-valley-play', 'on');
  // Pause holds the clock; skipping moves it.
  await view.locator('[data-valley-play]').click(); await expect(view.locator('[data-valley-play]')).toHaveAttribute('data-valley-play', 'off');
  await view.locator('[data-valley-skip]').click(); await view.locator('[data-valley-skip]').click(); await expect(hud).toContainText('Year 2');
  await view.locator('[data-valley-table]').click(); await expect(view.getByRole('region', { name: 'Numbers for each half year' }).locator('tbody tr')).not.toHaveCount(0);
  // Without hunters the count drops to zero and stays there.
  await view.locator('[data-valley-nohunters]').click(); await expect(hud).toContainText('T. rex 0'); await view.locator('[data-valley-skip]').click(); await expect(hud).toContainText('T. rex 0');
  // Predict first, then run the trials.
  await expect(view.locator('[data-valley-run]')).toBeDisabled(); await view.locator('[data-valley-test="drought"]').click(); await view.locator('[data-guess="less"]').click(); await view.locator('[data-valley-run]').click();
  await expect(view.locator('[data-valley-verdict]')).toHaveAttribute('data-valley-verdict', 'less', { timeout: 150_000 }); await expect(view.locator('[data-valley-verdict]')).toContainText('matched');
  await expect(view.locator('[data-valley-pairs] tbody tr')).toHaveCount(8); await expect(view.locator('[data-valley-results]')).toContainText('8 of 8 trials');
  await view.screenshot({ path: report + '/valley.png' });
  expect(await axe(page, '.dinolab-root')).toEqual([]); expect(await fits(page)).toBe(true); expect(await errors(page)).toEqual([]);
});

test('Ecosystems opens the matching living valley and frees its own scene', async ({ page }) => {
  await mount(page, { tab: 'ecosystem', ecoOpen: 'Morrison' }, { reduced: true });
  await page.locator('[data-ecoscene-valley="morrison"]').click(); await valleyReady(page); await expect(valley(page).locator('[data-valley-hud]')).toContainText('Stegosaurus');
  await expect(page.locator('[data-dinolab-ecoscene]')).toHaveCount(0); await expect(page.locator('canvas')).toHaveCount(1);
  await page.locator('#dinotab-compare').click(); await expect(valley(page)).toHaveCount(0); expect(await errors(page)).toEqual([]);
});

test('the living valley waits for the learner under reduced motion and fits a phone', async ({ page }) => {
  await mount(page, { tab: 'valley', valley: { place: 'gobi', lab: { 'hell.dark': { said: 'less', best: 'less', n: 8 } } } }, { reduced: true, width: 390, height: 844 });
  await valleyReady(page); const view = valley(page), hud = view.locator('[data-valley-hud]');
  await expect(hud).toContainText('Protoceratops'); await expect(view.locator('[data-valley-play]')).toHaveAttribute('data-valley-play', 'off'); await expect(view).toContainText('Your device asks for less motion');
  await page.waitForTimeout(1500); const a = await valleyFrames(page); await page.waitForTimeout(2500); expect(await valleyFrames(page) - a).toBeLessThan(4);
  // Everything works from the keyboard.
  await view.locator('[data-valley-skip]').focus(); await page.keyboard.press('Enter'); await expect(hud).toContainText('dry season');
  await view.locator('[data-valley-describe]').focus(); await page.keyboard.press('Enter'); await expect(view.getByRole('status').filter({ hasText: 'Plant cover' }).first()).toBeVisible();
  await view.locator('canvas').focus(); await page.keyboard.press('ArrowRight'); await expect(view.locator('[data-valley-results]')).toContainText('8 of 8 trials');
  expect(await fits(page)).toBe(true); await view.screenshot({ path: report + '/valley-phone.png' }); expect(await axe(page, '.dinolab-root')).toEqual([]);
  // Changing place rebuilds the cast; leaving frees the graphics context.
  await view.locator('[data-valley-place="park"]').click(); await expect(hud).toContainText('Corythosaurus', { timeout: 120_000 }); expect(await errors(page)).toEqual([]);
});
