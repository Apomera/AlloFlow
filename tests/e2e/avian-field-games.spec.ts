import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

test.use({ video: 'off', hasTouch: true });
test.describe.configure({ timeout: 180_000 });

function labSuite(id: 'birdLab' | 'raptorHunt') {
  const harness = new GlHarness({
    toolId: id, toolFile: 'stem_lab/stem_tool_' + id.toLowerCase() + '.js',
    preScripts: ['stem_lab/stem_lab_module.js'], layout: 'document',
    appStyles: true, width: 1280, height: 844,
  });
  test.beforeAll(async () => { await harness.start(); });
  test.afterEach(async ({ page }) => { await harness.destroy(page); });
  test.afterAll(async () => { await harness.stop(); });
  return async (page: Page, state: Record<string, unknown>, width = 390) => {
    await page.setViewportSize({ width, height: 844 });
    await harness.mount(page, { [id]: state }, undefined, { expectCanvas: false });
    await page.locator('#wrap').evaluate((node, toolId) => {
      node.style.width = '100%';
      node.setAttribute('data-stem-tool-shell', toolId);
    }, id);
  };
}

// A direct link adds a fixed, dismissible note outside the scroll region.
// Reproduce its footprint without depending on translated promotional copy.
async function embedTool(page: Page, headerHeight = 0) {
  await page.locator('#wrap').evaluate((node, top) => {
    const scroll = document.createElement('div');
    scroll.setAttribute('data-stem-scroll-region', 'true');
    scroll.style.cssText = 'position:fixed;inset:0;overflow:auto;padding:12px;box-sizing:border-box';
    scroll.style.top = top + 'px';
    document.body.appendChild(scroll);
    scroll.appendChild(node);
    const notice = document.createElement('div');
    notice.setAttribute('role', 'complementary');
    notice.style.cssText = 'position:fixed;bottom:16px;left:10px;right:10px;height:62px;z-index:40';
    const link = document.createElement('a');
    link.href = '/app/';
    notice.appendChild(link);
    document.body.appendChild(notice);
    scroll.scrollTop = scroll.scrollHeight;
  }, headerHeight);
}

async function directLinkNotice(page: Page, lastControl: Locator) {
  await embedTool(page);
  const note = page.getByRole('complementary');
  const control = await lastControl.boundingBox();
  const banner = await note.boundingBox();
  expect(control!.y + control!.height).toBeLessThan(banner!.y);
  return async () => {
    await note.evaluate(node => node.remove());
    await expect(page.locator('[data-stem-scroll-region]')).toHaveCSS('padding-bottom', '12px');
  };
}

async function fits(page: Page) {
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  )).toBeLessThanOrEqual(1);
}

async function saveText(page: Page, control: Locator, name: string) {
  const file = page.waitForEvent('download');
  await control.click();
  const download = await file;
  expect(download.suggestedFilename()).toBe(name);
  return readFile(await download.path(), 'utf8');
}

async function axeScan(page: Page) {
  await page.addScriptTag({ path: '../node_modules/axe-core/axe.min.js' });
  const violations = await page.evaluate(async () => {
    const res = await (window as any).axe.run('#wrap', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
    });
    return res.violations.map((v: any) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 3).map((n: any) => n.target.join(' ')),
    }));
  });
  expect(violations).toEqual([]);
}

test.describe('Bird Lab field investigations', () => {
  const mount = labSuite('birdLab');
  test('the completed count comes before the total in right-to-left habitats', async ({ page }) => {
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await mount(page, { view: 'detective', blSceneMotion: false }, 320);
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    const counts = page.locator('[data-bl-trail] span');
    await expect(counts).toHaveCount(5);
    await expect(page.locator('[data-bl-trail=forest]')).toHaveCSS('direction', 'rtl');
    await expect(counts.first()).toHaveText('0 / 4');
    for (const count of await counts.all()) await expect(count).toHaveCSS('direction', 'ltr');
    await fits(page);
  });

  test('the direct-link notice leaves the field entry reachable and the scan arrows remain readable', async ({ page }) => {
    await mount(page, { view: 'detective', blSceneMotion: false });
    const field = page.locator('[data-bl-field=forest]');
    const dismiss = await directLinkNotice(page, field);
    await field.tap();
    const previous = page.getByRole('button', { name: 'Previous scene lens' });
    const next = page.getByRole('button', { name: 'Next scene lens' });
    for (const arrow of [previous, next]) {
      await expect(arrow).toHaveCSS('color', 'rgb(255, 255, 255)');
      await expect(arrow).toHaveCSS('background-color', 'rgb(34, 79, 72)');
    }
    const name = page.locator('#birdlab-field-instructions strong');
    const first = await name.innerText();
    await next.tap();
    await expect(name).not.toHaveText(first);
    await previous.tap();
    await expect(name).toHaveText(first);
    await expect(previous).toHaveAttribute('aria-keyshortcuts', 'ArrowLeft');
    await expect(next).toHaveAttribute('aria-keyshortcuts', 'ArrowRight');
    const firstBird = page.locator('[data-birdlab-kind=bird]').first();
    await firstBird.focus();
    await page.keyboard.press('ArrowRight');
    await expect(name).not.toHaveText(first);
    await page.keyboard.press('ArrowLeft');
    await expect(name).toHaveText(first);
    await dismiss();
  });

  test('the notebook requires two distinct observations, identification and a diagnostic feature', async ({ page }) => {
    await mount(page, { view: 'menu', blSceneMotion: false });
    await page.locator('[data-bl-detective-launch=menu]').click();
    await fits(page);
    const pick = (what: string, id: string) => page.locator('[data-bl-' + what + '="' + id + '"]').click();
    const view = page.locator('[data-bl-detective]');
    await pick('observe', 'head');
    await pick('observe', 'head');
    await expect(page.locator('[data-bl-id]')).toHaveCount(0);
    await pick('observe', 'body');
    await expect(page.locator('[data-bl-id]')).toHaveCount(3);
    await pick('id', 'nuthatch');
    await pick('trail', 'marsh');
    await pick('trail', 'forest');
    await expect(page.locator('[data-bl-id=nuthatch]')).toHaveAttribute('data-revisit', 'true');
    await pick('id', 'chickadee');
    await pick('compare', 'head');
    await expect(page.locator('.bl-det-pair>[data-bl-pair-role=target]')).toHaveAttribute('data-bl-zoom', 'true');
    await pick('reason', 'shared');
    await expect(page.locator('[data-bl-file]')).toHaveCount(0);
    await expect(view).toContainText('Both birds fit that clue');
    await pick('reason', 'distinct');
    await expect(page.locator('.bl-det-pair>[data-bl-pair-role=target]')).toHaveAttribute('data-bl-solved', 'true');
    await page.locator('[data-bl-file]').click();
    for (const bird of ['nuthatch', 'vireo', 'pileated']) {
      await pick('observe', 'habit');
      await pick('observe', 'body');
      await pick('id', bird);
      await pick('reason', 'distinct');
      await page.locator('[data-bl-file]').click();
    }
    await expect(view).toHaveAttribute('data-bl-detective', 'book');
    await expect(view).toContainText('first try for 3 of 4');
    await expect(page.locator('[data-bl-mastery-strip] button')).toHaveCount(5);
    await expect(page.locator('[data-bl-mastery-strip] [data-complete=true]')).toHaveCount(1);
    const text = await saveText(page, page.getByRole('button', { name: 'Save notes (.txt)' }), 'bird-detective-forest.txt');
    expect(text).toContain('Red-eyed Vireo');
    expect(text).toContain('Black-capped Chickadee');
    await pick('find', 'vireo');
    await expect(page.locator('[data-bl-practice=vireo]')).toBeVisible();
    const bird = page.locator('[data-birdlab-kind=bird][data-birdlab-species=vireo]');
    await expect(bird).toHaveAttribute('data-birdlab-found', 'false');
    await bird.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    // Wait past the full hold period. A canceled observation must not be credited by a late timer.
    await page.waitForTimeout(1650);
    await expect(page.locator('[data-birdlab-sighting]')).toHaveCount(0);
    await bird.focus();
    await page.keyboard.press('Space');
    await expect(page.locator('[data-bl-transfer=vireo]')).toBeVisible({ timeout: 9000 });
    await page.locator('[data-bl-write]').click();
    await expect(page.locator('#birdlab-field-note-input')).toBeFocused();
    await page.locator('[data-bl-detective-launch=field]').click();
    await page.locator('[data-bl-replay]').click();
    await expect(view).toContainText('4 / 20 filed');
    await page.locator('[data-bl-previous] summary').click();
    await expect(page.locator('[data-bl-previous] pre')).toHaveText(text);
    await fits(page);
  });

  test('every habitat can be completed in names-only mode with no field sightings', async ({ page }) => {
    await mount(page, { view: 'detective', blSceneMotion: false }, 1280);
    await page.getByRole('checkbox', { name: /names only/ }).check();
    for (const [group, ids] of Object.entries({
      forest: ['chickadee', 'nuthatch', 'vireo', 'pileated'],
      marsh: ['kingfisher', 'greatBlueHeron', 'mallard', 'redwingBlackbird'],
      backyard: ['cardinal', 'bluejay', 'houseFinch', 'robin'],
      coast: ['puffin', 'eider', 'herringGull', 'baldEagle'],
      mountain: ['junco', 'towhee', 'raven', 'coopershawk'],
    })) {
      await page.locator('[data-bl-trail=' + group + ']').click();
      for (const id of ids) {
        await page.locator('[data-bl-observe=head]').click();
        await page.locator('[data-bl-observe=habit]').click();
        await expect(page.locator('[data-bl-id] svg')).toHaveCount(0);
        await page.locator('[data-bl-id="' + id + '"]').click();
        await expect(page.locator('[data-bl-reason]')).toHaveCount(3);
        await page.locator('[data-bl-reason=distinct]').click();
        await page.locator('[data-bl-file]').click();
      }
      await expect(page.locator('[data-bl-find]')).toHaveCount(4);
    }
    await expect(page.locator('[data-bl-detective]')).toContainText('All five habitats complete');
    await page.locator('[data-bl-field=mountain]').click();
    await expect(page.locator('[data-birdlab-found=true]')).toHaveCount(0);
    await expect(page.getByRole('tab', { name: /Mountain/ }).first()).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('tab', { name: /Mountain/ }).first().press('Home');
    await expect(page.getByRole('tab', { name: /Forest/ }).first()).toHaveAttribute('aria-selected', 'true');
    await page.locator('[data-bl-detective-launch=field]').click();
    await expect(page.locator('[data-bl-trail=forest]')).toHaveAttribute('aria-pressed', 'true');
    await fits(page);
  });

  test('reduced motion reframes a paused hawk in a single frame without moving the bird', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mount(page, { view: 'observatory3d' });
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    await page.waitForFunction(() => !!(document.querySelector('[data-birdlab-3d-canvas]') as any)?._birdlab3d);
    const samples = await page.locator('[data-birdlab-3d-canvas]').evaluate(async canvas => {
      const controller = (canvas as any)._birdlab3d;
      const frame = () => new Promise<number>(resolve => requestAnimationFrame(resolve));
      const sample = () => {
        const { camera, cameraPosition, cameraTarget, frames, paused, position, time } = controller.getState();
        return { camera, cameraPosition, cameraTarget, frames, paused, position, time };
      };
      controller.setCamera('orbit');
      controller.seek(14);
      await frame();
      const before = sample();
      controller.setCamera('wide');
      await frame();
      const first = sample();
      await frame();
      return { before, first, second: sample() };
    });
    expect(samples.first.frames).toBeGreaterThan(samples.before.frames);
    expect(samples.first.cameraPosition).not.toEqual(samples.before.cameraPosition);
    expect(samples.first).toMatchObject({ camera: 'wide', paused: true, time: 14, position: samples.before.position });
    expect(samples.second.cameraPosition).toEqual(samples.first.cameraPosition);
    expect(samples.second.cameraTarget).toEqual(samples.first.cameraTarget);
    expect(samples.second.position).toEqual(samples.before.position);
  });

  test('prediction evidence uses two actual model samples at each step', async ({ page }) => {
    await mount(page, { view: 'observatory3d' });
    await page.waitForFunction(() => !!(document.querySelector('[data-birdlab-3d-canvas]') as any)?._birdlab3d);
    await page.locator('.bl-launch-trial').click();
    const panel = page.locator('#bl-flight-test');
    const measurements: string[] = [];
    for (const [metric, end, right] of [['wingbeat', 2, 1], ['airspeed', 2, 0], ['altitude', 3, 1]] as const) {
      await expect(panel).toHaveAttribute('data-flight-test', metric);
      await page.locator('[data-flight-decision=predict-0]').click();
      await page.locator('[data-hawk-moment="1"]').click();
      await page.locator('[data-hawk-moment="1"]').click();
      await expect(panel.locator('[data-recorded=true]')).toHaveCount(1);
      await expect(page.locator('[data-flight-decision^="answer-"]')).toHaveCount(0);
      await page.locator('[data-hawk-moment="' + end + '"]').click();
      await expect(panel.locator('[data-recorded=true]')).toHaveCount(2);
      const value = await page.locator('[data-birdlab-3d-canvas]').evaluate(
        (canvas, m) => (canvas as any)._birdlab3d.getState()[m], metric);
      await expect(panel.locator('[data-flight-sample="' + end + '"]')).toContainText(value.toFixed(1));
      measurements.push(await panel.locator('[data-flight-sample="' + end + '"] strong').innerText());
      await page.locator('[data-flight-decision=answer-' + (1 - right) + ']').click();
      await expect(page.locator('[data-flight-next]')).toHaveCount(0);
      await page.locator('[data-flight-decision=answer-' + right + ']').click();
      await page.locator('[data-flight-next]').click();
    }
    // A second run starts with blank evidence. The completed records are still available.
    await expect(panel.locator('[data-recorded=true]')).toHaveCount(0);
    await panel.locator('[data-flight-log="3"] summary').click();
    const log = await saveText(page, panel.locator('[data-flight-download]'), 'birdlab-field-notes.txt');
    expect(log).toContain('Hawk flight observations');
    for (const value of measurements) expect(log).toContain(value);
    expect(log).toContain('Landing · 36.8 s');
    expect(log).toContain('What would you measure on a second flight?');
    await expect(panel.locator('[data-flight-log] li')).toHaveCount(3);
    await fits(page);
  });

  test('the embedded 3D observatory keeps the scene, timeline and walk controls above the direct-link notice', async ({ page }) => {
    await mount(page, { view: 'observatory3d' }, 360);
    await page.setViewportSize({ width: 360, height: 740 });
    await embedTool(page, 134);
    await page.waitForFunction(() => !!(document.querySelector('[data-birdlab-3d-canvas]') as any)?._birdlab3d);
    const stage = page.locator('.birdlab-3d-stage');
    const timeline = page.locator('.birdlab-3d-timeline');
    const notice = page.locator('[role=complementary]:has(> a[href="/app/"])');
    const aboveNotice = async (target: Locator) => {
      await expect.poll(() => target.evaluate(node => {
        const b = node.getBoundingClientRect();
        const note = document.querySelector('[role=complementary] > a[href="/app/"]')?.parentElement;
        const limit = note ? note.getBoundingClientRect().top : window.innerHeight;
        return b.height > 0 && b.bottom <= limit + 1;
      })).toBe(true);
    };
    for (const [width, height] of [[360, 740], [375, 667], [320, 568]] as const) {
      await page.setViewportSize({ width, height });
      await stage.evaluate(node => node.scrollIntoView({ block: 'start' }));
      await aboveNotice(stage);
      await aboveNotice(timeline);
      await fits(page);
    }
    // Opening a 3D study tool places it directly under the stage above the notice.
    await page.setViewportSize({ width: 360, height: 740 });
    await page.locator('[data-birdlab-course-toggle]').click();
    const courseStudy = page.locator('.birdlab-course-study');
    await expect(courseStudy).toBeVisible();
    await stage.evaluate(node => node.scrollIntoView({ block: 'start' }));
    const studyStageBox = (await stage.boundingBox())!;
    const studyTitleBox = (await courseStudy.locator('h2').boundingBox())!;
    expect(studyTitleBox.y).toBeGreaterThanOrEqual(studyStageBox.y + studyStageBox.height - 1);
    expect(studyTitleBox.y + studyTitleBox.height).toBeLessThanOrEqual((await notice.boundingBox())!.y + 1);
    await page.locator('[data-birdlab-course-toggle]').click();
    await expect(courseStudy).toHaveCount(0);
    // Switch to Free roam: walk controls sit directly under the stage and above the notice.
    await page.getByRole('button', { name: 'Free roam' }).click();
    const walk = page.locator('.birdlab-3d-walk-controls');
    await stage.evaluate(node => node.scrollIntoView({ block: 'start' }));
    await aboveNotice(stage);
    await aboveNotice(walk);
    const forward = walk.getByRole('button', { name: 'Walk forward' });
    expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await walk.boundingBox())!.y).toBeGreaterThanOrEqual((await stage.boundingBox())!.y + (await stage.boundingBox())!.height - 1);
    // Dismissing the notice expands the embedded 3D canvas height cleanly.
    await page.setViewportSize({ width: 360, height: 740 });
    await stage.evaluate(node => node.scrollIntoView({ block: 'start' }));
    const canvasBefore = (await page.locator('[data-birdlab-3d-canvas]').boundingBox())!.height;
    await notice.evaluate(node => node.remove());
    await expect.poll(async () => (await page.locator('[data-birdlab-3d-canvas]').boundingBox())!.height).toBeGreaterThan(canvasBefore);
  });

  test('axe audit passes on Habitat Atlas, Bird Detective comparison, mastery strip, and embedded 3D observatory', async ({ page }) => {
    await mount(page, { view: 'menu', activeHabitat: 'forest' }, 360);
    const atlasCall = page.locator('[data-bl-atlas-call=chickadee]');
    await expect(atlasCall).toHaveAttribute('aria-pressed', 'false');
    await atlasCall.click();
    await expect(atlasCall).toHaveAttribute('aria-pressed', 'true');
    // Switching residents stops any active call and resets the specimen toggle cleanly.
    await page.locator('[data-birdlab-atlas-pin=nuthatch]').click();
    await expect(page.locator('#birdlab-atlas-specimen')).toHaveAttribute('data-birdlab-atlas-specimen', 'nuthatch');
    await page.locator('[data-birdlab-atlas-pin=chickadee]').click();
    await expect(atlasCall).toHaveAttribute('aria-pressed', 'false');
    await axeScan(page);
    await mount(page, { view: 'detective', blSceneMotion: false }, 360);
    await page.locator('[data-bl-observe=head]').click();
    await page.locator('[data-bl-observe=body]').click();
    await page.locator('[data-bl-id=chickadee]').click();
    await page.locator('[data-bl-compare=head]').click();
    await axeScan(page);
    await page.locator('[data-bl-reason=distinct]').click();
    await axeScan(page);
    await page.locator('[data-bl-file]').click();
    for (const bird of ['nuthatch', 'vireo', 'pileated']) {
      await page.locator('[data-bl-observe=habit]').click();
      await page.locator('[data-bl-observe=body]').click();
      await page.locator('[data-bl-id="' + bird + '"]').click();
      await page.locator('[data-bl-reason=distinct]').click();
      await page.locator('[data-bl-file]').click();
    }
    await expect(page.locator('[data-bl-mastery-strip]')).toBeVisible();
    await axeScan(page);
    await mount(page, { view: 'observatory3d' }, 360);
    await page.setViewportSize({ width: 360, height: 740 });
    await embedTool(page, 134);
    await page.waitForFunction(() => !!(document.querySelector('[data-birdlab-3d-canvas]') as any)?._birdlab3d);
    await axeScan(page);
    await page.getByRole('button', { name: 'Free roam' }).click();
    await expect(page.locator('.birdlab-3d-walk-controls')).toBeVisible();
    await axeScan(page);
  });
});

test.describe('Raptor Lab flight investigations', () => {
  const mount = labSuite('raptorHunt');
  test('Arabic guidance keeps the distance axis and the ring interval in ascending order', async ({ page }) => {
    await mount(page, { activeSection: 'flight', ridgeOpen: true }, 320);
    const labels = JSON.parse(await readFile('lang/stem/arabic.p12.js', 'utf8')).stem.raptorhunt;
    await page.evaluate((strings: Record<string, string>) => {
      const host = window as typeof window & {
        __ctx: { t: (key: string, fallback: string) => string };
        __rerender: () => void;
      };
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
      host.__ctx.t = (key, fallback) => strings[key.replace(/^stem\.raptorhunt\./, '')] || fallback;
      host.__rerender();
    }, labels);
    await expect(page.locator('#rh-ridge-title')).toHaveText(labels.ridge_title);
    await expect(page.locator('.rh-ridge-chart text').first()).toHaveCSS('direction', 'ltr');
    const rings = page.locator('.rh-ridge-metrics strong').filter({ hasText: '0 / 4' });
    await expect(rings).toHaveCSS('direction', 'ltr');
    const target = page.locator('.rh-ridge-plan h3');
    await expect(target).toContainText(labels.ridge_target);
    // Check the visual order too. Reading textContent alone misses bidi reordering.
    const positions = await target.evaluate(node => {
      const measure = node.lastChild!;
      return ['46', '54', 'm'].map(label => {
        const start = measure.textContent!.indexOf(label);
        const range = document.createRange();
        range.setStart(measure, start);
        range.setEnd(measure, start + label.length);
        return range.getBoundingClientRect().left;
      });
    });
    expect(positions[0]).toBeLessThan(positions[1]);
    expect(positions[1]).toBeLessThan(positions[2]);
    await fits(page);
  });

  test('the direct-link notice leaves the flight log reachable', async ({ page }) => {
    await mount(page, {
      activeSection: 'flight', ridgeOpen: true,
      ridgeGame: { course: 'pine', compare: true, flights: { pine: ['glide', 'circle', 'glide', 'glide', 'glide'] } },
    }, 320);
    const log = page.locator('.rh-ridge-log summary');
    const dismiss = await directLinkNotice(page, log);
    await log.tap();
    await expect(page.locator('[data-ridge-download]')).toBeVisible();
    await dismiss();
  });

  test('a keyboard prediction opens the matching investigation and brings it into focus', async ({ page }) => {
    await mount(page, { activeSection: 'hub' }, 390);
    for (const id of ['stoop', 'talons', 'silent', 'fieldid', 'flight']) {
      const review = page.locator('[data-rh-review=' + id + ']');
      await review.locator('summary').press('Enter');
      await expect(review.locator('p')).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(review.locator('button')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.locator('#rh-panel-' + id)).toBeVisible();
      await expect(page.locator(id === 'flight' ? '.rh-ridge-head' : '#rh-active-section-title')).toBeFocused();
      if (id === 'stoop') {
        const drag = page.getByRole('slider', { name: 'Drag coefficient', exact: true });
        const reading = page.getByRole('meter', { name: /Kinetic energy at the modeled terminal speed/ });
        const measure = async (coefficient: string) => {
          await drag.fill(coefficient);
          await expect(drag).toHaveValue(coefficient);
          return Number.parseFloat((await reading.getAttribute('aria-valuetext'))!);
        };
        const before = await measure('0.4');
        const after = await measure('0.1');
        expect(after / before).toBeCloseTo(4, 2);
      }
      await page.getByRole('button', { name: 'Go to Hub' }).click();
    }
  });

  test('recovery observations keep the same year, units and values when the scale changes', async ({ page }) => {
    await mount(page, { activeSection: 'hub' }, 320);
    const question = page.locator('[data-rh-review=recoveries]');
    await question.locator('summary').click();
    await question.locator('button').click();
    const plot = page.locator('[data-recovery-series=baldEagle]');
    const chart = plot.getByRole('img');
    await expect(chart).toHaveAccessibleName(/Nesting pairs.*log scale.*1963: 417.*2020: 71,400/);
    const ticks = plot.locator('.rh-survey-rule span');
    await expect(ticks).toHaveCount(3);
    expect(await ticks.evaluateAll(nodes => nodes.every(node =>
      node.getBoundingClientRect().height <= Math.ceil(parseFloat(getComputedStyle(node).lineHeight))
    ))).toBe(true);
    await expect(plot.locator('[data-recovery-ratio]')).toHaveAttribute('data-recovery-ratio', '171×');
    await plot.getByRole('button', { name: 'Previous observation' }).click();
    await expect(plot.getByRole('status')).toContainText('2007 · 9,789');
    await expect(plot.locator('[data-recovery-ratio]')).toHaveAttribute('data-recovery-ratio', '23.5×');
    const y = () => plot.locator('[data-current=true]').evaluate(el => (el as HTMLElement).style.top);
    const position = await y();
    await plot.getByRole('checkbox').check();
    expect(await y()).not.toBe(position);
    await expect(chart).toHaveAccessibleName(/linear scale.*2007: 9,789/);
    await expect(plot.getByRole('status')).toContainText('2007 · 9,789');
    await expect(page.locator('[data-recovery-series=peregrine]')).toHaveAttribute('data-scale', 'log');
    await plot.locator('summary').click();
    await plot.getByRole('combobox').selectOption({ label: '1963' });
    await expect(plot.getByRole('button', { name: 'Previous observation' })).toBeDisabled();
    await expect(plot.locator('details p')).toContainText('417');
    const data = page.locator('[data-recovery-series=baldEagle] + .rh-traj-data');
    await data.locator('summary').click();
    await expect(data.locator('thead')).toContainText('Nesting pairs');
    await expect(data.locator('tbody tr').last()).toContainText('71,400');
    await fits(page);
  });

  test('Ridge Run supports retries, saves evidence and bridges to thermal flight without auto-launching', async ({ page }) => {
    await mount(page, { activeSection: 'hub', selectedSpecies: 'redTail' }, 320);
    const ridge = page.locator('[data-ridge-state]');
    const fly = (id: string) => page.locator('[data-ridge-move=' + id + ']').click();
    const route = (id: string) => page.locator('[data-ridge-route=' + id + ']');
    await page.locator('[data-ridge-launch=hub]').click();
    await expect(page.locator('[data-raptor-canvas]')).toHaveCount(0);
    await expect(page.locator('[data-ridge-move=circle]')).toBeDisabled();
    await ridge.getByRole('checkbox', { name: /Preview heights/ }).check();
    await expect(page.locator('[data-ridge-move=glide]')).toContainText('50 m');
    await page.locator('[data-ridge-move=glide]').focus();
    await expect(page.locator('[data-ridge-preview-move=glide]')).toHaveAttribute('data-ridge-preview-active', 'true');
    await expect(page.locator('[data-ridge-preview-move=glide] text')).toHaveText('50 m');
    await expect(page.locator('[data-ridge-move=glide]')).toHaveAttribute('aria-keyshortcuts', '1');
    await page.keyboard.press('1');
    await expect(page.locator('[data-ridge-height]')).toHaveText('50 m');
    await page.keyboard.press('u');
    await expect(page.locator('[data-ridge-height]')).toHaveText('60 m');
    await fits(page);
    await fly('glide');
    await expect(page.locator('[data-ridge-preview-move=circle]')).toHaveCount(1);
    await fly('glide');
    await expect(ridge).toHaveAttribute('data-ridge-state', 'blocked');
    await fly('undo');
    await expect(page.locator('[data-ridge-height]')).toHaveText('50 m');
    await route('pass').click();
    await expect(page.locator('[data-ridge-wind-cue=tail]')).toBeVisible();
    await route('pine').click();
    await expect(page.locator('[data-ridge-height]')).toHaveText('50 m');
    await fly('reset');
    const routes: [string, string, number, number][] = [
      ['pine', 'glide circle glide glide glide', 4, 1],
      ['pass', 'glide circle glide flap circle glide glide', 5, 0],
      ['coast', 'glide glide circle glide glide glide flap', 6, 2],
      ['dusk', 'glide circle glide flap glide circle glide glide', 6, 0],
    ];
    for (const [id, actions, rings, answer] of routes) {
      await route(id).click();
      for (const action of actions.split(' ')) await fly(action);
      await expect(ridge).toHaveAttribute('data-ridge-state', 'arrived');
      const wrong = page.locator('[data-ridge-answer="' + (answer + 1) % 3 + '"]');
      await wrong.click();
      await expect(wrong).toHaveAttribute('data-retry', 'true');
      await expect(ridge).not.toContainText('Flight explained');
      await page.locator('[data-ridge-answer="' + answer + '"]').click();
      await expect(ridge).toContainText('Flight explained');
      await expect(route(id)).toContainText(rings + '/' + rings);
      if (id === 'pine') {
        // After an answer this action can appear directly beneath the pointer.
        const advance = ridge.getByRole('button', { name: /Next course/ });
        await advance.hover();
        await expect(advance).toHaveCSS('background-color', 'rgb(244, 219, 150)');
        await expect(advance).toHaveCSS('color', 'rgb(20, 37, 49)');
      }
      await fits(page);
    }
    await ridge.getByRole('checkbox', { name: /Compare my moves/ }).check();
    await expect(page.locator('.rh-ridge-compare')).toContainText('no horizontal wind');
    const testWind = page.locator('.rh-wind-test');
    await testWind.locator('[data-test-wind="3"]').click();
    await expect(testWind).toContainText('Headwind 4 m/s · 15 s · 53 m');
    await expect(testWind).toContainText('Tailwind 3 m/s · 8 s · 60 m');
    await testWind.locator('select').selectOption('2');
    await expect(testWind).toContainText('Leg 3 · Power flight from 51 m');
    await expect(testWind).toContainText('Tailwind 3 m/s · 8 s · 59 m');
    await expect(ridge.locator('[data-ridge-height]')).toHaveText('53 m');
    await fits(page);
    await page.locator('.rh-ridge-log summary').click();
    const text = await saveText(page, page.locator('[data-ridge-download]'), 'ridge-run-dusk.txt');
    expect(text).toContain('Dusk Crossing');
    expect(text).toContain('no horizontal wind');
    expect(text).toContain('Leg 6');
    expect(text).toContain('What would change if the last headwind');
    expect(text).toContain('Horizontal wind alone supplies no climb here.');
    expect(text).toContain('Tailwind 3 m/s · 8 s · 59 m');
    await page.locator('.rh-ridge-head button').click();
    await page.locator('[data-ridge-launch=flight]').click();
    await expect(ridge).toContainText('Flight explained');
    await page.getByRole('button', { name: /Ride the Thermal in 3D/ }).click();
    await expect(page.locator('.rh-mode-card input:checked')).toHaveValue('thermalKettle');
    await expect(page.locator('[data-raptor-species-select]')).toHaveValue('broadWinged');
    await expect(page.locator('[data-raptor-canvas]')).toHaveCount(0);
  });

  test('a stopped wind test respects the slope, and an old launch cannot replace the thermal setup', async ({ page }) => {
    await mount(page, {
      activeSection: 'flight', ridgeOpen: true,
      flightSession: { missionId: 'open', speciesId: 'peregrine' },
      ridgeGame: { course: 'pine', compare: true, flights: { pine: ['glide', 'glide'] } },
    }, 320);
    const wind = page.locator('.rh-wind-test');
    await expect(wind).toContainText('Stopped after');
    await wind.locator('[data-test-wind="-4"]').click();
    await expect(wind).toContainText('the full 120 m takes 15 s');
    await expect(wind).toContainText('stops this crossing early');
    await page.locator('[data-ridge-move=undo]').click();
    await expect(wind).toContainText('Leg 1 · Glide from 60 m');
    await expect(wind).not.toContainText('Stopped after');
    for (const action of ['circle', 'glide', 'glide', 'glide']) {
      await page.locator('[data-ridge-move=' + action + ']').click();
    }
    await page.locator('[data-ridge-answer="1"]').click();
    await page.getByRole('button', { name: /Ride the Thermal in 3D/ }).click();
    await expect(page.locator('.rh-mode-card input:checked')).toHaveValue('thermalKettle');
    await expect(page.locator('[data-raptor-start-flight]')).toBeFocused();
    await expect(page.locator('[data-raptor-canvas]')).toHaveCount(0);
  });

  test('the app header and direct-link notice leave flight controls within reach', async ({ page }) => {
    await mount(page, { activeSection: 'hunt', selectedSpecies: 'peregrine', activeMission: 'open', graphicsQuality: 'low' });
    await embedTool(page, 134);
    await page.locator('[data-raptor-start-flight]').click();
    const canvas = page.locator('[data-raptor-canvas]');
    const pause = page.getByRole('button', { name: 'Pause flight', exact: true });
    const strike = page.locator('.rh-flight-btn-strike');
    const lesson = page.locator('[data-raptor-flight-tutorial]');
    const skip = lesson.getByRole('button', { name: 'Skip' });
    const inReach = async (button: Locator) => {
      await expect.poll(() => button.evaluate(node => {
        const b = node.getBoundingClientRect();
        const note = document.querySelector('[role=complementary]');
        const limit = note ? note.getBoundingClientRect().top : window.innerHeight;
        const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return b.height >= 44 && b.bottom <= limit && node.contains(hit);
      })).toBe(true);
    };
    await expect(canvas).toBeFocused({ timeout: 60000 });
    await inReach(pause);
    await inReach(strike);
    await inReach(skip);
    await expect(lesson).toHaveAttribute('data-raptor-flight-tutorial', 'steer');
    const pauseYBeforeStep = (await pause.boundingBox())!.y;
    expect((await lesson.boundingBox())!.y).toBeGreaterThanOrEqual(pauseYBeforeStep + 43);
    // Advancing a step keeps primary flight controls stationary.
    await canvas.press('a');
    await expect(lesson).toHaveAttribute('data-raptor-flight-tutorial', 'altitude', { timeout: 15000 });
    expect(Math.abs((await pause.boundingBox())!.y - pauseYBeforeStep)).toBeLessThanOrEqual(1);
    // Short phones: 360x740 and 375x667 keep controls and lesson actions above the notice.
    for (const [width, height] of [[360, 740], [375, 667]] as const) {
      await page.setViewportSize({ width, height });
      await canvas.evaluate(node => node.scrollIntoView({ block: 'start' }));
      await inReach(pause);
      await inReach(strike);
      await inReach(skip);
      await fits(page);
    }
    await pause.tap();
    const resume = page.getByRole('button', { name: 'Resume flight', exact: true });
    await inReach(resume);
    // Shortest phone (320x568): controls stay above the notice, including after Skip.
    await page.setViewportSize({ width: 320, height: 568 });
    await canvas.evaluate(node => node.scrollIntoView({ block: 'start' }));
    await inReach(resume);
    await inReach(strike);
    const pauseCardBox = (await page.locator('.rh-flight-pause-card').boundingBox())!;
    const stageBox320 = (await canvas.boundingBox())!;
    expect(pauseCardBox.y + pauseCardBox.height).toBeLessThanOrEqual(stageBox320.y + stageBox320.height + 1);
    const notice = page.locator('[role=complementary]:has(> a[href="/app/"])');
    const titleBox = (await lesson.locator('.rh-flight-coach-title').boundingBox())!;
    const noteTop320 = (await notice.boundingBox())!.y;
    expect(titleBox.y).toBeLessThan(noteTop320);
    await fits(page);
    await resume.tap();
    await inReach(pause);
    await skip.scrollIntoViewIfNeeded();
    await inReach(skip);
    await skip.tap();
    await expect(lesson).toHaveCount(0);
    await canvas.evaluate(node => node.scrollIntoView({ block: 'start' }));
    await inReach(pause);
    await inReach(strike);
    // Study this moment stays contained above the notice even on 320x568.
    await page.locator('[data-raptor-study-button]').click();
    const studyStage = page.locator('[data-raptor-flight-stage][data-raptor-study=true]');
    await expect(studyStage).toBeVisible();
    await studyStage.evaluate(node => node.scrollIntoView({ block: 'start' }));
    await expect.poll(() => studyStage.evaluate(node => {
      const b = node.getBoundingClientRect();
      const note = document.querySelector('[role=complementary] > a[href="/app/"]')?.parentElement;
      return note ? b.bottom <= note.getBoundingClientRect().top + 1 : true;
    })).toBe(true);
    await studyStage.locator('.rh-study-close').click();
    await expect(studyStage).toHaveCount(0);
    // Inspect flight path opens directly beneath the compact stage above the notice.
    await page.locator('[data-raptor-path-button]').click();
    const pathPanel = page.locator('[data-raptor-flight-path]');
    await expect(pathPanel).toBeVisible();
    await canvas.evaluate(node => node.scrollIntoView({ block: 'start' }));
    const pathStageBox = (await canvas.boundingBox())!;
    const pathHeadBox = (await pathPanel.locator('.rh-path-head').boundingBox())!;
    expect(pathHeadBox.y).toBeGreaterThanOrEqual(pathStageBox.y + pathStageBox.height - 1);
    expect(pathHeadBox.y + pathHeadBox.height).toBeLessThanOrEqual((await notice.boundingBox())!.y + 1);
    await pathPanel.locator('.rh-path-head button').click();
    await expect(pathPanel).toBeHidden();
    // Dismissing the notice expands available room cleanly.
    await page.setViewportSize({ width: 390, height: 844 });
    await canvas.evaluate(node => node.scrollIntoView({ block: 'start' }));
    const stageBeforeDismiss = (await canvas.boundingBox())!.height;
    await notice.evaluate(node => node.remove());
    await expect.poll(async () => (await canvas.boundingBox())!.height).toBeGreaterThan(stageBeforeDismiss);
    await inReach(resume);
    await inReach(strike);
  });

  test('flight school stays outside the phone scene and requires fresh input when revisiting', async ({ page }) => {
    await mount(page, { activeSection: 'hunt', selectedSpecies: 'peregrine', activeMission: 'open', graphicsQuality: 'low' });
    await page.locator('[data-raptor-start-flight]').click();
    const canvas = page.locator('[data-raptor-canvas]');
    const school = page.locator('[data-raptor-flight-tutorial]');
    const step = (id: string) => expect(school).toHaveAttribute('data-raptor-flight-tutorial', id, { timeout: 15000 });
    await expect(canvas).toBeFocused({ timeout: 60000 });
    await step('steer');
    const box = (await canvas.boundingBox())!;
    expect((await school.boundingBox())!.y).toBeGreaterThanOrEqual(box.y + box.height - 1);
    await expect(page.getByRole('button', { name: 'Pause flight', exact: true })).toBeInViewport({ ratio: .98 });
    await canvas.press('Space');
    await canvas.press('a');
    await step('altitude');
    await school.getByRole('button', { name: 'Back' }).click();
    await step('steer');
    await canvas.press('d');
    await step('altitude');
    await canvas.press('Space');
    await step('acuity');
    await school.locator('[data-school-choice=zoom]').click();
    await step('target');
    await school.getByRole('button', { name: 'Back' }).click();
    await step('acuity');
    await school.getByRole('button', { name: 'Zoom out' }).click();
    await expect(school.getByRole('button', { name: 'Zoom in' })).toBeVisible();
    await step('acuity');
    await school.getByRole('button', { name: 'Zoom in' }).click();
    await step('target');
    await school.getByRole('button', { name: 'Skip' }).click();
    await expect(school).toHaveCount(0);
    await fits(page);
  });

  test('axe audit passes on Ridge Run previews and embedded Flight School controls', async ({ page }) => {
    await mount(page, { activeSection: 'flight', ridgeOpen: true }, 360);
    await page.locator('[data-ridge-route=pass]').click();
    await page.getByRole('checkbox', { name: /Preview heights/ }).check();
    await page.locator('[data-ridge-move=glide]').focus();
    await expect(page.locator('[data-ridge-wind-cue=tail]')).toBeVisible();
    await axeScan(page);
    await mount(page, { activeSection: 'hunt', selectedSpecies: 'peregrine', activeMission: 'open', graphicsQuality: 'low' }, 360);
    await page.setViewportSize({ width: 360, height: 740 });
    await embedTool(page, 134);
    await page.locator('[data-raptor-start-flight]').click();
    await expect(page.locator('[data-raptor-canvas]')).toBeFocused({ timeout: 60000 });
    await expect(page.locator('[data-raptor-flight-tutorial]')).toBeVisible();
    await axeScan(page);
  });
});
