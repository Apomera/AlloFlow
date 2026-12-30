import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';
import { openCoasterSettings, closeCoasterSettings } from './helpers/coaster_settings';
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_coasterlab.js', toolId: 'coasterLab', width: 1440, height: 960,
  probes: "document.head.insertAdjacentHTML('beforeend', '<style>#wrap{width:100%}.clab-root{width:100%;height:100vh!important}</style>');" });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });
test('phone layout keeps the track, meters, build guidance and quick views reachable', async ({ page }) => {
  test.setTimeout(150000);
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 680 });
  await harness.mount(page, {}, "document.querySelector('[aria-label=\"Coaster Lab 3-D designer\"]')._lab");
  const analysis = () => page.evaluate(() => JSON.stringify((document.querySelector('[aria-label="Coaster Lab 3-D designer"]') as any)._lab.analysis()));
  const baseline = await analysis();
  const guide = page.locator('.clab-physics-guide > summary');
  const quick = page.locator('.clab-physics-guide .clab-starter-chip');
  await expect(guide).toBeVisible();
  await expect(quick.first()).toBeHidden();
  await guide.focus();
  await page.keyboard.press('Enter');
  await expect(quick).toHaveCount(5);
  await page.locator('.clab-physics-guide .clab-starter-label').click();   // the five views fold inside the guide
  for(const chip of await quick.all()) await expect(chip).toBeVisible();
  await quick.last().click();
  await guide.click();
  await expect(quick.last()).toBeHidden();
  await expect(page.locator('#clab-guidedAction')).toBeVisible();
  await expect(page.locator('#clab-guidedAction')).toBeEnabled();
  const instructions = page.locator('#clab-guidedWelcome .clab-build-instructions summary');
  await instructions.click();
  await expect(page.locator('#clab-guidedWelcome .clab-build-instructions')).toHaveJSProperty('open', true);
  await instructions.click();
  for(const [width, height] of [[320, 680], [390, 844], [1150, 850]]){
    await page.setViewportSize({ width, height });
    const screen = await page.evaluate(async () => {
      // Let the resize observer and the camera's next animation frame run.
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      const bounds = (id: string) => document.getElementById('clab-' + id)!.getBoundingClientRect();
      const view = bounds('gl'), dock = bounds('viewTools'), meters = bounds('hud');
      return { width: innerWidth, shell: document.querySelector('.clab-workbench-shell')!.clientWidth,
        direction: getComputedStyle(document.getElementById('clab-side')!.parentElement!).flexDirection,
        narrow: matchMedia('(max-width:760px)').matches,
        side: bounds('side').width, stage: bounds('viewport').width,
        overflow: document.documentElement.scrollWidth - innerWidth, viewHeight: view.height,
        viewWidth: view.width, gap: dock.top - view.bottom, meterGap: meters.top - dock.bottom };
    });
    expect(screen.overflow).toBeLessThanOrEqual(0);
    expect(screen.viewWidth, JSON.stringify(screen)).toBeGreaterThanOrEqual(290);
    expect(screen.viewHeight, JSON.stringify(screen)).toBeGreaterThanOrEqual(200);
    expect(screen.gap).toBeGreaterThanOrEqual(-0.5);
    expect(screen.meterGap).toBeGreaterThanOrEqual(-0.5);
    await page.locator('#clab-btnFitCoaster').click();
    await expect.poll(() => page.evaluate(() => {
      const framing = (document.querySelector('[aria-label="Coaster Lab 3-D designer"]') as any)._lab.cameraFraming();
      return framing.autoFit && framing.maxX < 0.86 && framing.maxY < framing.paddingY;
    })).toBe(true);
  }
  expect(await analysis()).toBe(baseline);
  expect(errors).toEqual([]);
});
test('all five starting actions fit above the track on a returning phone visit', async ({ page }) => {
  test.setTimeout(100000);
  await page.addInitScript(() => { localStorage.setItem('coaster_lab_onboarding_v1', 'complete'); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 680 });
  await harness.mount(page, {}, "document.querySelector('[aria-label=\"Coaster Lab 3-D designer\"]')._lab");
  const card = page.locator('#clab-buildStart');
  await expect(card).toBeVisible();
  for (const [width, height] of [[320, 680], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => card.evaluate(el => {
      const side = document.getElementById('clab-side')!.getBoundingClientRect();
      return Array.from(el.querySelectorAll('button')).filter(button => {
        const r = button.getBoundingClientRect();
        return r.top >= side.top && r.bottom <= side.bottom && r.left >= 0 && r.right <= innerWidth && r.height >= 44;
      }).length;
    })).toBe(5);
  }
  await card.locator('summary').press('Enter');
  await expect(card.locator('ol')).toBeVisible();
  await card.locator('summary').press('Enter');
  await expect(card.locator('ol')).toBeHidden();
});
test('fitted views keep the track visible and preserve manual camera control', async ({ page }, testInfo) => {
  test.setTimeout(180000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { localStorage.setItem('coaster_lab_onboarding_v1', 'complete'); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 960 });
  await harness.mount(page, {}, "document.querySelector('[aria-label=\"Coaster Lab 3-D designer\"]')._lab");
  const state = () => page.evaluate(() => (document.querySelector('[aria-label="Coaster Lab 3-D designer"]') as any)._lab.cameraFraming());
  const fits = async () => {
    await expect.poll(async () => { const s = await state(); return s.autoFit && s.maxX < 0.87 && s.maxY < s.paddingY + 0.01 && s.minZ > -1 && s.maxZ < 1; }).toBe(true);
  };
  await fits();
  await openCoasterSettings(page);
  await page.locator('#clab-visualTheme').selectOption('daylight');
  await page.locator('#clab-btnSceneFocus').click();
  await closeCoasterSettings(page); // "Restore panels" now waits in the bar
  for(const [id, angle] of [['clab-btnFitCoaster', 0.42], ['clab-btnTopView', 1.55], ['clab-btnSideView', 0.08]] as const){
    const button = page.locator('#' + id); await button.focus(); await page.keyboard.press('Enter');
    await expect(button).toBeFocused();
    await expect.poll(async () => (await state()).phi).toBe(angle);
    await fits();
    await page.screenshot({ path: testInfo.outputPath(id + '.png') });
  }
  await page.locator('#clab-btnFitCoaster').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await fits();
  await expect(page.locator('#clab-viewTools')).toBeInViewport();
  await page.screenshot({ path: testInfo.outputPath('coaster-phone-fitted.png') });
  const box = (await page.locator('#clab-gl').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, -120);
  await expect.poll(async () => (await state()).autoFit).toBe(false);
  const manual = await state();
  await page.setViewportSize({ width: 1000, height: 800 });
  await expect.poll(async () => (await state()).radius).toBeCloseTo(manual.radius, 6);
  await page.locator('#clab-btnFitCoaster').click(); await fits();
  await page.locator('#clab-btnCam').click();
  await expect.poll(async () => (await state()).mode).toBe('onboard');
  await page.locator('#clab-btnTopView').click(); await fits();
  await expect.poll(async () => (await state()).mode).toBe('orbit');
  await page.locator('#clab-btnSceneFocus').click(); await fits();
  await expect(page.locator('#clab-side')).toBeVisible();
  await page.locator('#clab-btnGuide').click();
  await expect(page.locator('#clab-viewTools')).toBeHidden();
  await page.locator('#clab-btnGuideClose').click();
  await expect(page.locator('#clab-viewTools')).toBeVisible();
  expect(errors).toEqual([]);
});
