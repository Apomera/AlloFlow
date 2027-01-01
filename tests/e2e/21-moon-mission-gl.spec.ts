import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

/**
 * Moon Mission — REAL WebGL smoke for the lunar EVA.
 *
 * The 3-D moonwalk lives behind mission phase 7, so nothing that renders the default
 * view touches it at all: the tool boots at phase 0 and every jsdom test around it
 * stops there. That makes it precisely the kind of surface that rots unnoticed.
 *
 * The keyboard test is the one that matters most here. Geometry World's EVA-equivalent
 * gated ALL movement on engine.isLocked — true only after a MOUSE click grabs pointer
 * lock — so a keyboard-only student could never walk, despite every key handler being
 * wired. Reading the source, Moon Mission looks built correctly: keydown is bound to
 * the canvas itself (focusable via role="application") rather than document, arrow
 * keys are accepted alongside WASD, and no pointer-lock gate stands in the way. This
 * pins that, so it cannot regress into the Geometry World shape.
 *
 * Movement is asserted through the HUD's step counter — a text observable — rather
 * than by diffing screenshots. Galaxy taught me that input-driven pixel comparison is
 * not reliable under the Playwright runner even when the interaction genuinely works.
 */

const harness = new GlHarness({
  toolFile: 'stem_lab/stem_tool_moonmission.js',
  toolId: 'moonMission',
  width: 1280,
  height: 820,
  probes: `
    window.__eva = function () {
      var c = document.querySelector('canvas[data-eva-canvas="true"]');
      if (!c) return null;
      var r = c.getBoundingClientRect();
      var p = c.parentElement ? c.parentElement.getBoundingClientRect() : r;
      var gl = null, lost = null;
      try { gl = c.getContext('webgl2') || c.getContext('webgl'); lost = gl ? gl.isContextLost() : null; } catch (e) {}
      var stepsEl = document.getElementById('eva-steps');
      var o2El = document.getElementById('eva-o2');
      var soundEl = document.getElementById('eva-lrv-sound');
      return {
        lost: lost,
        focused: document.activeElement === c,
        steps: stepsEl ? parseInt(String(stepsEl.textContent), 10) : null,
        o2: o2El ? String(o2El.textContent) : null,
        lrvSound: c.dataset.lrvSound || null,
        lrvAudioLevel: Number(c.dataset.lrvAudioLevel || 0),
        lrvTrackCount: Number(c.dataset.lrvTrackCount || 0),
        lrvTrackCap: Number(c.dataset.lrvTrackCap || 0),
        lrvSoundPressed: soundEl ? soundEl.getAttribute('aria-pressed') : null,
        box: { w: Math.round(r.width), h: Math.round(r.height) },
        parentBox: { w: Math.round(p.width), h: Math.round(p.height) }
      };
    };
    window.__focusEva = function () {
      var c = document.querySelector('canvas[data-eva-canvas="true"]');
      if (c) { c.focus(); return document.activeElement === c; }
      return false;
    };
  `,
});

// Phase 6 is the moonwalk (the UI labels it "Phase 7" because it counts from 1),
// and the surface is additionally gated behind d.evaStarted — the student has to
// press "Step Onto the Moon" first. Both established by probing the running tool,
// after guessing wrong twice from the source alone.
const AT_EVA = { moonMission: { missionPhase: 6, evaStarted: true } };
// The canvas is present while Three is downloading. Start interaction
// checks when the surface has replaced its loading illustration.
const EVA_READY = 'document.querySelector(\'canvas[data-eva-canvas="true"]:not([aria-busy="true"])\')';

test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });

test.describe.configure({ timeout: 150_000 });

test.describe('Moon Mission — real WebGL EVA', () => {
  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('phase 6 brings up a live lunar surface', async ({ page }) => {
    await harness.mount(page, AT_EVA, EVA_READY);
    const eva = await page.evaluate(() => (window as any).__eva());

    expect(eva, 'EVA canvas never mounted at phase 6').not.toBeNull();
    expect(eva.lost, 'GL context lost').toBe(false);
    expect(eva.box.w).toBeGreaterThan(200);
    expect(eva.box.h).toBeGreaterThan(150);

    // A dead scene clears flat and PNG-compresses to a few KB.
    const shot = await page.locator('canvas[data-eva-canvas="true"]').screenshot({ timeout: 60000 });
    expect(shot.length, 'lunar surface is blank').toBeGreaterThan(15000);
  });

  test('a keyboard-only student can walk on the Moon', async ({ page }) => {
    // THE test. Geometry World wired every movement key and then gated the whole
    // movement block on pointer lock, so none of them did anything without a mouse.
    // Asserted via the HUD step counter, which only advances when the astronaut
    // actually moves — no pixel diffing.
    await harness.mount(page, AT_EVA, EVA_READY);

    expect(await page.evaluate(() => (window as any).__focusEva()), 'EVA canvas is not focusable').toBe(true);
    const before = await page.evaluate(() => (window as any).__eva());
    expect(before.steps, 'step counter missing from HUD').not.toBeNull();

    // Wait on the OBSERVABLE, not on wall-clock. The HUD ticks a step every 20 frames
    // and SwiftShader renders this scene at ~13fps, so a fixed 1200ms window buys about
    // 16 frames — under the 20 a step costs. The old fixed wait passed or failed on
    // timing luck. The 8s ceiling still fails loudly if movement breaks completely or
    // the frame rate collapses several times below where it sits today.
    await page.keyboard.down('KeyW');
    const walked = await page.waitForFunction(
      (b: number) => {
        const e = (window as any).__eva();
        return e && e.steps !== null && e.steps > b ? e.steps : false;
      },
      before.steps, { timeout: 8000 },
    ).catch(() => null);
    await page.keyboard.up('KeyW');

    expect(walked, 'W did not move the astronaut — movement is mouse-gated').not.toBeNull();
  });

  test('a jump is a slow lunar hop in real time, whatever the frame rate', async ({ page }) => {
    // The jump integrated per FRAME (0.12 up, 0.0027 down each frame): Earth's gravity
    // at 60 fps, twice that at 120 Hz, and ~7 s of airtime at SwiftShader's ~13 fps.
    // Time-based lunar physics (1.7 m/s up, 1.62 m/s^2) gives about 2.1 s in the air.
    // Timed in-page from the keydown to the landing cue, with a MutationObserver
    // rather than polling, which would blur the boundary by its own sample period.
    test.setTimeout(90000);
    await harness.mount(page, AT_EVA, EVA_READY);
    expect(await page.evaluate(() => (window as any).__focusEva())).toBe(true);
    await expect(page.locator('.mm-walk-wait')).toBeHidden();
    const airtime = await page.evaluate(() => new Promise<number>((resolve) => {
      const cv = document.querySelector('canvas[data-eva-canvas="true"]') as HTMLCanvasElement;
      let t0 = 0;
      const obs = new MutationObserver(() => {
        const v = Number(cv.dataset.evaLandingImpact);
        if (t0 && v > 0) { obs.disconnect(); resolve((performance.now() - t0) / 1000); }
      });
      obs.observe(cv, { attributes: true, attributeFilter: ['data-eva-landing-impact'] });
      t0 = performance.now();
      cv.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      setTimeout(() => { obs.disconnect(); resolve(-1); }, 20000);
    }));
    expect(airtime, 'no landing cue after the jump').toBeGreaterThan(0);
    expect(airtime, 'hop too short for one-sixth gravity').toBeGreaterThan(1.6);
    expect(airtime, 'hop too long: physics is tied to the frame rate again').toBeLessThan(3.2);
    // The hop timer the moonwalk prediction is checked against must publish the same
    // lunar airtime to saved state, where the prediction card reads it.
    const timed = await page.waitForFunction(() => {
      const v = (((window as any).__toolData || {}).moonMission || {}).evaHopTime;
      return typeof v === 'number' ? v : false;
    }, null, { timeout: 10000 }).then((h) => h.jsonValue()).catch(() => null);
    expect(timed, 'the hop timer never reached saved state').not.toBeNull();
    expect(timed as number).toBeGreaterThan(1.6);
    expect(timed as number).toBeLessThan(3.2);
  });

  test('a slow display shows the landing cue and times the hop at contact', async ({ page }) => {
    // Keep the real WebGL scene. Feed its animation loop one resume frame
    // with no elapsed time, then four long frames which straddle touchdown.
    await page.addInitScript(() => {
      const next = window.requestAnimationFrame.bind(window);
      let stamp = 0;
      window.requestAnimationFrame = paint => {
        if (paint.name !== 'animateEva') return next(paint);
        return next(now => {
          const step = (window as any).__surfaceStep;
          stamp = typeof step === 'number' ? stamp + step : now;
          paint(stamp);
        });
      };
    });
    await harness.mount(page, AT_EVA, EVA_READY);
    const prediction = page.locator('[data-moonmission-predict="hop_time"]');
    await prediction.locator('[data-moonmission-predict-option="six"]').press('Enter');
    await expect(prediction.getByRole('status')).toContainText('About six times as long');
    expect(await page.evaluate(() => (window as any).__focusEva())).toBe(true);
    const impacts = await page.evaluate(async () => {
      const cv = document.querySelector<HTMLCanvasElement>('canvas[data-eva-canvas]')!;
      const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      await frame();
      (window as any).__surfaceStep = 0;
      cv.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      cv.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
      await frame();
      (window as any).__surfaceStep = 650;
      const samples = [];
      for (let i = 0; i < 5; i++) {
        await frame();
        samples.push(Number(cv.dataset.evaLandingImpact));
      }
      // Also exercise a single repaint covering a whole arc. The suit
      // limits the oxygen charge for this stall to one second.
      (window as any).__surfaceStep = 0;
      cv.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      cv.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
      await frame();
      (window as any).__surfaceStep = 2500;
      await frame();
      const afterStall = Number(cv.dataset.evaLandingImpact);
      delete (window as any).__surfaceStep;
      return { samples, afterStall };
    });
    // 1.95 seconds is still airborne. The fourth frame contains contact,
    // with the same 1.7 m/s speed as takeoff. By the fifth the cue fades.
    expect(impacts.samples).toEqual([0, 0, 0, 0.467, 0]);
    expect(impacts.afterStall).toBe(0.467);
    await expect.poll(() => page.evaluate(() => (window as any).__toolData.moonMission.evaHopTime)).toBe(2.1);
    await expect(prediction.getByRole('status')).toContainText('Your prediction matched the flight');
    await expect(prediction.getByRole('status')).toContainText('Your last hop: 2.1 s in the air.');
    await expect(page.locator('canvas[data-eva-canvas]')).toBeFocused();
  });

  test('arrow keys walk too, for students who never learned WASD', async ({ page }) => {
    // Game conventions are not universal, and WASD assumes a QWERTY layout.
    await harness.mount(page, AT_EVA, EVA_READY);
    await page.evaluate(() => (window as any).__focusEva());

    const before = await page.evaluate(() => (window as any).__eva());
    await page.keyboard.down('ArrowUp');
    const walked = await page.waitForFunction(
      (b: number) => {
        const e = (window as any).__eva();
        return e && e.steps !== null && e.steps > b ? e.steps : false;
      },
      before.steps, { timeout: 8000 },
    ).catch(() => null);
    await page.keyboard.up('ArrowUp');

    expect(walked, 'ArrowUp does not walk').not.toBeNull();
  });

  test('LRV drive sonification is opt-in and B exposes stable UI state', async ({ page }) => {
    await harness.mount(page, AT_EVA, EVA_READY);
    expect(await page.evaluate(() => (window as any).__focusEva())).toBe(true);

    const before = await page.evaluate(() => (window as any).__eva());
    expect(before.lrvSound).toBe('off');
    expect(before.lrvSoundPressed).toBe('false');
    expect(before.lrvAudioLevel).toBe(0);
    expect(before.lrvTrackCount).toBe(0);
    expect(before.lrvTrackCap).toBeGreaterThan(0);

    await page.keyboard.press('KeyB');
    await page.waitForFunction(() => {
      const e = (window as any).__eva();
      return e && e.lrvSound === 'on' && e.lrvSoundPressed === 'true';
    }, null, { timeout: 5000 });

    await page.keyboard.press('KeyB');
    await page.waitForFunction(() => {
      const e = (window as any).__eva();
      return e && e.lrvSound === 'off' && e.lrvSoundPressed === 'false';
    }, null, { timeout: 5000 });
  });

  test('every rock you pick up stays in the bag', async ({ page }) => {
    // THE state bug. The collection handler lives inside the EVA render loop, whose
    // closure captures ctx.toolData ONCE at canvas mount and never sees a later
    // commit. It rebuilt the array from that frozen snapshot on every pickup, so
    // each rock REPLACED the one before it: the bag never held more than one, and
    // "collect 4 samples" (a quest hook), Lunar Geologist and Sample Return were all
    // unreachable no matter how long a student explored. Nothing in jsdom can reach
    // this — the loop needs WebGL and real rAF frames.
    //
    // Determinism comes from pinning Math.random into a narrow band before the page
    // loads: the orb scatter is `8 + (rand - 0.5) * 60`, so a band around 0.4133
    // parks every sample within half a unit of the astronaut's spawn at (3, 3),
    // inside the 2-unit pickup radius. It stays a BAND rather than a constant so
    // three.js still generates distinct object UUIDs.
    await page.addInitScript(() => {
      let n = 1;
      Math.random = function () {
        n = (n * 1103515245 + 12345) % 2147483648;
        return 0.4105 + (n % 1000) / 1000 * 0.006;
      };
    });
    await harness.mount(page, AT_EVA, EVA_READY);
    expect(await page.evaluate(() => (window as any).__focusEva())).toBe(true);

    const bag = () => page.evaluate(() =>
      ((((window as any).__toolData || {}).moonMission || {}).lunarSamples || []).map((s: any) => String(s.name)));

    expect(await bag(), 'started the EVA with rocks already collected').toEqual([]);

    // All the rocks are in reach. A quick tap between frames should collect
    // exactly the specimen named in the guidance strip.
    await expect(page.locator('#eva-target')).toContainText('Collect with F');
    const nearest = await page.locator('#eva-goal').innerText();
    await page.locator('[data-eva-pad] button').last().evaluate(button => {
      for (const type of ['pointerdown', 'pointerup']) {
        button.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch' }));
      }
    });
    await expect.poll(bag, { timeout: 20000 }).toEqual([nearest]);

    // Hold F through the next two cooldowns, independent of GPU frame rate.
    await page.evaluate(() => (window as any).__focusEva());
    await page.keyboard.down('KeyF');
    await page.waitForFunction(
      () => ((((window as any).__toolData || {}).moonMission || {}).lunarSamples || []).length >= 3,
      null, { timeout: 40000 },
    ).catch(() => null);
    await page.keyboard.up('KeyF');
    await page.waitForTimeout(300);

    const names = await bag();
    expect(names.length, 'pressing F never collected anything — the orbs are out of reach')
      .toBeGreaterThan(0);
    expect(names.length, 'the collection is being REPLACED rather than appended: ' + JSON.stringify(names))
      .toBeGreaterThanOrEqual(3);
    expect(new Set(names).size, 'the same rock was banked twice: ' + JSON.stringify(names))
      .toBe(names.length);
  });

  test('the EVA canvas stays put and fits its parent', async ({ page }) => {
    // Geometry World's canvas climbed ~8px every 220ms because a ResizeObserver fed
    // its own output back in. This one declares display:block, which is the fix.
    await harness.mount(page, AT_EVA, EVA_READY);

    const samples: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      samples.push(JSON.stringify((await page.evaluate(() => (window as any).__eva())).box));
      await page.waitForTimeout(220);
    }
    expect([...new Set(samples)].length, 'canvas size unstable:\n' + [...new Set(samples)].join('\n')).toBe(1);

    const eva = await page.evaluate(() => (window as any).__eva());
    // An inline-size container in a flex row can collapse even when WebGL
    // is rendering a full-sized fallback canvas. Check the host box too.
    expect(eva.parentBox.w).toBeGreaterThan(200);
    expect(eva.box.w).toBeLessThanOrEqual(eva.parentBox.w + 1);
    expect(eva.box.h).toBeLessThanOrEqual(eva.parentBox.h + 1);
  });

  test('mounts the EVA without throwing', async ({ page }) => {
    await harness.mount(page, AT_EVA, EVA_READY);
    const errs: string[] = (await page.evaluate(() => (window as any).__events.errors))
      .filter((m: string) => !/ResizeObserver loop/.test(m));
    expect(errs).toEqual([]);
  });

  test('the optional LRV can be reached, boarded, driven, and exited by keyboard', async ({ page }) => {
    await harness.mount(page, AT_EVA, EVA_READY);
    expect(await page.evaluate(() => (window as any).__focusEva())).toBe(true);

    const evaCanvas = page.locator('canvas[data-eva-canvas="true"]');
    const geologyAction = page.locator('#eva-gt-action');
    await expect(page.locator('#eva-geology-traverse')).toBeVisible();
    await expect(geologyAction).toHaveText('Start optional traverse');
    await geologyAction.click();
    await expect(geologyAction).toHaveText('Restart traverse');
    await expect.poll(() => evaCanvas.getAttribute('data-geology-traverse-status')).toBe('active');
    await expect.poll(() => evaCanvas.getAttribute('data-geology-traverse-step')).toBe('1');
    expect(await page.evaluate(() => document.activeElement?.matches('canvas[data-eva-canvas="true"]')))
      .toBe(true);

    // From the EVA spawn, W+D follows a diagonal that passes within the rover's
    // three-metre boarding radius. Wait on the accessible control, not a fixed
    // duration, so SwiftShader frame rate cannot make this flaky.
    await page.keyboard.down('KeyW');
    await page.keyboard.down('KeyD');
    const reached = await page.waitForFunction(() => {
      const action = document.getElementById('eva-lrv-action');
      return action && /Board LRV/i.test(String(action.textContent)) ? true : false;
    }, null, { timeout: 30000 }).then(() => true).catch(() => false);
    try {
      expect(reached, 'the visible LRV control never reported boarding range').toBe(true);
      // Board on the range cue. Releasing two keys in separate browser round
      // trips first can let the active-time walk pass the rover on a slow GPU.
      await page.keyboard.press('KeyV');
    } finally {
      await page.keyboard.up('KeyD');
      await page.keyboard.up('KeyW');
    }
    await expect(page.locator('#eva-mode')).toContainText('LRV');
    await expect(page.locator('#eva-lrv-action')).toContainText('Exit LRV');
    await expect.poll(() => evaCanvas.getAttribute('data-geology-traverse-step')).toBe('2');

    await page.keyboard.down('KeyW');
    const drove = await page.waitForFunction(() => {
      const speed = document.getElementById('eva-lrv-speed');
      const text = speed ? String(speed.textContent) : '';
      return text && !/^Parked$/i.test(text) && Number.parseFloat(text) > 0 ? text : false;
    }, null, { timeout: 8000 }).catch(() => null);
    await page.keyboard.up('KeyW');
    expect(drove, 'the boarded LRV never reported forward speed').not.toBeNull();

    await page.keyboard.press('KeyF');
    const sampleGuard = await page.evaluate(() => (window as any).__events.toasts
      .some((t: any) => /on-foot|exit before collecting|samples stay/i.test(String(t.message))));
    expect(sampleGuard, 'F while boarded did not explain that sampling is on foot').toBe(true);

    await page.keyboard.press('KeyV');
    await expect(page.locator('#eva-mode')).toContainText('On foot');

    const errs: string[] = (await page.evaluate(() => (window as any).__events.errors))
      .filter((m: string) => !/ResizeObserver loop/.test(m));
    expect(errs).toEqual([]);
  });

  test('boots at phase 0 with no 3D surface and no errors', async ({ page }) => {
    // The default path every other test already covers — here only to confirm the
    // EVA is genuinely phase-gated rather than always present.
    await harness.mount(page, { moonMission: { missionPhase: 0 } }, undefined, { expectCanvas: false });
    expect(await page.evaluate(() => !!document.querySelector('canvas[data-eva-canvas="true"]'))).toBe(false);

    const errs: string[] = (await page.evaluate(() => (window as any).__events.errors))
      .filter((m: string) => !/ResizeObserver loop/.test(m));
    expect(errs).toEqual([]);
  });

  test('the trans-Earth coast paints its own 2D canvas', async ({ page }) => {
    // Phase 8 is 2D, not WebGL, so expectCanvas is off — the harness would otherwise
    // sit waiting for a GL context that this phase never creates. Worth a browser
    // check anyway: a ref callback that throws is swallowed into a blank rectangle,
    // and no jsdom test renders past phase 0.
    await harness.mount(page, { moonMission: { missionPhase: 8 } }, undefined, { expectCanvas: false });
    await page.waitForTimeout(1500); // let the coast animate past its opening frames

    const canvas = page.locator('canvas[data-teicoast-canvas="true"]');
    expect(await canvas.count(), 'trans-Earth coast canvas never mounted').toBe(1);

    const shot = await canvas.screenshot({ timeout: 60000 });
    expect(shot.length, 'the coast canvas is blank').toBeGreaterThan(6000);

    const errs: string[] = (await page.evaluate(() => (window as any).__events.errors))
      .filter((m: string) => !/ResizeObserver loop/.test(m));
    expect(errs).toEqual([]);
  });

  test('releases the EVA canvas on unmount', async ({ page }) => {
    await harness.mount(page, AT_EVA, EVA_READY);
    expect(await page.evaluate(() => !!(window as any).__eva())).toBe(true);

    await harness.destroy(page);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => !!document.querySelector('canvas[data-eva-canvas="true"]'))).toBe(false);
  });

  test('the header toggle freezes the launch animation and play resumes it', async ({ page }) => {
    // WCAG 2.2.2 (pause, stop, hide). The passive phases loop on their own; the
    // toggle is proved at runtime in BOTH directions — a paused canvas must stop
    // changing, and an unpaused one must change again — so a broken flag cannot
    // pass by accident (the echolocation reduced-motion lesson).
    await harness.mount(page, { moonMission: { missionPhase: 1 } }, undefined, { expectCanvas: false });
    const canvas = page.locator('canvas[data-launch-canvas="true"]');
    await page.waitForTimeout(600);
    const shoot = () => canvas.screenshot({ timeout: 60000 });

    const a1 = await shoot(); await page.waitForTimeout(700); const a2 = await shoot();
    expect(Buffer.compare(a1, a2), 'launch canvas is not animating before the toggle').not.toBe(0);

    const toggle = page.locator('[data-moonmission-anim-toggle="true"]');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(400);
    const b1 = await shoot(); await page.waitForTimeout(700); const b2 = await shoot();
    expect(Buffer.compare(b1, b2), 'canvas kept animating while paused').toBe(0);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await page.waitForTimeout(400);
    const c1 = await shoot(); await page.waitForTimeout(700); const c2 = await shoot();
    expect(Buffer.compare(c1, c2), 'canvas did not resume after play').not.toBe(0);
  });

  test('a paused orbit stays frozen and can be advanced deliberately to the TLI window', async ({ page }) => {
    // The old workaround advanced the burn clock behind a frozen spacecraft.
    // Reduced motion now gets an explicit advance control and a matching picture.
    await harness.mount(page, { moonMission: { missionPhase: 2, animPaused: true } }, undefined, { expectCanvas: false });
    const state = page.locator('[data-moonmission-tli-state]');
    const canvas = page.locator('[data-orbit-canvas]');
    await expect(state).toHaveAttribute('data-moonmission-tli-state', 'systems', { timeout: 20000 });
    await expect(canvas).toHaveAttribute('data-orbit-time', /\d/);
    const before = await canvas.getAttribute('data-orbit-time');
    await page.waitForTimeout(700);
    expect(await canvas.getAttribute('data-orbit-time'), 'pause freezes the model clock').toBe(before);
    await expect(state).toHaveAttribute('data-moonmission-tli-state', 'systems');
    await page.getByRole('button', { name: 'Advance to burn window', exact: true }).click();
    await expect(state).toHaveAttribute('data-moonmission-tli-state', 'go');
    await expect(canvas).toHaveAttribute('data-orbit-window', 'go');
    await expect(state).toContainText('far side of Earth');
    const advanced = await canvas.getAttribute('data-orbit-time');
    expect(Number(advanced)).toBeGreaterThan(Number(before));
    await expect(page.locator('[data-moonmission-anim-toggle="true"]')).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(700);
    expect(await canvas.getAttribute('data-orbit-time'), 'explicit advance preserves pause').toBe(advanced);
  });

  // ── On-screen control pads ──
  // Until 2026-08-25 this file contained no touchstart/pointerdown of any kind, so
  // the two hand-flown phases — the graded landing and the moonwalk — could only be
  // played from a keyboard: unplayable on a tablet, and unplayable with a mouse
  // alone (the EVA's click-to-move is itself behind the M key).
  //
  // Each test asserts BOTH halves, because either one alone passes vacuously: every
  // button must be hit-testable at its own centre (an overlay creeping over the pad
  // is the realistic regression), and pressing it must reach the physics.
  // ★Scroll the pad into view BEFORE hit-testing: elementFromPoint returns null for a
  // point outside the viewport, and the phase containers are tall enough that the pad
  // sits below the fold in the harness. Without this every button reads as "covered"
  // and the test fails on geometry rather than on the product.
  const hitTest = async (page: any, sel: string) => {
    const first = page.locator(sel + ' button').first();
    if (await first.count()) await first.scrollIntoViewIfNeeded();
    return page.evaluate((s: string) => {
      const pad = document.querySelector(s);
      if (!pad) return null;
      return Array.from(pad.querySelectorAll('button')).map((b: any) => {
        const r = b.getBoundingClientRect();
        const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
        const top = document.elementFromPoint(cx, cy);
        return {
          label: (b.getAttribute('aria-label') || '').slice(0, 18),
          w: Math.round(r.width), h: Math.round(r.height),
          onScreen: cy >= 0 && cy <= window.innerHeight,
          hit: top === b,
          hitWas: top ? (top.tagName + (top.id ? '#' + top.id : '')) : 'nothing (off-viewport)',
        };
      });
    }, sel);
  };

  test('the landing can be flown without a keyboard', async ({ page }) => {
    await harness.mount(page, { moonMission: { missionPhase: 5, descentStarted: true } }, undefined, { expectCanvas: false });
    await page.waitForFunction(() => {
      const c = document.querySelector('canvas[data-descent-canvas="true"]') as HTMLCanvasElement;
      return c && c.dataset.descentVspeed !== undefined;
    }, null, { timeout: 20000 });

    const buttons = await hitTest(page, '[data-descent-pad]');
    expect(buttons, 'no flight control pad on the descent').not.toBeNull();
    expect(buttons.length).toBe(3);
    for (const b of buttons) {
      expect(b.onScreen, 'control never scrolled into view: ' + JSON.stringify(b)).toBe(true);
      expect(b.hit, 'flight control is covered by ' + b.hitWas + ': ' + JSON.stringify(b)).toBe(true);
      expect(Math.min(b.w, b.h), 'touch target too small: ' + JSON.stringify(b)).toBeGreaterThanOrEqual(40);
    }

    const flown = await page.evaluate(async () => {
      const cv = () => document.querySelector('canvas[data-descent-canvas="true"]') as HTMLCanvasElement;
      const read = () => ({ v: Number(cv().dataset.descentVspeed), fuel: Number(cv().dataset.descentFuel), thrust: Number(cv().dataset.descentThrust) });
      const btn = document.querySelectorAll('[data-descent-pad] button')[1] as HTMLElement;
      const before = read();
      btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
      const pressed = btn.getAttribute('aria-pressed');
      await new Promise((r) => setTimeout(r, 1200));
      const during = read();
      btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true }));
      return { before, during, pressed, released: btn.getAttribute('aria-pressed') };
    });

    expect(flown.pressed, 'THRUST did not report itself pressed').toBe('true');
    expect(flown.released, 'THRUST stayed pressed after release').toBe('false');
    expect(flown.during.thrust, 'holding THRUST never spun the engine up').toBeGreaterThan(0.3);
    expect(flown.during.fuel, 'the engine burned no fuel').toBeLessThan(flown.before.fuel);
    expect(flown.during.v, 'thrust did not slow the fall').toBeGreaterThan(flown.before.v);
  });

  test('the moonwalk can be walked without a keyboard', async ({ page }) => {
    await harness.mount(page, AT_EVA, EVA_READY);

    const buttons = await hitTest(page, '[data-eva-pad]');
    expect(buttons, 'no control pad on the lunar surface').not.toBeNull();
    expect(buttons.length).toBe(6);
    for (const b of buttons) {
      expect(b.onScreen, 'control never scrolled into view: ' + JSON.stringify(b)).toBe(true);
      expect(b.hit, 'surface control is covered by ' + b.hitWas + ': ' + JSON.stringify(b)).toBe(true);
      expect(Math.min(b.w, b.h), 'touch target too small: ' + JSON.stringify(b)).toBeGreaterThanOrEqual(40);
    }

    // ★The pad must not bury the controls it shares the bottom edge with. When it was
    // first added it sat directly on top of the rover's own Board button, and because
    // the pad has the higher z-index the hit test ABOVE still passed — the overlay
    // regression was only visible from underneath. So check the buried side too.
    const buried = await page.evaluate(() => ['eva-lrv-action', 'eva-lrv-sound'].map((id) => {
      const el = document.getElementById(id);
      if (!el) return { id, missing: true };
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { id, hit: top === el || el.contains(top as Node), coveredBy: top ? top.tagName + (top.getAttribute('aria-label') ? ' "' + top.getAttribute('aria-label')!.slice(0, 22) + '"' : '') : 'nothing' };
    }));
    for (const b of buried) {
      expect(b.missing, b.id + ' is gone').toBeFalsy();
      expect(b.hit, b.id + ' is covered by ' + b.coveredBy).toBe(true);
    }

    const steps = () => page.evaluate(() => {
      const el = document.getElementById('eva-steps');
      return el ? parseInt(String(el.textContent), 10) : null;
    });
    const before = await steps();
    expect(before).not.toBeNull();

    await page.evaluate(() => {
      const btn = document.querySelectorAll('[data-eva-pad] button')[1] as HTMLElement; // ◀ ▲ ▼ ▶ JUMP F
      btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    });
    const walked = await page.waitForFunction(
      (b: number) => {
        const el = document.getElementById('eva-steps');
        const n = el ? parseInt(String(el.textContent), 10) : null;
        return n !== null && n > b ? n : false;
      },
      before, { timeout: 20000 },
    ).catch(() => null);
    await page.evaluate(() => {
      const btn = document.querySelectorAll('[data-eva-pad] button')[1] as HTMLElement;
      btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true }));
    });
    expect(walked, 'the forward pad never moved the astronaut').not.toBeNull();

    // Release must stop him — a control left held walks the astronaut on his own.
    // Boots brake on regolith at mu g (1.46 m/s^2), so from a stride he glides a second
    // or more, as on Apollo: wait for the stop itself (a held control never gets there),
    // then check he stays put.
    await expect.poll(() => page.evaluate(() =>
      (document.querySelector('canvas[data-eva-canvas="true"]') as HTMLElement | null)?.dataset.evaGait || ''),
      { timeout: 15000, message: 'the astronaut never stopped after the pad was released' }).toBe('standing');
    await page.waitForTimeout(300);
    const a = await steps();
    await page.waitForTimeout(1800);
    expect(await steps(), 'the astronaut kept walking after the pad was released').toBe(a);
  });

  test('on a phone-width surface the pad does not bury the rover controls', async ({ page }) => {
    // ★The collision this guards only exists at narrow widths: the pad is centred, so
    // at 1280px it never reaches the bottom-left rover buttons, and the desktop test
    // above passes with or without the reserved band. Calibrated by poisoning the band
    // to 0 — this test fails there and the desktop one does not.
    // ★Resize #wrap, not the viewport: #wrap is fixed-size, so a viewport change leaves
    // the tool's container untouched and the test proves nothing.
    await page.goto(`${harness.url}/__harness`);
    await page.waitForFunction(() => !!(window as any).StemLab?._registry?.moonMission, null, { timeout: 30000 });
    await page.evaluate(() => {
      const w = document.getElementById('wrap')!;
      w.style.width = '390px';
      w.style.height = '700px';
    });
    await page.evaluate((d) => (window as any).__mount(d), AT_EVA);
    await page.waitForSelector('canvas[data-eva-canvas="true"]', { timeout: 30000 });
    await page.waitForTimeout(2500);
    // The bottom band sits below the fold in the harness; elementFromPoint returns null
    // outside the viewport, which reads as "covered" and fails on geometry alone.
    await page.locator('[data-eva-pad] button').first().scrollIntoViewIfNeeded();

    const rows = await page.evaluate(() => {
      const out: any[] = [];
      const check = (label: string, el: Element | null) => {
        if (!el) { out.push({ label, missing: true }); return; }
        const r = el.getBoundingClientRect();
        const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
        const top = document.elementFromPoint(cx, cy);
        out.push({
          label,
          onScreen: cy >= 0 && cy <= window.innerHeight,
          hit: top === el || el.contains(top as Node),
          coveredBy: top ? top.tagName + (top.getAttribute('aria-label') ? ' "' + top.getAttribute('aria-label')!.slice(0, 24) + '"' : '') : 'nothing',
        });
      };
      check('lrv-action', document.getElementById('eva-lrv-action'));
      check('lrv-sound', document.getElementById('eva-lrv-sound'));
      Array.from(document.querySelectorAll('[data-eva-pad] button')).forEach((b, i) => check('pad-' + i, b));
      return out;
    });

    for (const r of rows) {
      expect(r.missing, r.label + ' is missing').toBeFalsy();
      expect(r.onScreen, r.label + ' never rendered on screen').toBe(true);
      expect(r.hit, r.label + ' is covered by ' + r.coveredBy).toBe(true);
    }
  });

  test('the descent calls out altitude and rate, and names the limit you broke', async ({ page }) => {
    // The landing is the mission's one graded piloting task and it used to run in
    // silence: the only feedback was 9px monospace numbers painted inside the canvas,
    // which a screen-reader user cannot reach at all. Apollo flew this on the LMP's
    // voice, so callouts are both the historically right answer and the accessible one.
    await harness.mount(page, { moonMission: { missionPhase: 5, descentStarted: true } }, undefined, { expectCanvas: false });
    const strip = page.locator('[data-descent-callout]');
    await expect(strip).toHaveCount(1);
    await expect(strip).toHaveAttribute('role', 'status');
    await expect(strip).toHaveAttribute('aria-live', 'polite');

    const first = await page.waitForFunction(() => {
      const el = document.querySelector('[data-descent-callout]');
      const t = el ? String(el.textContent) : '';
      return t.length > 0 ? t : false;
    }, null, { timeout: 20000 }).then((h) => h.jsonValue());
    expect(String(first), 'the callout does not report altitude and rate').toMatch(/m\b.*down .*m\/s/);

    // It must actually track the descent, not print one line and stop.
    const changed = await page.waitForFunction((prev: string) => {
      const el = document.querySelector('[data-descent-callout]');
      const t = el ? String(el.textContent) : '';
      return t && t !== prev ? t : false;
    }, String(first), { timeout: 30000 }).then((h) => h.jsonValue());
    expect(String(changed)).not.toBe(String(first));

    // Fly it into the ground by doing nothing: the failure has to say WHY, because
    // "you crashed" teaches nothing and "you were coming down at 7, the limit is 3"
    // teaches the next attempt.
    const crash = await page.waitForFunction(() => {
      const el = document.querySelector('[data-descent-callout]');
      const t = el ? String(el.textContent) : '';
      return /HARD LANDING|CONTACT LIGHT/.test(t) ? t : false;
    }, null, { timeout: 120000 }).then((h) => h.jsonValue());
    expect(String(crash), 'the outcome never reached the callout strip').toMatch(/HARD LANDING/);
    expect(String(crash), 'the crash message does not name the limit that was broken').toMatch(/limit is [35]|limits are 3 and 5/);
    expect(String(crash), 'the crash message does not say how to try again').toMatch(/Retry Landing/);
  });

  test('mission sound can be muted, and muting silences every source', async ({ page }) => {
    // WCAG 1.4.2. Every phase transition starts a LOOPING noise bed plus radio chirps
    // on a timer, and before this there was no way to stop any of it.
    //
    // Counted at the Web Audio factories rather than asserted from state, because the
    // interesting claim is "nothing reaches the speakers", not "a flag is set". The
    // sound-ON leg is what stops the muted leg passing vacuously: if the tool made no
    // sound at all in this browser, both legs would read zero and prove nothing.
    const instrument = () => page.addInitScript(() => {
      (window as any).__audio = { nodes: 0 };
      const OC: any = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!OC) return;
      for (const fn of ['createOscillator', 'createBufferSource']) {
        const orig = OC.prototype[fn];
        OC.prototype[fn] = function (this: any, ...args: any[]) {
          (window as any).__audio.nodes++;
          return orig.apply(this, args);
        };
      }
    });
    const nodes = () => page.evaluate(() => (window as any).__audio.nodes);

    // Proceed to Orbit now waits for the ascent to reach orbit (it used to let a student
    // skip the launch), which takes ~30 s on a loaded machine. Wait for it rather than
    // seed a pause: the paused shortcut first created the audio context AT the click and
    // read zero nodes in a full-suite run, so keep the flow this test was proven on.
    test.setTimeout(300_000);
    const proceed = page.getByRole('button', { name: /Proceed to Orbit/i });

    // Leg 1 — sound on: advancing a phase must actually create audio nodes.
    await instrument();
    // Entering phase 2 can roll the Space Adaptation Syndrome event (30% on Pilot), which
    // holds the phase change and so its sound: leg 1 then failed at random, and leg 2
    // could pass for the wrong reason. Seeded as already resolved, the step is certain.
    const noEvent = { resolvedEvents: ['space_sickness'] };
    await harness.mount(page, { moonMission: Object.assign({ missionPhase: 1 }, noEvent) }, undefined, { expectCanvas: false });
    const soundBtn = page.locator('[data-moonmission-sound-toggle="true"]');
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(proceed).toBeEnabled({ timeout: 120_000 });
    await page.evaluate(() => (window as any).__audio.nodes = 0);
    await proceed.click();
    await page.waitForTimeout(1200);
    const loud = await nodes();
    expect(loud, 'the tool made no sound at all, so the muted check below would be vacuous').toBeGreaterThan(0);

    // Leg 2 — muted: the same transition must create none.
    await harness.destroy(page);
    await instrument();
    await harness.mount(page, { moonMission: Object.assign({ missionPhase: 1, soundOff: true }, noEvent) }, undefined, { expectCanvas: false });
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(soundBtn).toContainText('Mute sound');   // one name; aria-pressed carries the state
    await expect(proceed).toBeEnabled({ timeout: 120_000 });
    await page.evaluate(() => (window as any).__audio.nodes = 0);
    await proceed.click();
    await page.waitForTimeout(1200);
    expect(await nodes(), 'muted, but audio nodes were still created').toBe(0);

    // …and the ambience stays silent while the phase runs on (the chirp timer).
    await page.waitForTimeout(2500);
    expect(await nodes(), 'muted, but the radio chirp timer still fired').toBe(0);

    // Unmuting from the header brings the current phase's bed back.
    await soundBtn.click();
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');
    await page.waitForTimeout(600);
    expect(await nodes(), 'unmuting did not resume the phase ambience').toBeGreaterThan(0);
  });

  test('lunar insertion reports radio loss and requires measured capture before undocking', async ({ page }) => {
    await harness.mount(page, { moonMission: { missionPhase: 4, animPaused: true } }, undefined, { expectCanvas: false });
    await expect(page.getByRole('heading', { name: 'Brake into lunar orbit', exact: true })).toBeVisible();
    await expect(page.locator('[data-loi-proceed]')).toBeDisabled();
    await page.locator('[data-loi-milestone="ignition"]').click();
    await expect(page.locator('[data-loi-value="radio"]')).toHaveText('Loss of signal');
    await expect(page.locator('[data-loi-canvas]')).toHaveAttribute('data-loi-engine', 'on');
    await expect(page.locator('[data-loi-proceed]')).toBeDisabled();
    await page.locator('[data-loi-result]').click();
    await expect(page.locator('[data-loi-outcome="captured"]')).toContainText('GO for undocking');
    await expect(page.locator('[data-loi-proceed]')).toBeEnabled();
  });
});
