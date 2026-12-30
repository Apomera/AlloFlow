import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

/**
 * Titration Lab — the burette parallax station. REAL WebGL smoke.
 *
 * The jsdom suite (titration_graded_unknown) pins the model: the mL of error a
 * given eye height causes, the seeded unknowns, the endpoint ladder, the grading.
 * It also pins the accessible side elevation, because jsdom has no WebGL and so
 * every one of those tests exercises the FALLBACK path.
 *
 * What none of that can see is whether the 3D station ever draws at all, or
 * whether the eye-height slider actually moves the geometry. That second one is
 * the assertion that matters most here: the whole point of the station is that
 * the sight line visibly crosses the scale away from the meniscus. If the scene
 * were built once and never rebuilt, every screenshot would still look like a
 * perfectly good burette — it would simply have stopped teaching anything, and
 * no snapshot, gate, or jsdom test in the repo would notice.
 *
 * Loads the real host for window.StemLab.makeOrbitViewer. Order matters: the host
 * installs its registry behind `if (!window.StemLab)`, so a tool stub defined
 * first wins permanently and the viewer factory silently goes missing. That is
 * what preScripts (not extraScripts) is for — see specs 23 and 24.
 */

const harness = new GlHarness({
  toolFile: 'stem_lab/stem_tool_titration.js',
  toolId: 'titrationLab',
  preScripts: ['stem_lab/stem_lab_module.js'],
  width: 1000,
  height: 760,
  probes: `
    window.__hostShell = function () {
      return !!(window.StemLab && typeof window.StemLab.makeOrbitViewer === 'function');
    };
    window.__gl = function () {
      return window.__alloBuretteGL ? window.__alloBuretteGL.debug() : null;
    };
    window.__setEye = function (cm) { window.__ctx.update('titrationLab', 'gEyeCm', cm); };
    window.__rot = function () {
      return (window.__toolData.titrationLab || {}).gRot3d || null;
    };
    window.__key = function (k) {
      var el = document.querySelector('#wrap [role="img"][tabindex="0"]');
      if (!el) return false;
      el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      return true;
    };
  `,
});

test.describe.configure({ timeout: 150_000 });

test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });

// Past the mandatory safety walkthrough, in the graded mode, on a run whose
// unknown is fixed by its seed.
const seed = (extra: Record<string, unknown> = {}) => ({
  titrationLab: Object.assign(
    { safetyChecked: true, labTab: 'challenge', chMode: 'graded', gRun: 1, gVb: 10, gEyeCm: 0 },
    extra,
  ),
});

const BURETTE_SEL = '#wrap canvas[data-titration-burette-gl]';

/**
 * Bring a bay into the viewport and let the viewer catch up.
 *
 * makeOrbitViewer parks its render loop while a bay is offscreen (IntersectionObserver)
 * and consumes the queued push when it scrolls back — correct for the product, and a
 * trap for this spec. The harness box is 760 px tall and the burette station sits at
 * y ≈ 1250, so it is ALWAYS below the fold: the first build lands (the observer has not
 * fired yet), then the loop parks and every later push queues unprocessed.
 *
 * Screenshot-based tests never notice, because locator.screenshot() scrolls the element
 * into view for us. Tests that only read __gl() do notice, in the two worst ways:
 * 'the scene reports the meniscus and the sight-line crossing' read a stale crossY and
 * FAILED, and the texture-leak test below read the same stale scene twice and PASSED
 * VACUOUSLY — it compared a scene against itself and could never have caught the leak
 * it exists for.
 */
async function reveal(page: Page, selector = BURETTE_SEL) {
  await page.locator(selector).scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
}

test.describe('Titration Lab — burette parallax station on real WebGL', () => {
  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('the station builds a live GL context from the shared host shell', async ({ page }) => {
    await harness.mount(page, seed());

    expect(await page.evaluate(() => (window as any).__hostShell()),
      'host did not expose makeOrbitViewer — check preScripts ordering').toBe(true);

    const live = await page.evaluate(() => (window as any).__glLive());
    expect(live, 'no GL canvas in the burette station').not.toBeNull();
    expect(live.lost, 'GL context was lost').toBe(false);
    expect(live.box.w).toBeGreaterThan(100);

    const errors = await page.evaluate(() => (window as any).__events.errors);
    expect(errors, 'errors while building the burette').toEqual([]);
  });

  test('the scene reports the meniscus and the sight-line crossing', async ({ page }) => {
    await harness.mount(page, seed({ gEyeCm: 0 }));
    await reveal(page);
    const level = await page.evaluate(() => (window as any).__gl());
    expect(level.state).toBe('ready');
    // Eye level: the sight line meets the scale exactly at the meniscus.
    expect(Math.abs(level.crossY - level.meniscusY)).toBeLessThan(1e-6);

    await page.evaluate(() => (window as any).__setEye(15));
    await page.waitForTimeout(900);
    const high = await page.evaluate(() => (window as any).__gl());
    // Eye above -> the crossing rides ABOVE the meniscus, which on a burette
    // (numbers increasing downward) is what makes the reading come out low.
    expect(high.crossY).toBeGreaterThan(high.meniscusY);
  });

  // THE assertion this spec exists for.
  test('moving the eye rebuilds the geometry, it is not a cosmetic slider', async ({ page }) => {
    await harness.mount(page, seed({ gEyeCm: 0 }));
    const level = await page.locator('#wrap canvas[data-titration-burette-gl]').screenshot();

    await page.evaluate(() => (window as any).__setEye(18));
    await page.waitForTimeout(1200);
    const high = await page.locator('#wrap canvas[data-titration-burette-gl]').screenshot();

    expect(Buffer.compare(level, high),
      'raising the eye did not change the picture — the station is decorative').not.toBe(0);

    await page.evaluate(() => (window as any).__setEye(-18));
    await page.waitForTimeout(1200);
    const low = await page.locator('#wrap canvas[data-titration-burette-gl]').screenshot();

    expect(Buffer.compare(high, low),
      'above and below the meniscus render identically — the sign is lost').not.toBe(0);
  });

  // The caption used to say "drag to orbit" while the camera was pushed as a
  // constant, so the diagram could not actually be walked around at all.
  test('the camera really orbits, by keyboard as well as by drag', async ({ page }) => {
    await harness.mount(page, seed({ gEyeCm: 12 }));
    const sel = '#wrap canvas[data-titration-burette-gl]';
    const home = await page.locator(sel).screenshot();

    // Keyboard first: a mouse-only camera is a dead control for anyone who cannot use one.
    expect(await page.evaluate(() => (window as any).__key('ArrowRight')), 'no focusable 3D container').toBe(true);
    for (let i = 0; i < 5; i++) await page.evaluate(() => (window as any).__key('ArrowRight'));
    await page.waitForTimeout(1000);
    const turned = await page.locator(sel).screenshot();
    expect(Buffer.compare(home, turned), 'arrow keys did not move the camera').not.toBe(0);
    expect((await page.evaluate(() => (window as any).__rot())).rotY).toBeGreaterThan(34);

    // Drag.
    const box = (await page.locator(sel).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(900);
    const dragged = await page.locator(sel).screenshot();
    expect(Buffer.compare(turned, dragged), 'dragging did not move the camera').not.toBe(0);

    // 0 returns to the home view.
    await page.evaluate(() => (window as any).__key('0'));
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => (window as any).__rot())).toEqual({ rotY: 34, rotX: 6 });
  });

  // Every eye-height step rebuilds the scene. disposeGroup() upstream frees geometry
  // and material but not material.map, so the scale numbers would leak one texture
  // set per tick of the slider without the explicit dispose in buildBuretteScene.
  test('rebuilding for a new eye height does not leak label textures', async ({ page }) => {
    await harness.mount(page, seed({ gEyeCm: 0 }));
    await reveal(page);
    await page.waitForTimeout(700);
    const first = await page.evaluate(() => (window as any).__gl());
    expect(first.labelTextures, 'the scale is not numbered').toBeGreaterThan(3);

    for (let cm = 1; cm <= 16; cm++) {
      await page.evaluate((v) => (window as any).__setEye(v), cm);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(900);
    const after = await page.evaluate(() => (window as any).__gl());

    // Prove the scene actually rebuilt before comparing texture counts. Without this
    // the assertions below are satisfied by a scene that never changed, which is
    // exactly how this test passed while the render loop was parked offscreen.
    expect(after.crossY,
      'the eye moved but the scene did not rebuild — the leak check would be vacuous')
      .not.toBe(first.crossY);

    expect(after.labelTextures,
      `label textures grew ${first.labelTextures} -> ${after.labelTextures} across 16 rebuilds`)
      .toBeLessThanOrEqual(first.labelTextures + 2);
    expect(after.objects).toBeLessThanOrEqual(first.objects + 2);
  });

  test('the canvas is hidden from assistive tech, and the numbers are not', async ({ page }) => {
    await harness.mount(page, seed({ gEyeCm: 10 }));
    const canvasHidden = await page.evaluate(() => {
      const c = document.querySelector('#wrap canvas[data-titration-burette-gl]');
      return c ? c.getAttribute('aria-hidden') : null;
    });
    expect(canvasHidden, 'the GL canvas should be aria-hidden').toBe('true');

    // The reading and its cause stay in the DOM regardless of what WebGL did.
    const final = page.getByText('Final burette reading', { exact: true });
    await expect(final).toBeVisible();
    await expect(final.locator('..')).toContainText('9.83 mL');
    await expect(page.getByText(/Eye above the meniscus: this scale reading is low by 0\.167 mL/)).toBeVisible();
  });
});

/**
 * The Equipment tab's glassware bench. Same host shell, different scene.
 *
 * The claim this scene makes is quantitative — one millilitre stands 10.5 mm tall in a
 * burette bore and 0.3 mm in a beaker — so the assertions check that the six vessels
 * are actually built and that selecting a different one rebuilds the picture, rather
 * than that it merely looks like glassware.
 */
test.describe('Titration Lab — glassware bench on real WebGL', () => {
  const bench = (extra: Record<string, unknown> = {}) => ({
    titrationLab: Object.assign({ safetyChecked: true, labTab: 'equipment', benchSel: 'burette' }, extra),
  });
  const SEL = '#wrap canvas[data-titration-bench-gl]';

  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('builds all six vessels in a live context', async ({ page }) => {
    await harness.mount(page, bench());
    await reveal(page, SEL);
    await page.waitForTimeout(900);
    const dbg = await page.evaluate(() => (window as any).__alloBenchGL.debug());
    expect(dbg.state).toBe('ready');
    expect(dbg.contextLost).toBe(false);
    expect(dbg.vessels, 'not every vessel reached the bench').toBe(6);
    expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
  });

  test('choosing a different vessel rebuilds the bench', async ({ page }) => {
    await harness.mount(page, bench({ benchSel: 'burette' }));
    await page.waitForTimeout(900);
    const burette = await page.locator(SEL).screenshot();

    await page.evaluate(() => (window as any).__ctx.update('titrationLab', 'benchSel', 'beaker'));
    await page.waitForTimeout(1100);
    const beaker = await page.locator(SEL).screenshot();

    expect(Buffer.compare(burette, beaker),
      'selecting a different vessel changed nothing — the selector is cosmetic').not.toBe(0);
  });

  test('does not leak label textures as the selection changes', async ({ page }) => {
    await harness.mount(page, bench());
    // The bench currently straddles the fold (top ~868 of a 900 px viewport), so its
    // loop happens to keep running and this test happens to be meaningful. Do not
    // leave that to layout luck — see reveal() for what parked scenes do to a leak
    // check that reads the same numbers twice.
    await reveal(page, SEL);
    await page.waitForTimeout(800);
    const first = (await page.evaluate(() => (window as any).__alloBenchGL.debug())).labelTextures;
    expect(first).toBeGreaterThan(4);
    for (const id of ['pipette', 'volflask', 'cylinder', 'conical', 'beaker', 'burette',
                      'pipette', 'volflask', 'cylinder', 'conical']) {
      await page.evaluate((v) => (window as any).__ctx.update('titrationLab', 'benchSel', v), id);
      await page.waitForTimeout(70);
    }
    await page.waitForTimeout(900);
    const after = (await page.evaluate(() => (window as any).__alloBenchGL.debug())).labelTextures;
    expect(after, `label textures grew ${first} -> ${after} across 10 rebuilds`)
      .toBeLessThanOrEqual(first + 2);
  });

  test('the bench is keyboard-orbitable and describes itself', async ({ page }) => {
    await harness.mount(page, bench());
    await page.waitForTimeout(900);
    const home = await page.locator(SEL).screenshot();

    const label = await page.evaluate(() => {
      const el = document.querySelector('#wrap div[role="img"][tabindex="0"]');
      return el ? el.getAttribute('aria-label') : null;
    });
    expect(label, 'bench container is not focusable or not labelled').toBeTruthy();
    expect(label).toContain('one millilitre stands 10.5 millimetres tall');
    expect(label).toContain('one millilitre stands 0.3 millimetres tall');

    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => {
        const el = document.querySelector('#wrap div[role="img"][tabindex="0"]')!;
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      });
    }
    await page.waitForTimeout(1000);
    const turned = await page.locator(SEL).screenshot();
    expect(Buffer.compare(home, turned), 'arrow keys did not orbit the bench').not.toBe(0);
  });
});

test.describe('Titration Lab — live experiment', () => {
  test.afterEach(async ({ page }) => { await harness.destroy(page); });
  const rig = '#wrap canvas[data-titration-experiment-gl]';
  const experiment = { titrationLab: { safetyChecked: true, labTab: 'titrate', presetId: 'sa_sb', volumeAdded: 24.9 } };

  test('safety checks still gate the bench and remain reversible', async ({ page }) => {
    await harness.mount(page, { titrationLab: {} }, undefined, { expectCanvas: false });
    const gear = page.locator('button.titr-ppe');
    const steps = page.locator('.titr-steps button');
    await expect(gear).toHaveCount(4);
    await expect(steps).toHaveCount(4);
    await expect(steps.nth(1)).toBeDisabled();
    for (let i = 0; i < 4; i++) {
      const item = gear.nth(i);
      await expect(item).toHaveAccessibleDescription(/.+/);
      await expect(item.locator('.titr-ppe-mark')).toBeVisible();
      await expect(item.locator('.titr-ppe-mark')).toBeEmpty();
      await expect(item.locator('.titr-ppe-risk')).toBeVisible();
      await item.press('Space');
      await expect(item).toHaveAttribute('aria-pressed', 'true');
      await expect(item.locator('.titr-ppe-mark')).toHaveText('✔');
    }
    await expect(steps.nth(1)).toBeEnabled();
    await gear.last().press('Enter');
    await expect(gear.last().locator('.titr-ppe-mark')).toBeEmpty();
    await expect(gear.last().locator('.titr-ppe-risk')).toBeVisible();
    await expect(steps.nth(1)).toBeDisabled();
    await gear.last().click();
    await steps.nth(1).click();
    await expect(page.locator('#titration-safety-station-2')).toBeVisible();
    await expect(steps.last()).toBeDisabled();
    await expect(page.locator('[data-titration-instance="lab"]')).toHaveCount(0);
  });

  test('the phone map keeps its targets aligned and an unsuccessful drill offers both retry and entry', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 840 });
    await harness.mount(page, { titrationLab: { presetId: 'sa_sb' } }, undefined, { expectCanvas: false });
    await page.addStyleTag({ content: '#wrap{display:block;width:100%;height:auto}' });
    const steps = page.locator('.titr-steps button');
    for (const item of await page.locator('.titr-ppe').all()) await item.press('Space');
    await steps.nth(1).click();
    const pins = page.locator('[data-scan-target]');
    await expect(pins).toHaveCount(3);
    // In contrast mode the host paints buttons on hover. A map target
    // needs to leave the SVG beneath it visible in both states.
    await page.addScriptTag({ url: '/app_styles_module.js' });
    await page.evaluate(() => {
      const w = window as any;
      const styles = document.createElement('div');
      document.body.prepend(styles);
      const root = w.ReactDOM.createRoot(styles);
      w.ReactDOM.flushSync(() => root.render(w.React.createElement(w.AlloModules.AppStyles.AppStyles)));
      document.body.classList.add('theme-contrast');
      document.getElementById('wrap')!.setAttribute('data-stem-tool-shell', 'titrationLab');
    });
    for (const width of [320, 390, 830]) {
      await page.setViewportSize({ width, height: 840 });
      const aligned = await pins.evaluateAll(buttons => buttons.every((btn, i) => {
        const circle = btn.parentElement!.querySelectorAll('svg > g > circle')[i];
        const pin = circle.getBoundingClientRect(), rect = btn.getBoundingClientRect();
        return rect.width >= 44 && rect.height >= 44 && rect.left >= 0 && rect.right <= innerWidth &&
          Math.abs(rect.left + rect.width / 2 - pin.left - pin.width / 2) < 1 &&
          Math.abs(rect.top + rect.height / 2 - pin.top - pin.height / 2) < 1;
      }));
      expect(aligned, 'map targets at ' + width).toBe(true);
    }
    await page.setViewportSize({ width: 320, height: 840 });
    for (const pin of await pins.all()) {
      await expect(steps.nth(2)).toBeDisabled();
      await pin.hover();
      await expect(pin).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await pin.press('Enter');
      await expect(pin).toHaveAttribute('aria-pressed', 'true');
      await expect(pin).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    }
    await steps.nth(2).click();
    const cards = page.locator('#titration-safety-station-3 button[aria-pressed]');
    await expect(cards).toHaveCount(2);
    for (const card of await cards.all()) {
      await expect(steps.last()).toBeDisabled();
      await card.press('Space');
    }
    await steps.last().click();
    const begin = page.locator('#titration-drill-begin');
    const responses = page.getByRole('button', { name: /^Select response:/ });
    await begin.click();
    await responses.first().press('Enter');
    await expect(page.getByRole('button', { name: /^Continue.*Titration Lab/ })).toBeEnabled();
    await expect(page.getByRole('button', { name: /safety confirmed/i })).toHaveCount(0);
    await expect(steps.last()).toContainText('↻');
    await page.getByRole('button', { name: 'Retry drill' }).press('Enter');
    await expect(begin).toBeFocused();
    await begin.click();
    await responses.nth(1).press('Enter');
    await expect(steps.last()).toContainText('✔');
    await page.getByRole('button', { name: /Enter lab.*safety confirmed/i }).press('Enter');
    await expect(page.locator(rig)).toBeVisible();
    expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
  });

  test('a phone can go straight from the apparatus to setup and back, keeping the live experiment', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await harness.mount(page, experiment, undefined, { expectCanvas: false });
    await page.addStyleTag({ content: '#wrap{display:block;width:100%;height:auto}' });
    const model = page.locator(rig);
    const setup = page.locator('[data-titration-setup]');
    const screen = page.locator('.titr-immersive-stage');
    await expect(model).toBeAttached();
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(async () => {
        const box = (await model.boundingBox())!;
        return box.width >= 200 && box.y + box.height <= (await setup.boundingBox())!.y;
      }).toBe(true);
    }
    await page.locator('.titr-setup-jump').press('Enter');
    await expect(setup).toHaveJSProperty('open', true);
    await expect(setup.locator('summary')).toBeFocused();
    await setup.locator('summary').press('Space');
    await page.getByRole('button', { name: 'View apparatus' }).press('Enter');
    await expect(screen).toBeFocused();
    await expect(model).toBeInViewport();
    const live = await model.elementHandle();
    const read = () => screen.evaluate(el => (el as any).__titrationViewer.debug());
    await expect.poll(read).toMatchObject({ reading: 24.9, delivered: 24.9 });
    await page.locator('[data-titration-investigation] summary').click();
    await page.getByRole('button', { name: 'Start investigation', exact: true }).click();
    await expect(page.getByRole('slider', { name: 'Titrant volume', exact: true })).toHaveValue('0');
    // The bench suspends drawing while the student is reading instructions offscreen.
    await reveal(page, rig);
    await expect(model).toBeInViewport();
    await expect.poll(read).toMatchObject({ reading: 0, delivered: 0 });
    expect(await model.evaluate((canvas, original) => canvas === original, live)).toBe(true);
    await expect(page.locator('[data-titration-investigation]')).not.toHaveAttribute('data-investigation-step', 'closed');
    await live?.dispose();
  });

  test('a blocked renderer marks the diagram active and retry keeps the new volume and close-up', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: any[]) {
        if (!(window as any).__allow3d && /webgl/.test(args[0])) return null;
        return Reflect.apply(original, this, args);
      } as typeof original;
    });
    await harness.mount(page, experiment, undefined, { expectCanvas: false });
    await page.addStyleTag({ content: '#wrap{display:block;width:100%;height:auto}' });
    const flat = page.getByRole('button', { name: '2D diagram', exact: true });
    const retry = page.getByRole('button', { name: 'Retry 3D', exact: true });
    const picture = page.locator('[data-titration-apparatus-diagram]');
    await expect(picture).toBeVisible();
    await expect(flat).toHaveAttribute('aria-pressed', 'true');
    await expect(retry).toHaveAttribute('aria-pressed', 'false');
    const flask = page.locator('[data-bench-view="flask"]');
    const burette = page.locator('[data-bench-view="burette"]');
    await expect(flask).toHaveAccessibleDescription(/Inspect the solution/);
    await expect(burette).toHaveAccessibleDescription(/Read the scale/);
    await flask.focus();
    await expect(page.locator('.titr-view-hints span:visible')).toHaveText(/Inspect the solution/);
    await expect(flask).toHaveAttribute('aria-pressed', 'false');
    await flask.press('Enter');
    await page.getByRole('button', { name: 'Add 0.1 milliliters of titrant', exact: true }).click();
    await expect(page.getByRole('slider', { name: 'Titrant volume', exact: true })).toHaveValue('25');
    await page.evaluate(() => { (window as any).__allow3d = true; });
    await retry.click();
    await expect(picture).toHaveCount(0);
    await expect(flat).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByRole('button', { name: '3D bench', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(rig)).toBeAttached();
    await reveal(page, rig);
    const live = page.locator('.titr-immersive-stage');
    await expect.poll(() => live.evaluate(el => (el as any).__titrationViewer.debug()))
      .toMatchObject({ focus: 'flask', reading: 25, delivered: 25 });
    expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
  });

  test('a saved reading agrees across views and survives starting an investigation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await harness.mount(page, experiment, undefined, { expectCanvas: false });
    await expect(page.locator(rig)).toBeAttached();
    const read = () => page.locator('.titr-immersive-stage').evaluate(el => (el as any).__titrationViewer.debug());
    await page.getByRole('button', { name: 'View apparatus' }).click();
    await expect(page.locator('.titr-immersive-stage')).toBeFocused();
    await expect.poll(read).toMatchObject({ focus: 'apparatus', reading: 24.9, delivered: 24.9 });
    await page.getByRole('button', { name: 'Add 0.1 milliliters of titrant', exact: true }).click();
    for (const focus of ['burette', 'flask', 'apparatus']) {
      await page.locator('[data-bench-view="' + focus + '"]').click();
      await reveal(page, rig);
      await expect.poll(read).toMatchObject({ focus, reading: 25, delivered: 25 });
    }
    await page.getByRole('button', { name: 'Save reading', exact: true }).click();
    const csv = page.locator('a[download="alloflow-titration-notebook.csv"]');
    await expect(csv).toBeVisible();
    const saved = await csv.getAttribute('href');
    expect(decodeURIComponent(saved || '')).toContain('25');
    await page.getByRole('button', { name: '2D diagram', exact: true }).click();
    await expect(page.locator('[data-titration-apparatus-diagram]')).toBeVisible();
    await expect(page.getByRole('slider', { name: 'Titrant volume', exact: true })).toHaveValue('25');
    await page.locator('[data-titration-investigation] summary').click();
    await page.getByRole('button', { name: 'Start investigation', exact: true }).click();
    await expect(page.locator('[data-titration-investigation]')).not.toHaveAttribute('data-investigation-step', 'closed');
    await expect(page.getByRole('slider', { name: 'Titrant volume', exact: true })).toHaveValue('0');
    await expect(csv).toHaveAttribute('href', saved!);
    await page.getByRole('button', { name: '3D bench', exact: true }).click();
    await reveal(page, rig);
    await expect.poll(read).toMatchObject({ reading: 0, delivered: 0 });
    expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
  });

  test('the setup and guide open by keyboard and the challenge keeps its readouts private', async ({ page }) => {
    await harness.mount(page, experiment, undefined, { expectCanvas: false });
    const setup = page.locator('[data-titration-setup]');
    await setup.locator('summary').press('Enter');
    await expect(setup.getByRole('button', { name: /^Select titration preset/ })).toHaveCount(7);
    await expect(setup.getByRole('button', { name: /^Select indicator/ })).toHaveCount(5);
    await setup.getByRole('button', { name: /^Select titration preset: .*KMn/ }).click();
    await expect(setup.getByRole('button', { name: /^Select indicator/ })).toHaveCount(0);
    await expect(setup).toContainText('Self-indicating');
    await page.locator('[data-titration-command] summary').press('Space');
    await expect(page.getByRole('progressbar', { name: 'Progress toward equivalence volume' })).toBeVisible();
    await page.locator('#titration-tab-challenge').click();
    await expect(page.locator('#titration-tab-challenge')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('[data-titration-command], [data-titration-setup], [data-titration-immersive]')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
  });
});
