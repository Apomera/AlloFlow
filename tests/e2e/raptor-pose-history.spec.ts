import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { GlHarness } from './helpers/stem_gl_harness';

test.use({ video: 'off' });
const probes = `window.AlloPostFXEnabled=false;
(() => {
  const Original=THREE.WebGLRenderer;
  THREE.WebGLRenderer=function(options){
    const r=new Original(options),render=r.render.bind(r);
    r.render=function(scene,camera){
      window.poseScene=scene;
      if (window.skipPoseDraw) return;
      const result=render(scene,camera);
      if (window.measureEye) window.lastEye=window.measureEye(r,scene,camera);
      if (window.readJoints) window.lastPoseDraw=window.readJoints();
      return result;
    };
    return r;
  };
})();`;
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_raptorhunt.js', toolId: 'raptorHunt', width: 880, height: 680, appStyles: true, probes });
const canvas = (page: Page) => page.locator('[data-raptor-canvas]');
const slider = (page: Page) => page.getByRole('slider', { name: 'Recent poses', exact: true });
const snapshot = (page: Page) => canvas(page).evaluate((c: any) => c._rhSnapshot());
const drawn = (page: Page) => page.evaluate(() => (window as any).lastPoseDraw);
const joints = (page: Page) => page.evaluate(() => (window as any).readJoints());
const moments = (page: Page) => page.evaluate(() => (window as any).__toolData.raptorHunt.flightStudyMoments);

test.beforeAll(async () => harness.start());
test.afterAll(async () => harness.stop());
test.afterEach(async ({ page }) => harness.destroy(page));
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 980 });
  await page.addInitScript(() => {
    let t = 1000, next = 0, seed = 731;
    const pending = new Map<number, FrameRequestCallback>();
    Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    performance.now = () => t;
    window.requestAnimationFrame = fn => { pending.set(++next, fn); return next; };
    window.cancelAnimationFrame = id => { pending.delete(id); };
    (window as any).poseStep = (ms = 25) => { t += ms; const all = [...pending.values()]; pending.clear(); all.forEach(fn => fn(t)); };
  });
});

async function mount(page: Page, species = 'peregrine', mission = 'highStoop') {
  await harness.mount(page, { raptorHunt: {
    activeSection: 'hunt', selectedSpecies: species, activeMission: mission,
    flightSession: { speciesId: species, missionId: mission }, huntTutorialDismissed: true, graphicsQuality: 'low', focusSlowmo: false
  } }, "document.querySelector('[data-raptor-canvas]')?._rhSnapshot");
  await canvas(page).evaluate((c: any) => {
    const w = window as any;
    w.readJoints = () => {
      const root = w.poseScene.getObjectByName('raptor-contour-body').parent;
      const parts = [[root.rotation.x, root.rotation.z]];
      root.traverse((p: any) => {
        if (p === root || p.name === 'raptor-carried-prey') return;
        parts.push([...p.position.toArray(), ...p.rotation.toArray(), ...p.scale.toArray(), ...(p.morphTargetInfluences || [])]);
      });
      const prey = root.getObjectByName('raptor-carried-prey');
      return { parts, prey: prey?.visible ? prey.uuid : null, grip: root.getObjectByName('left-raptor-foot').morphTargetInfluences.slice() };
    };
    c._rhCommand('environment', { windSpeed: 0, dayPhase: .44, cloudCover: .15 });
    for (let i = 0; i < 10; i++) w.poseStep();
  });
}
function frozen(before: any, after: any) {
  for (const key of ['motionTimeMs', 'raptorPosition', 'headingRadians', 'pitchRadians', 'wingAngle', 'wingFold',
    'speedMps', 'stamina', 'calories', 'missionCatches', 'carriedPreyMs', 'gazeYaw', 'gazePitch', 'blinkPhase']) expect(after[key], key).toEqual(before[key]);
}

async function flyForBlink(page: Page, species: string) {
  await mount(page, species, 'open');
  await page.evaluate(() => {
    const w = window as any;
    w.skipPoseDraw = true;
    for (let i = 0; i < 160; i++) w.poseStep();
    w.skipPoseDraw = false; w.poseStep();
  });
}

for (const [species, kind] of [['peregrine', 'membrane'], ['greatHorned', 'full'], ['osprey', 'partial']]) {
  test('shows the recorded ' + kind + ' blink on the actual ' + species + ' eye', async ({ page }) => {
    await flyForBlink(page, species);
    const flight = await snapshot(page), time = slider(page);
    await page.locator('[data-raptor-study-button]').click();
    const inspect = page.getByRole('combobox', { name: 'Inspect', exact: true });
    const find = page.getByRole('button', { name: 'Find a blink', exact: true });
    await expect(find).toBeHidden();
    await inspect.selectOption('head');
    await expect(find).toBeVisible();
    await page.evaluate(() => {
      const w = window as any, T = w.THREE;
      // Sample the rendered pupil synchronously, while the historical pose is applied.
      w.measureEye = (renderer: any, scene: any, camera: any) => {
        const gl = renderer.getContext(), pixels = new Uint8Array(8 * 8 * 4);
        const width = gl.drawingBufferWidth, height = gl.drawingBufferHeight;
        const eyes = ['left', 'right'].map((side, i) => {
          const eye = scene.getObjectByName(side + '-eye'), pupil = scene.getObjectByName(side + '-pupil');
          const center = new T.Vector3().setFromMatrixPosition(pupil.matrixWorld).project(camera);
          const extent = new T.Vector3(.036, 0, 0).applyMatrix4(eye.matrixWorld).project(camera);
          const shaders = [eye, pupil].map(m => [m.material.userData.blinkCompiled, m.material.userData.blinkKind]);
          const signed = [eye, pupil].every(m => m.geometry.getAttribute('rhEye').getZ(0) === (i ? 1 : -1));
          // The asymmetric frustum centers the subject above the study controls.
          const mid = camera.view?.enabled ? 2 * camera.view.offsetY / camera.view.height : 0;
          return { center, shaders, signed, diameter: Math.abs(extent.x - center.x) * width, distance: Math.hypot(center.x, center.y - mid) };
        });
        const chosen = eyes.sort((a, b) => a.distance - b.distance)[0];
        gl.readPixels(Math.floor((1 + chosen.center.x) * .5 * width) - 4, Math.floor((1 + chosen.center.y) * .5 * height) - 4,
          8, 8, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        const brightness = pixels.reduce((sum, p, i) => sum + (i % 4 === 3 ? 0 : p), 0) / (64 * 3);
        return { ...chosen, brightness, mapped: eyes.every(m => m.signed) };
      };
    });
    await find.click();
    await expect(time).toBeFocused();
    await expect(inspect).toHaveValue('eye');
    await expect(time).toHaveAttribute('aria-valuetext', /Eyes (closing|covered|opening)$/);
    await expect(time).toHaveAttribute('aria-describedby', 'rh-study-blink-note');
    const index = parseInt(await time.inputValue(), 10);
    const samples = [];
    for (let frame = index - 2; frame <= index + 4; frame++) {
      if (frame === index - 2) { await time.press('ArrowLeft'); await time.press('ArrowLeft'); }
      else await time.press('ArrowRight');
      const current = await page.evaluate(() => (window as any).lastEye);
      expect(current.mapped).toBe(true);
      expect(current.shaders).toEqual([[true, kind], [true, kind]]);
      expect(current.distance).toBeLessThan(.08);
      expect(Math.abs(current.center.y)).toBeLessThan(.65);
      expect(current.diameter).toBeGreaterThan(44);
      const label = await page.locator('.rh-study-blink span').innerText();
      expect(await time.getAttribute('aria-valuetext')).toContain(label);
      samples.push({ label, brightness: current.brightness });
    }
    const opened = samples.filter(s => s.label === 'Eyes open').map(s => s.brightness);
    const closing = samples.filter(s => s.label !== 'Eyes open').map(s => s.brightness);
    expect(opened.length).toBeGreaterThan(0); expect(closing.length).toBeGreaterThan(1);
    expect(Math.max(...closing)).toBeGreaterThan(Math.max(...opened) + 6);
    await page.evaluate(() => { (window as any).measureEye = null; });
    await find.click();
    await expect(time).toHaveValue(String(index));
    await page.getByRole('button', { name: 'Keep moment' }).click();
    const a = (await moments(page))[0];
    expect(a.view).toMatchObject({ focus: 'eye', frame: 'face' });
    expect(a.image).toMatch(/^data:image\/jpeg/);
    await inspect.selectOption('whole');
    await page.getByRole('button', { name: 'Match saved view', exact: true }).click();
    await expect(inspect).toHaveValue('eye');
    await page.locator('[data-study-rendering]').selectOption('silhouette');
    await expect(find).toBeHidden();
    await expect(time).not.toHaveAttribute('aria-valuetext', /Eyes /);
    await expect(page.locator('.rh-study-panel')).toContainText('Choose a different studio light');
    frozen(flight, await snapshot(page));
    await page.locator('.rh-study-resume').click();
    frozen(flight, await snapshot(page));
  });
}

test('allows eye study without motion or a fabricated blink in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await flyForBlink(page, 'greatHorned');
  const flight = await snapshot(page);
  expect(flight.blinkPhase).toBe(0);
  await page.locator('[data-raptor-study-button]').click();
  await page.getByRole('combobox', { name: 'Inspect', exact: true }).selectOption('eye');
  await expect(page.locator('.rh-study-blink')).toBeHidden();
  await slider(page).press('Home');
  await expect(slider(page)).not.toHaveAttribute('aria-valuetext', /Eyes /);
  frozen(flight, await snapshot(page));
});

test('keeps two measured poses from one pause, restores flight and copies no anatomy into saved records', async ({ page }) => {
  await mount(page);
  const glide = await snapshot(page), extended = await joints(page);
  await canvas(page).evaluate((c: any) => {
    const w = window as any;
    c._rhCommand('hold', { key: 'shift', pressed: true });
    w.skipPoseDraw = true;
    for (let i = 0; i < 39; i++) w.poseStep();
    w.skipPoseDraw = false; w.poseStep();
  });
  const flight = await snapshot(page), tucked = await joints(page);
  expect(flight.diveActive).toBe(true);
  await page.locator('[data-raptor-study-button]').click();
  await page.locator('[data-study-view=above]').click();
  const time = slider(page), top = (await time.boundingBox())!.y;
  await expect(time).toHaveAttribute('aria-valuetext', /Diving/);
  await time.press('Home');
  await expect(time).toHaveValue('0');
  const back = page.getByRole('button', { name: /Previous.*Recent poses/ });
  const next = page.getByRole('button', { name: /Next.*Recent poses/ });
  await expect(back).toHaveAttribute('aria-disabled', 'true');
  await next.click(); await expect(time).toHaveValue('1');
  await back.click(); await expect(time).toHaveValue('0');
  await time.focus();
  for (let i = 0; i < 5; i++) await time.press('ArrowRight');
  await expect(time).toHaveAttribute('aria-valuetext', /0\.25 s.*Flying/);
  expect(Math.abs((await time.boundingBox())!.y - top)).toBeLessThan(1);
  expect(await drawn(page)).toEqual(extended);
  expect(await joints(page)).toEqual(tucked);
  await page.getByRole('button', { name: 'Keep moment' }).click();
  const a = (await moments(page))[0];
  expect(a.elapsedS).toBeCloseTo(glide.motionTimeMs / 1000, 6);
  expect(Math.abs(a.speedMph - glide.speedMps * 2.237)).toBeLessThan(.012);
  expect(a.heightM).toBeCloseTo(glide.visualGroundClearance, 3);
  expect(a.poseLabel).toBe('Flying');
  expect(a).not.toHaveProperty('pose');
  await time.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Keep moment' })).toBeEnabled();
  await time.press('ArrowLeft');
  await expect(page.getByRole('button', { name: 'Moment kept' })).toBeDisabled();
  await time.press('End');
  expect(await drawn(page)).toEqual(tucked);
  await expect(page.locator('.rh-study-panel h4')).toContainText('wing area');
  await page.getByRole('button', { name: 'Keep moment' }).click();
  const [first, b] = await moments(page);
  expect(first).toEqual(a); expect(b.id).not.toBe(a.id); expect(b.runId).toBe(a.runId);
  expect(b.elapsedS).toBeCloseTo(flight.motionTimeMs / 1000, 6); expect(b.poseLabel).toBe('Diving');
  expect(b.image).toMatch(/^data:image\/jpeg/); expect(b.image).not.toEqual(a.image);
  expect(a.image).toMatch(/^data:image\/jpeg/);
  const pair = page.locator('.rh-study-pair');
  await pair.getByRole('button', { name: /A .*0\.25 s/ }).click();
  expect(await drawn(page)).toEqual(extended);
  await expect(pair.locator('button').first()).toHaveAttribute('aria-pressed', 'true');
  await pair.getByRole('button', { name: /B .*1\.25 s/ }).click();
  expect(await drawn(page)).toEqual(tucked);
  await expect(pair.locator('button').last()).toHaveAttribute('aria-pressed', 'true');
  await time.press('Home');
  await page.evaluate(() => (window as any).poseStep(60000));
  frozen(flight, await snapshot(page));
  await page.locator('.rh-study-resume').click();
  const restored = await snapshot(page);
  expect(restored.cameraPosition).toEqual(flight.cameraPosition); expect(restored.cameraQuaternion).toEqual(flight.cameraQuaternion);
  expect(await joints(page)).toEqual(tucked);
  await page.evaluate(() => (window as any).poseStep());
  expect((await snapshot(page)).motionTimeMs - flight.motionTimeMs).toBeCloseTo(25, 6);
  await page.evaluate(() => {
    const w = window as any;
    w.skipPoseDraw = true; for (let i = 0; i < 160; i++) w.poseStep(40);
    w.skipPoseDraw = false; w.poseStep();
  });
  await page.locator('[data-raptor-study-button]').click();
  await expect(pair).toBeHidden();
  await expect(time).toBeVisible();
  expect(await moments(page)).toEqual([first, b]);
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test('scrubs over the lake, retains the water datum on both cards and in the report, and restores Habitat', async ({ page }) => {
  await page.setViewportSize({ width: 350, height: 830 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mount(page, 'osprey', 'open');
  await page.addStyleTag({ content: '#wrap{width:320px}' });
  const flight = await snapshot(page);
  expect(flight.waterDepth).toBeGreaterThan(0);
  await page.locator('[data-raptor-study-button]').click();
  const time = slider(page);
  await expect(time).toBeVisible();
  await time.press('Home');
  await expect(page.locator('.rh-study-readings')).toContainText('above water');
  await page.getByRole('button', { name: 'Keep moment' }).click();
  await time.press('ArrowRight');
  await page.getByRole('button', { name: 'Keep moment' }).click();
  const [a, b] = await moments(page);
  expect(a.aboveWater && b.aboveWater).toBe(true);
  expect(b.elapsedS - a.elapsedS).toBeCloseTo(.05, 4);
  await expect(page.locator('[data-study-moment=A]')).toContainText('Above water');
  await expect(page.locator('[data-study-moment=B]')).toContainText('0.05 s');
  expect(await page.locator('.rh-study-panel').evaluate(p => p.scrollWidth - p.clientWidth)).toBeLessThanOrEqual(1);
  await page.getByRole('button', { name: 'Habitat', exact: true }).click();
  await expect(time).toBeHidden();
  await expect(page.locator('.rh-study-resume')).toHaveText('Resume from this moment');
  await page.getByRole('button', { name: 'Studio', exact: true }).click();
  await expect(time).toHaveValue((await time.getAttribute('max'))!);
  await expect(time).toHaveAttribute('aria-valuetext', /0\.25 s.*above water/);
  frozen(flight, await snapshot(page));
  await time.press('Home');
  await page.getByRole('button', { name: 'Review kept moments' }).click();
  const report = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download visual report' }).click();
  const download = await report;
  const html = readFileSync((await download.path())!, 'utf8');
  expect(html).toContain('Above water'); expect(html).toContain('0.05 s');
  expect(html).not.toContain('Height above ground');
  frozen(flight, await snapshot(page));
});

test('keeps a real catch off earlier poses, then restores the same prey, grip and countdown', async ({ page }) => {
  await mount(page, 'osprey', 'open');
  const id = await canvas(page).evaluate((c: any) => {
    const w = window as any, state = c._rhSnapshot(), p = state.raptorPosition, h = state.headingRadians, pitch = state.pitchRadians;
    const animals = w.poseScene.children.filter((o: any) => o.children.some((child: any) => child.name.startsWith('prey-')));
    // Arrange contact with an existing animal using the native strike resolver.
    animals.forEach((animal: any, i: number) => animal.position.set(i ? 2000 + i * 20 : p.x + 3 * Math.sin(h) * Math.cos(pitch),
      i ? 2000 : p.y + 3 * Math.sin(pitch), i ? 2000 : p.z - 3 * Math.cos(h) * Math.cos(pitch)));
    c._rhCommand('strike');
    for (let i = 0; i < 10; i++) w.poseStep();
    return animals[0].uuid;
  });
  const flight = await snapshot(page);
  expect(flight.missionCatches).toBe(1);
  await page.locator('[data-raptor-study-button]').click();
  await page.getByRole('combobox', { name: 'Inspect', exact: true }).selectOption('feet');
  expect((await drawn(page)).prey).toBe(id);
  const live = await joints(page);
  expect(live.grip).toEqual([0, 1]);
  await slider(page).press('Home');
  expect((await drawn(page)).prey).toBeNull();
  expect((await drawn(page)).grip[1]).toBe(0);
  expect(await joints(page)).toEqual(live);
  await slider(page).press('End');
  expect(await drawn(page)).toEqual(live);
  await slider(page).press('ArrowLeft');
  expect((await drawn(page)).prey).toBe(id);
  await slider(page).press('Home');
  await slider(page).press('Escape');
  await expect(page.locator('.rh-study-panel')).toBeHidden();
  expect(await joints(page)).toEqual(live);
  frozen(flight, await snapshot(page));
  await page.getByRole('button', { name: 'Resume paused flight' }).click();
  await page.evaluate(() => (window as any).poseStep());
  expect((await joints(page)).prey).toBe(id);
  expect((await snapshot(page)).carriedPreyMs).toBeLessThan(flight.carriedPreyMs);
});
