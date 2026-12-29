import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';
// The physics lens, the ghost races, other worlds, the test bench and the trackside camera,
// used the way a student uses them.
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_coasterlab.js', toolId: 'coasterLab', width: 1440, height: 960,
  probes: "document.head.insertAdjacentHTML('beforeend', '<style>#wrap{width:100%}.clab-root{width:100%;height:100vh!important}</style>');" });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

const ROOT = '[aria-label="Coaster Lab 3-D designer"]';
const lab = (page: Page, read: string) => page.evaluate(([root, code]) => new Function('L', 'return ' + code)((document.querySelector(root) as any)._lab), [ROOT, read]);
async function open(page: Page, size = { width: 1440, height: 960 }) {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { localStorage.setItem('coaster_lab_onboarding_v1', 'complete'); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(size);
  await harness.mount(page, {}, `document.querySelector('${ROOT}')._lab`);
  return errors;
}

test('the physics lens walks the track, tours it, and closes from the keyboard', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const errors = await open(page), panel = page.locator('#clab-lens'), stop = page.locator('#clab-lensStop');
  await expect(panel).toBeHidden();
  await page.locator('#clab-btnLens').click();
  await expect(panel).toBeVisible();
  await expect(page.locator('#clab-lensStory')).not.toBeEmpty();

  // the tour starts at the first stop and every stop has a question
  const count = Number((await stop.textContent())!.match(/(\d+)(?: stops|(?= ·))/)![1]);
  expect(count).toBeGreaterThanOrEqual(6);
  const names = new Set<string>();
  for(let i = 0; i < count; i++){
    await page.locator('#clab-lensNext').click();
    await expect(stop).toContainText('of ' + count);
    await expect(page.locator('#clab-lensAsk')).toBeVisible();
    names.add((await stop.textContent())!);
  }
  expect(names.size).toBe(count);

  // the slider moves the train, and the drawings follow
  const before = await page.locator('#clab-lensSide svg').getAttribute('aria-label');
  await page.locator('#clab-lensWalk').focus();
  for(let i = 0; i < 6; i++) await page.keyboard.press('PageUp');
  await expect(page.locator('#clab-lensSide svg')).not.toHaveAttribute('aria-label', before!);
  await page.locator('#clab-lensMath summary').click();
  await expect(page.locator('#clab-lensRows dt').first()).toBeVisible();
  await panel.screenshot({ path: testInfo.outputPath('lens.png') });

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.locator('#clab-btnLens')).toBeFocused();
  expect(errors).toEqual([]);
});

test('a ghost race answers a guess without counting as a test run, and is remembered', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await page.locator('#clab-tab-lab-btn').click();
  const card = page.locator('[data-lab-q="mass"]'), go = card.locator('[data-lab-race]');
  await card.locator('summary').first().click();
  await expect(go).toBeDisabled();                       // no guess yet
  await card.getByLabel('The full train').check();
  await go.click();
  await expect(go).toHaveText('Skip to the result');
  expect(await lab(page, 'L.ghost().name')).toBe('Empty train');
  await go.click();
  await expect(card.locator('.clab-q-verdict')).toContainText('they tie');
  await expect(card.locator('tbody tr').first().locator('td').first()).toHaveText(await card.locator('tbody tr').first().locator('td').last().innerText());
  await card.locator('.clab-q-math summary').click();
  await expect(card.locator('.clab-q-math dd').last()).toContainText('√(2 × g × drop)');
  await expect(page.locator('#clab-labProgress')).toHaveText('1 of 13 tested');
  // an experiment is not a test run, a record or a report
  await expect(page.locator('.clab-telemetry-pill', { hasText: 'Test Runs' })).toContainText('0');
  expect(await page.evaluate(() => localStorage.getItem('coaster_lab_missions_v1') || '{}')).not.toContain('first');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('coaster_lab_big_questions_v1')!))).toEqual({ mass: { matched: false, used: false } });
  // then the same idea in a new place: a miss gets a hint, a hit is remembered
  await card.getByRole('button', { name: 'The bowling ball' }).click();
  await expect(card.locator('.clab-next-note')).toContainText('Not quite');
  await expect(card.locator('.clab-q-state')).toHaveText('Tested');
  await card.getByRole('button', { name: 'They land together' }).click();
  await expect(card.locator('.clab-next-note')).toContainText('Yes!');
  await expect(card.locator('.clab-q-state')).toHaveText('Tested and used');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('coaster_lab_big_questions_v1')!).mass.used)).toBe(true);
  await page.locator('#clab-tab-lab').screenshot({ path: testInfo.outputPath('race-result.png') });
  expect(errors).toEqual([]);
});

test('a ride on the Moon is slower, and everything comes home afterwards', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await page.locator('#clab-tab-lab-btn').click();
  const card = page.locator('[data-lab-q="worlds"]');
  await card.locator('summary').first().click();
  await card.locator('[data-lab-world="moon"]').click();
  await expect(page.locator('#clab-worldPill')).toBeVisible();
  await expect(page.locator('#clab-worldName')).toContainText('Moon');
  await card.getByLabel('Slower than on Earth').check();
  await card.locator('[data-lab-race]').click();
  await card.locator('[data-lab-race]').click();
  await expect(card.locator('.clab-q-verdict')).toHaveAttribute('data-matched', 'true');
  const speeds = await lab(page, '[L.labResults().main.maxV, L.labResults().ghost.maxV]');
  expect(speeds[0]).toBeLessThan(speeds[1] * 0.6);
  await page.locator('#clab-worldHome').click();
  await expect(page.locator('#clab-worldPill')).toBeHidden();
  expect(await lab(page, 'L.world()')).toBe('earth');
  expect(await page.evaluate(() => localStorage.getItem('coaster_lab_theme'))).not.toBe('moon');
  expect(errors).toEqual([]);
});

test('while a train runs, its guess, its track and its world stay as they are', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await page.locator('#clab-tab-lab-btn').click();
  const card = page.locator('[data-lab-q="mass"]');
  await card.locator('summary').first().click();
  await card.getByLabel('The full train').check();
  await card.locator('[data-lab-race]').click();
  await expect(card.getByLabel('They tie')).toBeDisabled();
  // an earlier design is waiting in the undo history, but not under a moving train
  const length = await lab(page, 'L.trackInfo().length');
  await page.keyboard.press('Control+z');
  expect(await lab(page, 'L.trackInfo().length')).toBe(length);
  await card.locator('[data-lab-race]').click();
  await expect(card.locator('.clab-q-verdict')).toHaveAttribute('data-matched', 'false');
  await expect(card.getByLabel('They tie')).toBeEnabled();

  // picking another look during a ride on the Moon waits for the way home
  await lab(page, "(L.visitWorld('moon'), L.startQuestion('worlds'))");
  await page.locator('#clab-worldHome').click();
  expect(await lab(page, 'L.world()')).toBe('moon');
  await page.locator('#clab-visualTheme').evaluate(select => { (select as HTMLSelectElement).value = 'daylight'; select.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(await lab(page, 'L.visualPresentation().theme')).toBe('moon');
  await page.locator('#clab-btnRun').click();
  await page.locator('#clab-worldHome').click();
  expect(await lab(page, '[L.world(), L.visualPresentation().theme]')).toEqual(['earth', 'daylight']);
  expect(await page.evaluate(() => localStorage.getItem('coaster_lab_theme'))).toBe('daylight');
  expect(errors).toEqual([]);
});

test('Listen buttons read the question first, and what happened afterwards', async ({ page }) => {
  test.setTimeout(240000);
  await page.addInitScript(() => { (window as any).said = []; (window as any).StemListen = { speak: (text: string) => (window as any).said.push(text) }; });
  await open(page);
  await page.locator('#clab-tab-lab-btn').click();
  const card = page.locator('[data-lab-q="stop"]'), last = () => page.evaluate(() => (window as any).said.at(-1) as string);
  await card.locator('summary').first().click();
  await card.locator('[data-lab-say]').click();
  expect(await last()).toContain('How far does the fast one travel');
  expect(await last()).toContain('Four times as far.');
  await card.locator('input[type="radio"]').nth(0).check();
  await card.locator('[data-lab-bench]').click();
  await expect(card.locator('.clab-q-verdict')).toBeVisible();
  await card.locator('[data-lab-say]').click();
  expect(await last()).toContain('four times as far');
  expect(await last()).toContain('Use the idea.');
  await page.locator('#clab-btnLens').click();
  await page.locator('#clab-lensListen').click();
  expect((await last()).length).toBeGreaterThan(30);
  // the buttons that move the train also tell a screen reader what is there
  await page.locator('[data-lens-spot="heavy"]').click();
  await expect(page.locator('#clab-lensSay')).toContainText('Heaviest spot.');
});

test('students keep notes in their own words, copy them, and hand the computer to the next student', async ({ page }) => {
  test.setTimeout(240000);
  await page.addInitScript(() => { (window as any).StemLab = Object.assign((window as any).StemLab || {}, { writeClipboard: async (text: string) => { (window as any).copied = text; } }); });
  const errors = await open(page);
  await page.locator('#clab-tab-lab-btn').click();
  const card = page.locator('[data-lab-q="stop"]'), tools = page.locator('#clab-labNotes');
  await expect(tools).toBeHidden();   // nothing to copy yet
  await card.locator('summary').first().click();
  await card.locator('input[type="radio"]').nth(2).check();
  await card.locator('[data-lab-bench]').click();
  const words = card.locator('[data-lab-words]');
  await words.fill('Speed counts <b>twice</b>, so "4 times" & more heat.');
  await page.locator('#clab-labCopy').click();
  await expect(page.locator('#clab-labCopied')).toContainText('Copied');
  const copied = await page.evaluate(() => (window as any).copied as string);
  expect(copied).toContain('1 of 13 big questions tested');
  expect(copied).toContain('My first guess: matched the test');
  expect(copied).toContain('In my words: Speed counts <b>twice</b>, so "4 times" & more heat.');

  // the words come back as plain text when the test runs again
  await card.locator('[data-lab-bench]').click();
  await expect(card.locator('[data-lab-bench]')).toBeEnabled();
  await expect(words).toHaveValue('Speed counts <b>twice</b>, so "4 times" & more heat.');
  await expect(card.locator('.clab-q-words b')).toHaveCount(1);

  await page.evaluate(() => { const w = window as any; w.AlloModules = { ...w.AlloModules, ConfirmDialog: { ConfirmDialog() {} } }; w.AlloFlowUX = { ...w.AlloFlowUX, confirm: async () => true }; });
  await page.locator('#clab-labClear').click();
  await expect(page.locator('#clab-labProgress')).toHaveText('None tested yet');
  await expect(tools).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('coaster_lab_big_questions_v1'))).toBe('{}');
  expect(errors).toEqual([]);
});

test('the mixed review opens after three questions, explains every answer, and works from the keyboard', async ({ page }) => {
  test.setTimeout(240000);
  await page.addInitScript(() => localStorage.setItem('coaster_lab_big_questions_v1', JSON.stringify({ stop: { matched: true, used: false }, sound: { matched: false, used: true } })));
  const errors = await open(page), go = page.locator('#clab-reviewGo'), box = page.locator('#clab-reviewBox');
  await page.locator('#clab-tab-lab-btn').click();
  await expect(page.locator('#clab-reviewHint')).toContainText('Test 3 big questions first');
  await expect(go).toBeHidden();
  const card = page.locator('[data-lab-q="ramp"]');
  await card.locator('summary').first().click();
  await card.locator('input[type="radio"]').nth(1).check();
  await card.locator('[data-lab-bench]').click();
  await expect(card.locator('.clab-q-verdict')).toBeVisible();
  await go.click();
  let missed = '';
  for (let i = 1; i <= 3; i++) {
    await expect(page.locator('#clab-reviewHint')).toHaveText(`Question ${i} of 3`);
    await expect(box.locator('.clab-review-ask')).toBeFocused();
    await expect(box.locator('[data-review]')).toHaveCount(3);
    // get the first one wrong, the others right
    await box.locator(i === 1 ? '[data-review="1"]' : '[data-review="0"]').press('Enter');
    await expect(box.locator('.clab-next-note')).toContainText(i === 1 ? 'Not quite. The answer is:' : '✓ Yes!');
    await expect(box.locator('[data-review]').first()).toBeDisabled();
    await expect(go).toBeFocused();
    await go.press('Enter');
  }
  await expect(box).toContainText('2 of 3 right.');
  const back = box.locator('[data-review-back]');
  await expect(back).toHaveCount(1);
  missed = (await back.getAttribute('data-review-back'))!;
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('coaster_lab_big_questions_v1')!));
  expect(Object.keys(saved).filter(id => !saved[id].again)).toEqual([missed]);
  await back.click();
  await expect(page.locator(`[data-lab-q="${missed}"]`)).toHaveAttribute('open', '');
  await expect(go).toHaveText('Another round');
  expect(errors).toEqual([]);
});

test('the countdown never covers the pause and speed buttons', async ({ page }) => {
  test.setTimeout(240000);
  for (const size of [{ width: 1440, height: 960 }, { width: 390, height: 844 }]) {
    await open(page, size);
    await page.emulateMedia({ reducedMotion: 'no-preference' });   // reduced motion skips the countdown
    // every painted frame of the real countdown: how far below the strip is it?
    const gaps = await page.evaluate(async () => {
      const count = document.querySelector('#clab-dispatch') as HTMLElement, strip = document.querySelector('#clab-lapHud')!, out: number[] = [];
      (document.querySelector('#clab-btnRun') as HTMLElement).click();
      for (let i = 0; i < 900 && !(out.length && count.hidden); i++) {
        await new Promise(r => requestAnimationFrame(r));
        if (!count.hidden) out.push(count.getBoundingClientRect().top - strip.getBoundingClientRect().bottom);
      }
      return out;
    });
    expect(gaps.length, JSON.stringify(size)).toBeGreaterThan(0);
    expect(Math.min(...gaps), JSON.stringify(size)).toBeGreaterThanOrEqual(0);
    await expect(page.locator('#clab-timeBar')).toBeVisible();
    await page.locator('#clab-btnSlow').click();
    await expect(page.locator('#clab-btnSlow')).toHaveText('Speed: half');
    await harness.destroy(page);
  }
});

test('the box a student types in stays in view when a phone changes size', async ({ page }) => {
  test.setTimeout(240000);
  await page.addInitScript(() => localStorage.setItem('coaster_lab_physics_pit_v1', JSON.stringify({ experiment: 'energy', stops: { energy: { choice: 0, checked: 0, notebook: { change: 'a', fixed: 'b', prediction: 'c', baseline: 'd', revised: '', explanation: '' } } } })));
  const errors = await open(page);
  const box = page.locator('[data-pit-note="revised"]');
  // is the middle of the box really what a finger would touch?
  const reachable = () => box.evaluate(el => { const r = el.getBoundingClientRect(); return el === document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-pit-continue]').click();
  await expect(box).toBeFocused();
  for (const size of [{ width: 700, height: 900 }, { width: 390, height: 844 }, { width: 390, height: 760 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(1500);
    expect(await reachable(), JSON.stringify(size)).toBe(true);
  }
  // a student who scrolled away on purpose is left alone
  await page.locator('#clab-tab-build').evaluate(el => { el.scrollTop = 0; });
  await page.waitForTimeout(500);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1500);
  expect(await page.locator('#clab-tab-build').evaluate(el => el.scrollTop)).toBeLessThan(150);
  expect(errors).toEqual([]);
});

test('a marble loop built on the table can be worked out, by keyboard, and cleared', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await page.locator('#clab-tab-lab-btn').click();
  await page.locator('#clab-table > summary').press('Enter');
  const say = page.locator('#clab-tableSay');
  await page.locator('#clab-tableLoop').pressSequentially('20');
  await expect(say).toBeEmpty();
  await page.keyboard.press('Tab');
  await page.keyboard.type('36');
  await expect(say).toContainText('could start at 27');
  await expect(say).toContainText('About 25%');
  await page.locator('#clab-tableStart').fill('15');
  await expect(say).toContainText('too low without a push');
  await page.locator('#clab-tableLoop').fill('');
  await expect(say).toBeEmpty();
  expect(errors).toEqual([]);
});

test('a ride report leads to a question that fits the ride', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await lab(page, 'L.fastRun(false, false)');
  await page.locator('#clab-tab-report-btn').click();
  const ask = page.locator('[data-report-question]');
  await expect(ask).toHaveText('Why are loops teardrop shaped?');
  await ask.click();
  const card = page.locator('[data-lab-q="loop"]');
  await expect(card).toHaveAttribute('open', '');
  await expect(card.locator('summary').first()).toBeFocused();
  await card.locator('input[type="radio"]').nth(1).check();
  await card.locator('[data-lab-bench]').click();
  await expect(card.locator('.clab-q-verdict')).toHaveAttribute('data-matched', 'true');
  await lab(page, 'L.fastRun(false, false)');
  await page.locator('#clab-tab-report-btn').click();
  await expect(ask).toHaveText('Which hill makes you float?');
  expect(errors).toEqual([]);
});

test('bolts and petals are drawn up close and skipped from far off', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  const from = async (radius: number) => {
    await lab(page, `(() => { const s = L.forecourtPresentation().position; L.lookFrom(s[0], s[1] + 2, s[2], ${radius}, 0.8, 0.35); })()`);
    await page.waitForTimeout(900);
    return lab(page, 'L.tinyParts()');
  };
  expect(await from(320)).toEqual({ bolts: false, petals: false });
  expect(await from(30)).toEqual({ bolts: true, petals: true });
  expect(await from(320)).toEqual({ bolts: false, petals: false });
  // FX Lite still decides on its own what is shown at all
  expect(((await lab(page, 'L.trackHardwarePresentation()')) as any).batches.every((b: any) => b.visible)).toBe(true);
  expect(errors).toEqual([]);
});

test('every bench experiment settles its question and then lets the student explore', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await page.locator('#clab-tab-lab-btn').click();
  const answers: Record<string, number> = { loop: 1, seat: 1, float: 2, tilt: 2, stop: 2, sound: 0, ramp: 1 };
  for(const [id, right] of Object.entries(answers)){
    const card = page.locator(`[data-lab-q="${id}"]`);
    await card.locator('summary').first().click();
    await card.locator('input[type="radio"]').nth(right).check();
    await card.locator('[data-lab-bench]').click();
    await expect(card.locator('.clab-q-verdict')).toHaveAttribute('data-matched', 'true');
    await card.screenshot({ path: testInfo.outputPath(id + '.png') });
  }
  // sliders: too slow for the loop, then a level cup, then brakes
  const slide = (key: string, value: number) => page.locator(`[data-bench-slide="${key}"]`).fill(String(value));
  const note = (key: string) => page.locator(`[data-bench-note="${key}"]`);
  await slide('loop', 60); await expect(note('loop')).toContainText('Too slow');
  await expect(page.locator('[data-bench-live="loop"]')).toContainText('Never gets there');
  await slide('tilt', 30); await expect(note('tilt')).toContainText('Tilt more');
  await slide('tilt', 62); await expect(note('tilt')).toContainText('level');
  await slide('seat', 12); await expect(note('seat')).toContainText('lift right out');
  await slide('float', 36); await expect(note('float')).toContainText('You float');
  await slide('float', 50); await expect(note('float')).toContainText('lap bar');
  await slide('stop', 108); await expect(note('stop')).toHaveText('3.0 times the speed, 9.0 times the distance.');
  await expect(note('sound')).toContainText('about 7 piano keys');
  await page.locator('[data-lab-hear]').click();
  await slide('sound', 0); await expect(note('sound')).toContainText('same note');

  // the graph question is about this track, and starts over when the track changes
  const graph = page.locator('[data-lab-q="graph"]');
  await graph.locator('summary').first().click();
  const label = (await graph.locator('.clab-bench svg').getAttribute('aria-label'))!, letter = label.match(/Graph ([ABC]): low and flat at first/)![1];
  await graph.getByRole('radio', { name: 'Graph ' + letter }).check();
  await graph.locator('[data-lab-bench]').click();
  await expect(graph.locator('.clab-q-verdict')).toHaveAttribute('data-matched', 'true');
  await slide('graph', 40);
  await expect(graph.locator('.clab-bench-slide output')).toContainText('km/h');
  await expect(page.locator('#clab-labProgress')).toHaveText('8 of 13 tested');
  await page.locator('#clab-tab-build-btn').click();
  await lab(page, "L.loadTemplate('simple')");
  await page.locator('#clab-tab-lab-btn').click();
  await expect(graph.locator('.clab-q-result')).toBeHidden();
  await expect(graph.locator('input:checked')).toHaveCount(0);
  await expect(page.locator('#clab-labProgress')).toHaveText('8 of 13 tested');
  expect(errors).toEqual([]);
});

test('trackside cameras stand still, keep clear of the track, and cut round the whole ride', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  for(const template of ['looper', 'simple', 'accelerator']){
    await lab(page, `L.loadTemplate('${template}')`);
    const views: any[] = await lab(page, '(() => { const len = L.trackInfo().length, out = []; for(let s = 14; s < len; s += 5) out.push(L.tracksideView(s)); return out; })()');
    const shots = new Map<number, string>();
    for(const view of views){
      if(shots.has(view.shot)) expect(view.at.join(), template + ' shot ' + view.shot + ' stands still').toBe(shots.get(view.shot));
      shots.set(view.shot, view.at.join());
      expect(view.room, template + ' camera is clear of the track').toBeGreaterThan(3);
      expect(view.at[1], template + ' camera is above the ground').toBeGreaterThan(1);
      expect(view.near).toBeLessThan(75);
    }
    expect(shots.size).toBeGreaterThanOrEqual(5);
  }
  expect(errors).toEqual([]);
});

test('on a phone the Lab tab fits the screen and its captions never push the tool sideways or down', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const errors = await open(page, { width: 390, height: 844 });
  await page.locator('#clab-tab-lab-btn').click();
  const card = page.locator('[data-lab-q="loop"]');
  await card.locator('summary').first().click();
  await card.locator('input[type="radio"]').nth(1).check();
  await card.locator('[data-lab-bench]').click();
  await expect(card.locator('.clab-q-verdict')).toBeVisible();
  const fit = await page.evaluate((root) => {
    const box = document.querySelector(root)!, panel = document.getElementById('clab-tab-lab')!;
    const wide = [...panel.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.right > panel.getBoundingClientRect().right + 1; }).map(e => e.tagName + '.' + e.className);
    return { wide, root: (box as HTMLElement).scrollTop, over: box.scrollHeight - box.clientHeight };
  }, ROOT);
  expect(fit.wide).toEqual([]);
  expect(fit.over).toBeLessThanOrEqual(2);
  await page.screenshot({ path: testInfo.outputPath('phone-lab.png') });
  expect(errors).toEqual([]);
});
