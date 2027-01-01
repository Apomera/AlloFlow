import { test, expect, Page } from '@playwright/test';
import fs from 'node:fs';
import { GlHarness } from './helpers/stem_gl_harness';

const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_dinolab.js', toolId: 'dinoLab', width: 490, height: 800, appStyles: true });
test.describe.configure({ timeout: 240_000 });
test.use({ trace: 'off', video: 'off', viewport: { width: 490, height: 800 } });
test.beforeAll(async () => harness.start());
test.afterAll(async () => harness.stop());
test.afterEach(async ({ page }) => harness.destroy(page));

async function mount(page: Page, dinoLab: Record<string, unknown>, reducedMotion: 'reduce' | 'no-preference' = 'reduce') {
  await page.emulateMedia({ reducedMotion });
  await harness.mount(page, { dinoLab }, undefined, { expectCanvas: false });
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(reducedMotion === 'reduce');
  const css = fs.readFileSync('app_styles_module.js', 'utf8');
  const start = css.indexOf(':root, .theme-default {');
  await page.addStyleTag({ content: css.slice(start, css.indexOf('/* ─', css.indexOf('--allo-stem-button-border:#00ff00', start))) });
  await page.evaluate(() => {
    document.body.className = 'theme-default';
    document.getElementById('wrap')!.style.cssText = 'width:100%;height:auto;display:block';
  });
}

async function downloadText(page: Page) {
  const next = page.waitForEvent('download');
  await page.locator('[data-journal-action="download"]').press('Enter');
  const item = await next;
  expect(item.suggestedFilename()).toBe('dino-lab-field-notebook.txt');
  return fs.readFileSync(await item.path(), 'utf8');
}

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
}

async function openWithMap(page: Page, tab: string, reducedMotion: 'reduce' | 'no-preference' = 'reduce') {
  await mount(page, { tab: 'notes', field3dSelected: 'velociraptor', ecoOpen: 'Hell Creek' }, reducedMotion);
  await page.evaluate(() => { (window as any).StemLab.ensureThree = () => Promise.reject(new Error('No graphics device')); });
  await page.locator('#dino-section-picker').selectOption(tab);
}

test('guided survival works by keyboard and map, saves real outcomes, and hands the animal back', async ({ page }, info) => {
  await openWithMap(page, 'valley');
  await page.locator('#dino-play-start').press('Enter');
  const board = page.locator('#dino-pilot-board');
  const pilot = page.locator('[data-valley-pilot]');
  const button = (id: string) => pilot.locator('[data-pilot-action="' + id + '"]');
  const step = () => button('step').press('Enter');
  await expect(pilot).toHaveAttribute('data-valley-pilot', 'edmontosaurus');
  await expect(board).toBeFocused();
  await expect(pilot).toContainText('Paused');
  await expect(page.locator('[data-valley-lab]')).toHaveCount(0);
  await board.press('f');
  await step();
  await expect(pilot.locator('[data-pilot-goals]')).toHaveAttribute('data-pilot-goals', '1');
  await board.press('e');
  for (let i = 0; i < 17; i++) await step();
  await expect(pilot.locator('[data-pilot-goals]')).toHaveAttribute('data-pilot-goals', '2');
  await board.press('r');
  for (let i = 0; i < 6; i++) await step();
  // A hunter passes the river in this seeded round. Rest only counts after
  // four uninterrupted seconds outside its range.
  await expect(pilot).toContainText('Hunter nearby');
  await expect(pilot.locator('[data-pilot-goals]')).toHaveAttribute('data-pilot-goals', '2');
  for (let i = 0; i < 8; i++) await step();
  await expect(pilot.locator('[data-pilot-goals]')).toHaveAttribute('data-pilot-goals', '3');
  await expect(pilot).toContainText('All three goals met');
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  for (const [width, theme] of [[1050, 'theme-default'], [390, 'theme-dark'], [320, 'theme-contrast']] as const) {
    await page.setViewportSize({ width, height: 890 });
    await page.evaluate(t => { document.body.className = t; (window as any).__rerender(); }, theme);
    await fits(page);
    await pilot.screenshot({ path: info.outputPath('pilot-' + width + '.png') });
    const violations = await page.evaluate(async () => (await (window as any).axe.run('.dinolab-pilot', {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']
    })).violations.map((v: any) => [v.id, v.nodes[0].html, v.nodes[0].failureSummary]));
    expect(violations).toEqual([]);
  }
  await button('goals').press('Enter');
  await expect(pilot.locator('[data-pilot-goals]')).toHaveCount(0);
  await board.press('ArrowRight');
  await step();
  await board.click({ position: { x: 60, y: 90 } });
  await expect(pilot.locator('[data-pilot-status]')).toHaveAttribute('data-pilot-status', 'travel');
  await button('save').press('Enter');
  await expect(page.locator('#dino-reflect-round-1')).toBeFocused();
  await page.locator('#dino-reflect-round-1').fill('I drank at the river before resting.');
  const text = await downloadText(page);
  expect(text).toContain('Edmontosaurus · Hell Creek · Round 1');
  expect(text).toContain('Optional goals met · 3/3');
  expect(text).toMatch(/Food \([\d.]+ s\), Water \([\d.]+ s\), Safety \([\d.]+ s\)/);
  expect(text).toContain('I drank at the river before resting.');
  await page.locator('[data-journal-action="resume"]').press('Enter');
  await expect(pilot).toHaveAttribute('data-valley-pilot', 'edmontosaurus');
  await button('watch').press('Enter');
  await expect(board).toHaveCount(0);
  await expect(page.locator('#dino-play-start')).toBeFocused();
  await expect(page.locator('[data-valley-one]')).toContainText('Edmontosaurus');
  await page.locator('[data-valley-actor]').selectOption('2');
  await page.locator('#dino-play-start').press('Enter');
  await expect(pilot).toHaveAttribute('data-valley-pilot', 'tyrannosaurus');
  await expect(button('food')).toHaveText('Hunt or scavenge');
  await button('food').press('Enter');
  await step();
  await expect(pilot.locator('[data-pilot-status]')).toHaveAttribute('data-pilot-status', /stalk|chase/);
  await board.press('Space');
  await expect(button('pause')).toHaveText('Pause');
  await board.press('Escape');
  await expect(button('pause')).toHaveText('Start');
  await button('restart').press('Enter');
  await expect(pilot.locator('[data-pilot-goals]')).toHaveAttribute('data-pilot-goals', '0');
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test.describe('Touch controls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('a live round works without WebGL, pauses on blur and accepts touch steering and river taps', async ({ page }) => {
    await openWithMap(page, 'valley', 'no-preference');
    await page.locator('#dino-play-start').tap();
    const pilot = page.locator('[data-valley-pilot]');
    const button = (id: string) => pilot.locator('[data-pilot-action="' + id + '"]');
    const board = pilot.locator('#dino-pilot-board');
    await expect(pilot).toContainText('The 3D view is unavailable');
    await expect(button('pause')).toHaveText('Pause');
    await button('food').tap();
    await expect(pilot.locator('[data-pilot-goals]')).toHaveAttribute('data-pilot-goals', '1', { timeout: 30_000 });
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await expect(button('pause')).toHaveText('Start');
    await button('fast').tap();
    await expect(button('fast')).toHaveAttribute('aria-pressed', 'true');
    await button('ArrowRight').tap();
    await expect(pilot.locator('[data-pilot-status]')).toHaveAttribute('data-pilot-status', 'travel');
    await button('step').tap();
    await expect(pilot.locator('[data-pilot-status]')).toHaveAttribute('data-pilot-status', 'look');
    // Start must keep a queued move just as Step does.
    await button('ArrowUp').tap();
    await button('pause').tap();
    await expect(pilot.locator('[data-pilot-status]')).toHaveAttribute('data-pilot-status', 'travel');
    await expect(pilot.locator('[data-pilot-status]')).toHaveAttribute('data-pilot-status', 'look');
    await button('pause').tap();
    await board.tap({ position: { x: 70, y: 8 } });
    await expect(button('water')).toHaveAttribute('aria-pressed', 'true');
    await button('pause').tap();
    await expect(pilot).toContainText('Playing');
    await button('watch').tap();
    await expect(pilot).toHaveCount(0);
    await expect(page.locator('[data-valley-lab]')).toBeVisible();
    await fits(page);
    expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
  });
});

test('the fair test runs eight pairs and the notebook preserves the real prediction', async ({ page }) => {
  await openWithMap(page, 'valley');
  await page.locator('[data-valley-test="drought"]').press('Enter');
  await page.locator('[data-guess="less"]').press('Enter');
  const start = page.locator('#dino-play-start');
  await start.evaluate(b => {
    new MutationObserver(records => {
      if (records.some(r => r.attributeName === 'disabled')) b.setAttribute('data-saw-trial', 'true');
    }).observe(b, { attributes: true, attributeFilter: ['disabled'] });
  });
  await page.locator('[data-valley-run]').press('Enter');
  await expect(page.locator('[data-valley-pairs] tbody tr')).toHaveCount(8, { timeout: 125_000 });
  await expect(start).toHaveAttribute('data-saw-trial', 'true');
  await expect(start).toBeEnabled();
  await page.locator('[data-valley-notes]').press('Enter');
  await expect(page.locator('[data-journal-entry="hell.drought"]')).toContainText('My prediction · Fewer');
  await expect(page.locator('[data-journal-chart="trials"]')).toContainText('Fewer8/8');
  await page.locator('#dinotab-explore').press('Enter');
  await page.locator('[data-resume-journal]').press('Enter');
  await expect(page.locator('#dino-journal-picker')).toBeFocused();
  await page.locator('[data-journal-action="resume"]').press('Enter');
  await expect(page.locator('[data-valley-previous]')).toContainText('lower in 8 of 8');
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test('survival keeps the same animal and clock when switching between the map and real 3D', async ({ page }, info) => {
  await mount(page, { tab: 'valley', valleyStart: 'stegosaurus', valley: { place: 'morrison' } });
  const pilot = page.locator('[data-valley-pilot="stegosaurus"]');
  const button = (id: string) => pilot.locator('[data-pilot-action="' + id + '"]');
  const scene = pilot.locator('.dinolab-living-stage canvas');
  await expect(pilot).toContainText('Stegosaurus · Morrison');
  await expect(scene).toBeHidden();
  await button('water').press('Enter');
  await button('step').press('Enter');
  await button('camera').press('Enter');
  await expect(pilot).toHaveAttribute('data-dinolab-valley', 'ready', { timeout: 125_000 });
  await expect(scene).toBeVisible();
  await scene.scrollIntoViewIfNeeded();
  await expect.poll(() => scene.evaluate(c => Number(c.getAttribute('data-frames'))), { timeout: 45_000 }).toBeGreaterThan(0);
  await expect(pilot.locator('[data-on="true"][data-n]').first()).toContainText('Stegosaurus');
  const ground = pilot.locator('[data-pilot-ground]');
  const bounds = await ground.boundingBox();
  await ground.click({ position: { x: bounds!.width * .75, y: bounds!.height * .6 } });
  await expect(pilot.locator('[data-pilot-status]')).toHaveAttribute('data-pilot-status', 'travel');
  await button('step').press('Enter');
  await expect(pilot).toContainText('Paused · 2 s');
  await pilot.screenshot({ path: info.outputPath('survival-3d.png'), timeout: 60_000 });
  await button('camera').press('Enter');
  await expect(scene).toBeHidden();
  await expect(pilot).toContainText('Paused · 2 s');
  await button('step').press('Enter');
  await expect(pilot).toContainText('Paused · 3 s');
  await harness.unmount(page);
  expect(await harness.leakedAfterUnmount(page)).toEqual([]);
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test('the Ecosystems handoff works while WebGL is unavailable', async ({ page }) => {
  await openWithMap(page, 'ecosystem');
  const animal = page.locator('[data-eco3d]').first();
  const selected = await animal.getAttribute('data-eco3d');
  await animal.press('Enter');
  await page.getByRole('button', { name: 'Open in the Field Station', exact: true }).first().press('Enter');
  await expect(page.getByLabel('Choose species for 3D field station')).toHaveValue(selected!);
  await expect(page.locator('[data-dinolab-living]')).toHaveAttribute('data-dinolab-living', selected!);
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test('the journal explains, downloads and reopens saved work without a 3D renderer', async ({ page }, info) => {
  await mount(page, {
    tab: 'notes', notebookSpecies: 'tyrannosaurus',
    livingPrefs: { notes: { tyrannosaurus: ['tracks', 'teeth'], triceratops: ['plants'], mosasaurus: ['tracks'] } },
    notebook: { tyrannosaurus: { question: 'What did this animal eat?' } },
    modelComparisons: [{ a: 'velociraptor', b: 'chicken', view: { layer: 'half', region: 'arm', cutaway: 42 } }],
    valley: { place: 'hell', lab: { 'park.drought': { best: 'less', said: 'more', n: 6, count: { more: 1, same: 1, less: 6 } } } }
  });
  const journal = page.locator('[data-dino-journal]');
  await expect(journal).toHaveAttribute('data-dino-journal', '4');
  await expect(journal).toContainText('Read the teeth');
  await page.evaluate(() => { (window as any).StemLab.ensureThree = () => Promise.reject(new Error('No graphics device')); });
  await page.locator('#dino-journal-picker').selectOption('velociraptor-chicken-arm');
  await expect(journal).toContainText('Arm length ÷ leg length');
  await expect(journal.locator('[data-journal-chart="measurements"] > div')).toHaveCount(2);
  await journal.locator('textarea').fill('The forelimbs have a similar pattern.');
  await page.locator('#dino-journal-picker').selectOption('park.drought');
  await expect(journal).toContainText('lower in 6 of 8');
  await expect(journal.locator('[data-journal-chart="trials"]')).toContainText('Fewer6/8');
  await journal.locator('textarea').fill('My prediction differed in six trials.');
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  for (const [width, theme] of [[1050, 'theme-default'], [390, 'theme-dark'], [320, 'theme-contrast']] as const) {
    await page.setViewportSize({ width, height: 860 });
    await page.evaluate(t => { document.body.className = t; (window as any).__rerender(); }, theme);
    await fits(page);
    await journal.screenshot({ path: info.outputPath('notebook-' + width + '.png') });
    const violations = await page.evaluate(async () => (await (window as any).axe.run('.dinolab-journal', {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']
    })).violations.map((v: any) => [v.id, v.nodes[0].html, v.nodes[0].failureSummary]));
    expect(violations).toEqual([]);
  }
  const text = await downloadText(page);
  for (const phrase of ['What did this animal eat?', 'Measure its tracks', 'Read the teeth', 'Meet the plants', 'Velociraptor / Chicken', 'Half-body 42%', 'The forelimbs have a similar pattern.', 'Dinosaur Park', 'lower in 6 of 8', 'My prediction differed in six trials.']) {
    expect(text).toContain(phrase);
  }
  expect(text).not.toMatch(/Mosasaurus|undefined|NaN|\[object Object\]/);
  await journal.locator('[data-journal-action="resume"]').press('Enter');
  await expect(page.locator('[data-valley-lab]')).toHaveAttribute('data-valley-lab', 'drought');
  await expect(page.locator('[data-valley-place="park"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#dino-valley-lab')).toBeFocused();
  await expect(page.locator('[data-valley-previous]')).toContainText('lower in 6 of 8');
  await expect(page.locator('[data-guess="more"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-valley-notes]').press('Enter');
  await expect(journal.locator('textarea')).toBeFocused();
  await expect(journal.locator('textarea')).toHaveValue('My prediction differed in six trials.');
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test('a real Field Station cutaway survives a notebook visit and a change of animal', async ({ page }, info) => {
  await mount(page, { tab: 'field3d', field3dSelected: 'tyrannosaurus', field3dAutoRotate: false, field3dShowHuman: true, field3dShowEvidence: false, field3dOrientationDismissed: true });
  const station = page.locator('[data-dinolab-living]');
  await expect(station).toHaveAttribute('data-status', 'ready', { timeout: 120_000 });
  const canvas = station.locator('canvas.dinolab-3d-canvas');
  await canvas.press('5');
  await station.locator('[data-living-cutaway-organs]').press('Enter');
  await station.locator('[data-living-scale-prop="cat"]').press('Enter');
  await station.locator('[data-living-evidence-map]').press('Enter');
  await expect(station.locator('[data-dinolab-fossil-map-legend]')).toContainText('Brochu');
  await station.locator('[data-living-notebook]').press('Enter');
  await expect(page.locator('#dino-journal-entry')).toBeFocused();
  const text = await downloadText(page);
  expect(text).toContain('Half-body 50% + Organs');
  expect(text).toContain('House cat');
  expect(text).toContain('Brochu');
  await page.locator('[data-journal-action="resume"]').press('Enter');
  await expect(station).toHaveAttribute('data-status', 'ready', { timeout: 120_000 });
  const select = page.getByLabel('Choose species for 3D field station');
  await select.selectOption('triceratops');
  await expect(station).toHaveAttribute('data-dinolab-living', 'triceratops');
  await expect(station.locator('[data-living-layer="half"]')).toHaveAttribute('aria-pressed', 'false');
  await select.selectOption('tyrannosaurus');
  await expect(station).toHaveAttribute('data-status', 'ready', { timeout: 120_000 });
  await expect(station.locator('[data-living-layer="half"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(station.locator('[data-living-scale-prop="cat"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(station.locator('[data-living-cutaway-organs]')).toHaveAttribute('aria-pressed', 'true');
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => canvas.evaluate(c => Number(c.getAttribute('data-frames'))), { timeout: 30000 }).toBeGreaterThan(0);
  await canvas.screenshot({ path: info.outputPath('field.png') });
  await fits(page);
  await harness.unmount(page);
  expect(await harness.leakedAfterUnmount(page)).toEqual([]);
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test('Field Station reaches flight and swimming through the standard speed controls', async ({ page }, info) => {
  await mount(page, { tab: 'field3d', field3dSelected: 'pteranodon', field3dStage: 'habitat', field3dShowBody: true, field3dShowSkeleton: false,
    field3dBodyOpacity: 100, field3dShowHuman: false, field3dShowEvidence: false, field3dAutoRotate: false, field3dOrientationDismissed: true });
  const station = page.locator('[data-dinolab-living]');
  const ready = () => expect(station).toHaveAttribute('data-status', 'ready', { timeout: 120_000 });
  const canvas = station.locator('canvas.dinolab-3d-canvas');
  await ready();
  await canvas.screenshot({ path: info.outputPath('land.png') });
  await station.getByRole('button', { name: 'Soar', exact: true }).press('Enter');
  await canvas.scrollIntoViewIfNeeded();
  await expect(station.locator('[data-living-motion="soar"]')).toHaveCount(1, { timeout: 30_000 });
  await expect(station.locator('.dinolab-living-readouts')).toHaveCount(0);
  await canvas.screenshot({ path: info.outputPath('soar.png') });
  await station.getByRole('button', { name: 'Walk', exact: true }).press('Enter');
  await canvas.scrollIntoViewIfNeeded();
  await expect(station.locator('.dinolab-living-readouts')).toHaveCount(1, { timeout: 30_000 });
  await page.getByLabel('Choose species for 3D field station').selectOption('mosasaurus');
  await expect(station).toHaveAttribute('data-dinolab-living', 'mosasaurus');
  await ready();
  await station.getByRole('button', { name: 'Dismiss 3D viewer orientation tips' }).press('Enter');
  await expect(station.locator('[data-living-layer="skin"]')).toHaveAttribute('aria-pressed', 'true');
  await station.getByRole('button', { name: 'Swim faster', exact: true }).press('Enter');
  await canvas.scrollIntoViewIfNeeded();
  await expect(station.locator('[data-living-motion="swim"]')).toHaveCount(1);
  await expect(station.locator('.dinolab-living-readouts')).toHaveCount(0);
  await expect(station.getByRole('slider', { name: 'Animation speed' })).toHaveValue('100');
  await canvas.screenshot({ path: info.outputPath('swim.png') });
  await station.locator('[data-living-layer="xray"]').press('Enter');
  await canvas.scrollIntoViewIfNeeded();
  await canvas.screenshot({ path: info.outputPath('paddles.png') });
  await fits(page);
  await harness.unmount(page);
  expect(await harness.leakedAfterUnmount(page)).toEqual([]);
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test('Compare loads a new partner and restores the exact 3D region, layer and scale', async ({ page }, info) => {
  await mount(page, { tab: 'compare', compareA: 'velociraptor', compareB: 'triceratops' });
  const theatre = page.locator('[data-dinolab-anatomy]');
  const ready = () => expect(theatre).toHaveAttribute('data-status', 'ready ready', { timeout: 120_000 });
  await ready();
  await theatre.locator('[data-anatomy-region="arm"]').press('Enter');
  await theatre.getByRole('button', { name: 'True scale' }).press('Enter');
  await theatre.getByRole('button', { name: 'Use a living chicken' }).press('Enter');
  await expect(theatre).toHaveAttribute('data-dinolab-anatomy', 'velociraptor-chicken');
  await ready();
  await theatre.locator('[data-compare-cutaway]').press('ArrowRight');
  await theatre.getByRole('button', { name: '+ Organs' }).press('Enter');
  await theatre.locator('[data-compare-record]').press('Enter');
  const reflection = page.locator('.dinolab-journal textarea');
  await expect(reflection).toBeFocused();
  await reflection.fill('These arms have the same basic bones.');
  await page.locator('[data-journal-action="resume"]').press('Enter');
  await ready();
  await expect(theatre).toHaveAttribute('data-dinolab-anatomy', 'velociraptor-chicken');
  await expect(theatre.locator('[data-anatomy-region="arm"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(theatre.getByRole('button', { name: 'True scale' })).toHaveAttribute('aria-pressed', 'true');
  await expect(theatre.locator('[data-compare-cutaway]')).toHaveValue('2');
  await expect(theatre.getByRole('button', { name: '+ Organs' })).toHaveAttribute('aria-pressed', 'true');
  const canvas = theatre.locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => canvas.evaluate(c => Number(c.getAttribute('data-frames'))), { timeout: 30000 }).toBeGreaterThan(0);
  await canvas.screenshot({ path: info.outputPath('pair.png'), timeout: 60_000 });
  await fits(page);
  await harness.unmount(page);
  expect(await harness.leakedAfterUnmount(page)).toEqual([]);
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});
