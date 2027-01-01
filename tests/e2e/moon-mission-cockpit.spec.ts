import { expect, test, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

// Exercise the actual STEAM wrapper, responsive app styles and keyboard order.
const harness = new GlHarness({
  toolFile: 'stem_lab/stem_tool_moonmission.js', toolId: 'moonMission',
  preScripts: ['stem_lab/stem_lab_module.js'], layout: 'document', appStyles: true,
  width: 1024, height: 768,
});
test.describe.configure({ timeout: 150_000 });
test.beforeAll(async () => harness.start());
test.afterAll(async () => harness.stop());
test.beforeEach(async ({ page }) => {
  await page.route('**/__harness', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace('return cfg.render(ctx);',
      "ctx.hostOwnsBack = true; return window.StemLab.renderTool('moonMission', ctx);");
    await route.fulfill({ response, body });
  });
});
test.afterEach(async ({ page }) => harness.destroy(page));

async function mount(page: Page, width: number, state: Record<string, unknown>) {
  await page.setViewportSize({ width, height: 740 });
  await page.goto(harness.url + '/__harness');
  await page.evaluate(data => {
    document.getElementById('wrap')!.style.width = '100%';
    (window as any)._alloGlobalMute = true;
    (window as any).__mount({ moonMission: { soundOff: true, ...data } });
  }, state);
  await expect(page.locator('[data-stem-tool-shell="moonMission"] [data-moonmission-tool]')).toBeVisible();
}
const state = (page: Page) => page.evaluate(() => (window as any).__toolData.moonMission);
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}

for (const view of [
  { name: 'Moon', phase: 0, asset: 'moon-lroc-color-2k.jpg', canvas: 'lunar-portrait', action: 'begin', x: .5, y: .5 },
  { name: 'Earth', phase: 6, asset: 'scale-earth-bluemarble-1k.png', canvas: 'earthrise', action: 'study', x: .27, y: .29 },
]) {
  test(view.name + ' is visible before the local map loads and repaints without taking focus', async ({ page }) => {
    // Hold the real asset until after the student can interact with the fallback.
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    const url = harness.url + '/stem_lab/assets/astronomy/' + view.asset;
    let requests = 0;
    await page.route(url, async route => {
      requests++;
      await pending;
      await route.continue();
    });
    const canvas = page.locator('[data-mm-' + view.canvas + ']');
    const button = page.locator('[data-mm-' + view.action + ']');
    const sample = () => canvas.evaluate((cv: HTMLCanvasElement, { x, y }) => {
      // Only sample the interior of the disc. Stars and labels are outside it.
      const rgba = cv.getContext('2d')!.getImageData(cv.width * x - 30, cv.height * y - 30, 60, 60).data;
      let visible = 0, total = 0;
      for (let i = 0; i < rgba.length; i += 4) {
        const light = rgba[i] + rgba[i + 1] + rgba[i + 2];
        if (rgba[i + 3] > 240 && light > 90) visible++;
        total += light;
      }
      return { visible, total };
    }, view);
    let initial;
    try {
      await mount(page, 390, { missionPhase: view.phase });
      await expect.poll(() => requests).toBe(1);
      await expect(button).toBeEnabled();
      await button.focus();
      initial = await sample();
      expect(initial.visible).toBeGreaterThan(500);
    } finally {
      release();
    }
    await expect.poll(async () => (await sample()).total).not.toBe(initial.total);
    expect((await sample()).visible).toBeGreaterThan(500);
    await expect(button).toBeFocused();
    expect(requests).toBe(1);
    await fits(page);
  });
}

test('Begin Mission fits below the STEAM navigation with host reading preferences', async ({ page }) => {
  await mount(page, 1366, {});
  // This lazy host stylesheet can arrive after the tool. Its minimum target
  // dimensions also apply to the native radio inside a tappable label.
  await page.addScriptTag({ path: require.resolve('../../ui_font_library_module.js') });
  await expect(page.locator('#alloflow-ui-font-library-css')).toHaveCount(1);
  // The full app sets line spacing after the tool loads. The embedded wrapper
  // alone does not account for the header, breadcrumb, gutters or scrollbar.
  await page.addStyleTag({ content: `
    #wrap :is(p,h2,h3,h4,span,button,input,label,summary) {
      line-height:1.6!important; letter-spacing:normal!important;
    }
  ` });
  await expect(page.getByRole('heading', { level: 2, name: 'Moon Mission' })).toHaveCount(1);
  await expect(page.locator('.mm-nav .mm-stage-number')).toContainText('01 / 10');
  const begin = page.locator('[data-mm-begin]');
  for (const [width, height, usableWidth, chrome] of [
    [1366, 768, 1276, 175], [1280, 720, 1198, 175], [820, 768, 737, 175],
    [320, 568, 281, 159], [1024, 600, 941, 175], [584, 640, 545, 138],
    [390, 844, 351, 162], [375, 667, 336, 159], [320, 640, 281, 159],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator('#wrap').evaluate((wrap, w) => { wrap.style.width = w + 'px'; }, usableWidth);
    const metrics = await begin.evaluate(b => {
      const tool = b.closest('[data-moonmission-tool]')!;
      const title = tool.querySelector('.mm-scene h3')!.getBoundingClientRect();
      const scene = tool.querySelector('.mm-scene')!.getBoundingClientRect();
      const labels = Array.from(tool.querySelectorAll('.mm-starter-chip'));
      return {
        bottom: b.getBoundingClientRect().bottom - tool.getBoundingClientRect().top,
        overflow: tool.scrollWidth - tool.clientWidth,
        titleRight: (title.right - scene.left) / scene.width,
        targets: labels.map(label => {
          const rect = label.getBoundingClientRect();
          return Math.min(rect.width, rect.height);
        }),
      };
    });
    expect(metrics.bottom + chrome, width + ' px').toBeLessThanOrEqual(height);
    expect(metrics.overflow, width + ' px').toBe(0);
    expect(metrics.targets).toHaveLength(6);
    expect(Math.min(...metrics.targets)).toBeGreaterThanOrEqual(44);
    if (width <= 390) expect(metrics.titleRight).toBeLessThan(height === 568 ? .75 : .66);
  }
  await begin.press('Enter');
  const countdown = page.locator('[data-launch-pause]');
  await expect(countdown).toHaveText('Start countdown');
  const canvas = page.locator('[data-launch-canvas]');
  const ready = () => canvas.evaluate((cv: HTMLCanvasElement) =>
    cv.width === cv.offsetWidth * 2 && cv.height === cv.offsetHeight * 2 &&
    cv.getContext('2d')!.getImageData(cv.width / 2, cv.height / 2, 1, 1).data[3] > 0);
  await expect.poll(ready).toBe(true);
  // Sampling only after layout settles misses the blank frames created when
  // a resize callback resets the bitmap after the current animation frame.
  const monitor = await canvas.evaluateHandle((cv: HTMLCanvasElement) => {
    const samples: number[] = [];
    const ro = new ResizeObserver(() => {
      samples.push(cv.getContext('2d')!.getImageData(cv.width / 2, cv.height / 2, 1, 1).data[3]);
    });
    ro.observe(cv);
    return { samples, ro };
  });
  // Moving between a phone and a landscape tablet used to hide the first
  // playback control below the entire canvas and its readings.
  for (const [width, height, usableWidth, chrome] of [
    [320, 640, 281, 159], [320, 568, 281, 159], [584, 640, 545, 138], [820, 768, 741, 175],
    [1024, 900, 941, 175], [1024, 768, 941, 175], [390, 844, 351, 162],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator('#wrap').evaluate((wrap, w) => { wrap.style.width = w + 'px'; }, usableWidth);
    const bottom = await countdown.evaluate(button =>
      button.getBoundingClientRect().bottom - button.closest('[data-moonmission-tool]')!.getBoundingClientRect().top);
    expect(bottom + chrome, width + ' px').toBeLessThanOrEqual(height);
    await expect.poll(ready).toBe(true);
    await expect(canvas).toHaveAttribute('data-launch-time', '-5');
    await fits(page);
  }
  const samples = await monitor.evaluate(({ samples, ro }) => { ro.disconnect(); return samples; });
  await monitor.dispose();
  expect(samples.length).toBeGreaterThanOrEqual(4);
  expect(Math.min(...samples), 'the launch pad must stay painted during resizing').toBe(255);
});

for (const [phase, selector, view] of [
  [1, '[data-launch-milestone="maxQ"]', '[data-launch-canvas]'],
  [9, '[data-mm-entry-marker="heat"]', '[data-entry-canvas]'],
] as const) {
  test('a phone keeps the selected milestone and its scene in view in phase ' + phase, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mount(page, 390, { missionPhase: phase, animPaused: true, entryAngle: -6.5 });
    const pane = page.locator('#wrap');
    await pane.evaluate(el => {
      el.setAttribute('data-stem-scroll-region', 'true');
      el.style.height = '650px';
      el.style.overflowY = 'auto';
    });
    const marker = page.locator(selector);
    await marker.evaluate(el => el.scrollIntoView({ block: 'center' }));
    const picture = page.locator(view);
    const before = await picture.evaluate(el => el.getBoundingClientRect().top);
    expect(before).toBeLessThan(-20);
    await marker.press('Enter');
    await expect(marker).toHaveAttribute('aria-current', 'step');
    await expect.poll(() => picture.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan(before + 20);
    await expect(picture).toBeInViewport({ ratio: .7 });
    await expect(marker).toBeInViewport({ ratio: 1 });
    await expect(marker).toBeFocused();
    if (phase === 1) {
      await page.locator('[data-launch-milestone="stage2"]').press('Enter');
      await page.locator('[data-launch-next]').press('Enter');
      await expect(page.locator('[data-launch-proceed]')).toBeFocused();
    }
  });
}

test('briefing fits a phone, restores focus after the flight plan, and takes a keyboard launch', async ({ page }) => {
  await mount(page, 320, {});
  const plan = page.locator('[data-mm-plan-toggle]');
  await plan.press('Enter');
  await expect(plan).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('[data-moonmission-control]')).toBeVisible();
  await fits(page);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(plan).toBeFocused();
  await expect(plan).toHaveAttribute('aria-expanded', 'false');
  const launch = page.locator('[data-mm-begin]');
  const box = (await launch.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(700);
  await page.locator('input[name="mm-difficulty"][value="pilot"]').press('ArrowLeft');
  await expect(page.locator('input[value="tourist"]')).toBeChecked();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('input[name="mm-maxq"]:checked')).toHaveCount(1);
  await page.keyboard.press('Tab');
  await expect(launch).toBeFocused();
  await fits(page);
  await launch.press('Enter');
  await expect(page.locator('[data-moonmission-phase-heading="1"]')).toBeFocused();
  expect((await state(page)).difficulty).toBe('tourist');
  const start = page.locator('[data-launch-pause]');
  const canvas = page.locator('[data-launch-canvas]');
  await expect(start).toHaveText('Start countdown');
  await expect(start).toBeInViewport({ ratio: 1 });
  await page.locator('[data-mm-on-pad] summary').press('Enter');
  await page.getByRole('button', { name: 'Clear prediction' }).press('Enter');
  await expect(page.locator('input[name="mm-maxq"]:checked')).toHaveCount(0);
  await page.locator('input[name="mm-maxq"][value="minute"]').press('Space');
  await expect(canvas).toHaveAttribute('data-launch-time', '-5');
  await start.press('Enter');
  await expect.poll(async () => Number(await canvas.getAttribute('data-launch-time'))).toBeGreaterThan(-5);
  await page.locator('[data-launch-milestone="maxQ"]').click();
  await expect(page.locator('[data-mm-forecast]')).toHaveAttribute('data-mm-forecast', 'match');
  await page.locator('[data-launch-milestone="stage1"]').click();
  await expect(page.locator('.mm-evidence')).toContainText(/from [0-9.]+ kPa at Max Q to [0-9.]+ kPa/);
  await fits(page);
});

for (const [stage, phase, changedPlan] of [['transit', 3, 'error'], ['loi', 4, 'flyby']] as const) {
  test(stage + ' preview changes a frozen drawing without recording the flight', async ({ page }) => {
    await mount(page, 320, { missionPhase: phase, animPaused: true });
    const canvas = page.locator('[data-' + stage + '-canvas]');
    const plan = page.locator('[data-mm-path-preview="' + stage + '"]');
    const time = 'data-' + stage + '-time';
    await expect(canvas).toHaveAttribute(time, '0');
    // Compare pixels inside the browser so the test covers invalidation of a
    // stopped canvas, even if the text updates correctly without a repaint.
    await canvas.evaluate((c: HTMLCanvasElement) => { (window as any).__held = c.toDataURL(); });
    const changed = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL() !== (window as any).__held);
    await plan.locator('summary').press('Enter');
    await expect.poll(changed).toBe(true);
    await expect(plan.locator('dd')).toHaveCount(1);
    await plan.locator('summary').press('Space');
    await expect.poll(changed).toBe(false);
    await plan.locator('summary').press('Enter');
    await page.locator('[data-' + stage + '-preset="' + changedPlan + '"]').click();
    await expect(plan.locator('dd')).toHaveCount(2);
    const values = await plan.locator('dd').allTextContents();
    expect(values[0]).not.toEqual(values[1]);
    await expect(canvas).toHaveAttribute(time, '0');
    await expect(page.locator('[data-' + stage + '-proceed]')).toBeDisabled();
    expect((await state(page))[stage + 'Result']).toBeFalsy();
    await fits(page);
  });
}

test('a pending event takes precedence and keyboard choices can be changed before checking', async ({ page }) => {
  await mount(page, 360, {
    missionPhase: 2, eventPhaseTarget: 3, showQuiz: true, quizIdx: 0, animPaused: true,
    activeEvent: { title: 'Check the power supply', id: 'power', scenario: 'An instrument has lost power.',
      stemConcepts: ['Electricity'], options: [{ label: 'Test the circuit', quality: 'optimal', xp: 5,
        effects: { morale: 5 }, scienceReward: 'A closed circuit can carry current.' }] },
  });
  await expect(page.locator('[data-mm-quiz]')).toHaveCount(0);
  await page.locator('[data-moonmission-event-card] button').first().press('Enter');
  await expect(page.locator('[data-moonmission-event-outcome]')).toBeFocused();
  await expect(page.locator('[data-mm-quiz]')).toHaveCount(0);
  await page.locator('[data-moonmission-event-outcome] button').press('Enter');
  await expect(page.locator('[data-moonmission-phase-heading="3"]')).toBeFocused();
  const check = page.locator('[data-mm-quiz-check]');
  const answers = page.locator('input[name="mm-quiz-answer"]');
  await expect(check).toBeDisabled();
  const before = (await state(page)).missionXP;
  await answers.nth(1).press('Space');
  await page.keyboard.press('ArrowUp');
  const answer = page.getByRole('radio', { name: /384,400 km/ });
  await expect(answer).toBeChecked();
  expect((await state(page)).missionXP).toBe(before);
  await page.locator('[data-mm-quiz] summary').click();
  await expect(check).toBeHidden();
  await page.locator('[data-mm-quiz] summary').click();
  await expect(answer).toBeChecked();
  await check.press('Enter');
  await expect(page.locator('[data-mm-quiz-feedback]')).toContainText('Correct');
  await expect(answers.first()).toBeDisabled();
  await expect(page.locator('[data-mm-quiz-next]')).toBeFocused();
  expect((await state(page)).missionXP).toBe(before + 10);
  await page.keyboard.press('Enter');
  await expect(page.locator('#mm-quiz-prompt')).toBeFocused();
  await expect(check).toBeDisabled();
  await expect(page.locator('[data-mm-quiz] input:checked')).toHaveCount(0);
  await fits(page);
});

test('the cabin and lander buttons share a pause and both honor an explicit hold', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mount(page, 390, { missionPhase: 5, descentStarted: true, animPaused: true });
  const canvas = page.locator('[data-descent-canvas]');
  const cabin = page.locator('[data-moonmission-anim-toggle]');
  const lander = page.locator('[data-descent-pause]');
  const altitude = async () => Number(await canvas.getAttribute('data-descent-alt'));
  await expect(canvas).toHaveAttribute('data-descent-paused', 'true');
  await expect(lander).toHaveAttribute('aria-pressed', 'true');
  const start = await altitude();
  expect(start).toBeGreaterThan(0);
  await cabin.press('Enter');
  await expect(lander).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(altitude).toBeLessThan(start);
  await lander.press('Space');
  await expect(cabin).toHaveAttribute('aria-pressed', 'true');
  await expect(canvas).toHaveAttribute('data-descent-paused', 'true');
  const held = await altitude();
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(await altitude()).toBe(held);
  await cabin.press('Space');
  await expect(canvas).toHaveAttribute('data-descent-paused', 'false');
  await expect.poll(altitude).toBeLessThan(held);
  await fits(page);
});

test('a student without WebGL can compare rocks and keep an observation without banking samples', async ({ page }) => {
  // Let the renderer request a context and fail, as it does with hardware
  // acceleration disabled. Leave the 2D specimen illustrations available.
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype;
    canvas.getContext = new Proxy(canvas.getContext, {
      apply(getContext, target, args) {
        if (target.matches('[data-eva-canvas]') && /webgl/i.test(args[0])) return null;
        return Reflect.apply(getContext, target, args);
      },
    });
  });
  await mount(page, 320, { missionPhase: 6, difficulty: 'tourist', evaStarted: true, missionXP: 55 });
  await expect(page.getByRole('button', { name: 'Retry 3D Mode' })).toBeVisible();
  await expect(page.locator('[data-mm-recovery-title]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-mm-study]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-mm-study-title]')).toBeFocused();
  await expect(page.locator('[data-eva-canvas], [data-mm-walk-pause]')).toHaveCount(0);
  await expect(page.locator('.mm-specimen-card canvas')).toHaveCount(2);
  await page.getByRole('button', { name: 'Next specimen for A' }).press('Space');
  await expect(page.locator('#mm-material-A')).toHaveText('Breccia');
  await expect(page.locator('#mm-material-B')).toHaveText('Basalt');
  const note = 'Breccia has fragments. Basalt formed from lava.';
  await page.locator('#mm-rock-note').fill(note);
  const saved = await state(page);
  expect(saved.lunarSamples || []).toEqual([]);
  expect(saved.missionXP).toBe(55);
  await fits(page);
  await harness.destroy(page);
  await mount(page, 320, saved);
  await expect(page.locator('#mm-rock-note')).toHaveValue(note);
  await expect(page.locator('#mm-material-A')).toHaveText('Breccia');
  await page.locator('.mm-walk-end button').press('Enter');
  await expect(page.locator('[data-moonmission-phase-heading="7"]')).toBeVisible();
  await harness.destroy(page);
  await mount(page, 390, { ...saved, missionPhase: 10 });
  await expect(page.locator('.mm-return-note')).toContainText(note);
  expect(await page.locator('[data-moonmission-report-text]').inputValue()).toContain(note);
  await page.getByRole('button', { name: 'Fly Another Mission' }).click();
  await expect(page.locator('[data-mm-begin]')).toBeVisible();
  const fresh = await state(page);
  expect(fresh.reflection).toBeFalsy();
  expect(fresh.evaStudy).toBeFalsy();
  expect(fresh.evaPair).toBeFalsy();
  expect(fresh.webglError).toBeFalsy();
});

test('a blocked clipboard still allows keyboard access to the full report and observations', async ({ page }) => {
  const geology = 'The darker basalt has a finer grain.';
  const reflection = 'I started braking when the speed was still high.';
  await mount(page, 320, { missionPhase: 10, reflection: { geology } });
  await page.locator('#mm-reflect-mattered').fill(reflection);
  await page.evaluate(() => {
    (window as any).StemLab.writeClipboard = () => Promise.reject(new Error('Clipboard unavailable'));
  });
  await page.getByRole('button', { name: 'Copy flight report' }).press('Enter');
  await expect.poll(() => page.evaluate(() =>
    (window as any).__events.toasts.some((t: { message: string }) => t.message.includes('Show the report text'))
  )).toBe(true);
  await page.getByText('Show the report text', { exact: true }).press('Enter');
  await page.keyboard.press('Tab');
  const text = page.getByRole('textbox', { name: 'Flight report text' });
  await expect(text).toBeFocused();
  await expect(text).toHaveJSProperty('readOnly', true);
  const selected = await text.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd));
  expect(selected).toBe(await text.inputValue());
  expect(selected).toContain(geology);
  expect(selected).toContain(reflection);
  await fits(page);
});

test('compare entry tracks, inspect peak heating, and keep one flight when replaying', async ({ page }) => {
  await mount(page, 390, { missionPhase: 8, animPaused: true, missionStartTime: Date.now() - 120000 });
  const track = page.locator('[data-mm-selected-path]');
  const reference = await track.getAttribute('d');
  await page.locator('[data-entry-preset="shallow"]').click();
  await expect(track).not.toHaveAttribute('d', reference!);
  const comparison = page.locator('[data-mm-reference-path]');
  await expect(comparison).toBeVisible();
  expect(await comparison.getAttribute('d')).not.toBe(await track.getAttribute('d'));
  await fits(page);
  await page.locator('[data-entry-preset="reference"]').click();
  await expect(comparison).toHaveCount(0);
  await expect(track).toHaveAttribute('d', reference!);
  await page.locator('[data-return-arrival]').click();
  await page.locator('[data-entry-begin]').click();
  const heat = page.locator('[data-mm-entry-marker="heat"]');
  await heat.press('Enter');
  await expect(heat).toHaveAttribute('aria-current', 'step');
  expect((await state(page)).entryPaused).toBe(true);
  await page.locator('[data-entry-result]').click();
  await page.locator('[data-entry-complete]').click();
  await expect(page.locator('.mm-welcome')).toContainText('Splashdown');
  expect((await state(page)).missionPausedAt).toBeGreaterThan(0);
  await fits(page);
  await page.getByRole('button', { name: 'Fly Another Mission' }).click();
  await expect(page.locator('[data-mm-begin]')).toBeVisible();
  expect((await state(page)).flightHistory).toHaveLength(1);
  expect((await state(page)).missionPausedAt).toBe(0);
});
