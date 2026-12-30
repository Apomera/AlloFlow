/**
 * Animal Migration Lab — all ten questions, answered the way a student does it.
 *
 * Every page makes the same promise: predict, do the test, say what you saw, and
 * then read why. This walk follows the printed instructions with real clicks and
 * keys. It fails when an instruction cannot be followed, when the test does not
 * show what the right answer says it shows, or when the explanation stays shut.
 * The unit tests hold the answer key; this holds the way there.
 */
import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const harness = new GlHarness({
  toolId: 'migration',
  toolFile: 'stem_lab/stem_tool_migration.js',
  preScripts: ['stem_lab/stem_lab_module.js'],
  width: 1100,
  height: 900,
  appStyles: true,
  layout: 'document',
});
// The flights play in real time, so the walk needs minutes, not seconds.
const SHOWN = { timeout: 60_000 };

test.describe.configure({ timeout: 600_000, retries: 0 });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

async function open(page: Page, width: number, height: number, motion: 'reduce' | 'no-preference') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: motion });
  await page.goto(`${(harness as any).base}/__harness`);
  await page.waitForFunction(() => !!(window as any).StemLab?._registry?.migration, null, { timeout: 30_000 });
  await page.evaluate(() => {
    const view = document.createElement('meta'); view.name = 'viewport'; view.content = 'width=device-width,initial-scale=1';
    document.head.appendChild(view);
    const wrap = document.querySelector('#wrap') as HTMLElement;
    wrap.style.width = 'min(100vw,1100px)'; wrap.setAttribute('data-stem-lab', ''); document.body.style.margin = '0';
    (window as any).__mount({ migration: {} });
  });
  await page.locator('.migration-tool-shell').waitFor();
}
const state = (page: Page) => page.evaluate(() => (window as any).__toolData.migration);

/** Moves a slider with the arrow keys, one step at a time, until its label says so. */
async function slide(page: Page, slider: ReturnType<Page['locator']>, key: 'ArrowLeft' | 'ArrowRight', until: () => Promise<boolean>) {
  await slider.focus();
  for (let step = 0; step < 60 && !(await until()); step++) await slider.press(key);
  expect(await until(), 'the slider reaches the value the instructions ask for').toBe(true);
}
async function slideTo(page: Page, slider: ReturnType<Page['locator']>, value: number) {
  await slide(page, slider, Number(await slider.inputValue()) < value ? 'ArrowRight' : 'ArrowLeft', async () => Number(await slider.inputValue()) === value);
}

type Station = { id: string; first: number; pick: number; wrong: number; right: number; run: (page: Page) => Promise<void> };
const STATIONS: Station[] = [
  { id: 'why', first: 0, pick: 2, wrong: 0, right: 1, run: async page => {
    const born: Record<string, number[]> = {};
    for (const plan of ['north', 'south', 'move']) {
      await page.locator(`[data-why-plan="${plan}"]`).click();
      await page.locator('[data-why-play]').click();
      const row = page.locator(`[data-why-result="${plan}"]`);
      await expect(row).toContainText(/Adults \d+, young \d+/, SHOWN);
      born[plan] = (await row.innerText()).match(/Adults (\d+), young (\d+)/)!.slice(1).map(Number);
    }
    const total = (plan: string) => born[plan][0] + born[plan][1];
    expect(total('move')).toBeGreaterThan(total('south')); expect(total('south')).toBeGreaterThan(total('north'));
    expect(born.move[1], 'moving gives more young').toBeGreaterThan(born.south[1]);
    expect(born.move[0], 'staying south keeps more adults').toBeLessThan(born.south[0]);
  } },
  { id: 'world', first: 2, pick: 0, wrong: 2, right: 0, run: async page => {
    const slider = page.locator('[data-world-slider]'), tally = page.locator('[data-world-tally]');
    await slideTo(page, slider, 5); await expect(slider).toHaveAttribute('aria-valuetext', /^June/); await expect(tally).toHaveAttribute('data-world-tally', /^8\//);
    await slideTo(page, slider, 0); await expect(slider).toHaveAttribute('aria-valuetext', /^January/); await expect(tally).toHaveAttribute('data-world-tally', /^2\//);
  } },
  { id: 'routes', first: 0, pick: 1, wrong: 0, right: 1, run: async page => {
    await page.locator('[data-route-species="sandhill_crane"]').click();
    const fly = page.locator('[data-route-fly]'), trips = page.locator('[data-route-trips]');
    await fly.click(); await expect(trips).toHaveAttribute('data-route-trips', '1', SHOWN);
    await expect(trips.locator('tbody tr').first()).toContainText('Landed');
    await page.locator('[data-route-dry]').first().click(); await expect(fly).toHaveAttribute('aria-disabled', 'false');
    await fly.click(); await expect(trips).toHaveAttribute('data-route-trips', '2', SHOWN);
    await expect(trips.locator('tbody tr').first()).toContainText(/Ran out .+ miles too soon/);
  } },
  { id: 'flight3d', first: 1, pick: 2, wrong: 0, right: 2, run: async page => {
    const wind = page.getByRole('slider', { name: /^Wind along the route/ }), says = page.locator('[data-flight-wind-text]'), speed = page.locator('[data-flight-speed]');
    await slide(page, wind, 'ArrowRight', async () => (await says.innerText()) === '18 mph from behind');
    await expect(speed).toHaveAttribute('data-flight-speed', '58'); await expect(speed).toContainText('Ground speed');
    await slide(page, wind, 'ArrowLeft', async () => (await says.innerText()) === '18 mph in its face');
    await expect(speed).toHaveAttribute('data-flight-speed', '22');
  } },
  { id: 'aero', first: 0, pick: 1, wrong: 0, right: 1, run: async page => {
    const tilt = page.locator('[data-wing-tilt]'), lift: number[] = [];
    await tilt.focus();
    for (let degrees = 0; degrees <= 20; degrees++) {
      if (degrees) await tilt.press('ArrowRight');
      await expect(tilt).toHaveValue(String(degrees));
      lift.push(Number(await page.locator('[data-wing-share]').getAttribute('data-wing-share')));
    }
    for (let degrees = 1; degrees <= 14; degrees++) expect(lift[degrees], `lift at ${degrees} degrees`).toBeGreaterThan(lift[degrees - 1]);
    expect(lift[16], 'the lift drops between 14 and 16 degrees').toBeLessThan(lift[14]); expect(lift[15]).toBeLessThan(lift[14]);
    await page.locator('[data-wing-card="soaring"]').click(); await expect(page.locator('[data-wing-card="soaring"]')).toHaveAttribute('aria-pressed', 'true');
  } },
  { id: 'wind', first: 1, pick: 0, wrong: 0, right: 1, run: async page => {
    const canvas = page.locator('[data-wind-placement-canvas]'), runs = page.locator('[data-wind-runs]');
    for (const [index, kind] of (['mountain', 'thermal'] as const).entries()) {
      if (index) await page.locator('[data-wind-clear]').click();
      await page.locator(`[data-wind-kind="${kind}"]`).click();
      await canvas.scrollIntoViewIfNeeded();
      const box = (await canvas.boundingBox())!;
      await canvas.click({ position: { x: box.width * .5, y: box.height * .25 } });
      await expect.poll(async () => ((await state(page)).windObjects || []).length).toBe(1);
      await page.locator('[data-wind-send]').click();
      await expect(runs).toHaveAttribute('data-wind-runs', String(index + 1), SHOWN);
      const row = runs.locator('tbody tr').first();
      await expect(row).toContainText(new RegExp(kind, 'i')); await expect(row.locator('[data-up="true"]'), `the ${kind} lifts the hawk`).toHaveCount(1);
    }
    expect(await page.locator('[data-wind-story]').innerText()).not.toMatch(/Something changed|You changed the test/);
  } },
  { id: 'vformation', first: 0, pick: 1, wrong: 0, right: 2, run: async page => {
    const places = page.locator('[data-formation-place]'); await expect(places).toHaveCount(3);
    for (let i = 0; i < 3; i++) await places.nth(i).click();
    await expect(page.locator('[data-formation-place] .mg-vee-result')).toHaveCount(3);
    await expect(page.locator('[data-formation-place="side"] .mg-vee-result')).toHaveAttribute('data-lift', 'true');
    const trips = page.locator('[data-formation-trips]'), miles: number[] = [];
    const flocks = [page.locator('[data-formation-line]'), page.getByRole('button', { name: 'Auto-form V formation', exact: true }), page.locator('[data-formation-turns]')];
    for (const [index, setUp] of flocks.entries()) {
      await setUp.click(); await page.locator('[data-formation-trip]').click();
      await expect(trips).toHaveAttribute('data-formation-trips', String(index + 1), { timeout: 90_000 });
      miles.push(Number((await trips.locator('tbody tr').first().locator('td').last().innerText()).replace(/\D/g, '')));
    }
    expect(miles[1], 'a V goes farther than a line').toBeGreaterThan(miles[0]); expect(miles[2], 'taking turns goes farther still').toBeGreaterThan(miles[1]);
  } },
  { id: 'navigate', first: 0, pick: 1, wrong: 0, right: 1, run: async page => {
    const result = page.locator('[data-cage-result]'), test = page.locator('[data-cage-run]');
    await test.click(); await expect(result).toHaveAttribute('data-cage-result', /\S/);
    const normal = await result.getAttribute('data-cage-result');
    await page.locator('[data-cage-set="stars:hidden"]').click(); await test.click();
    await expect(page.locator('[data-cage-trial]')).toHaveCount(2);
    expect(await result.getAttribute('data-cage-result'), 'the bird still heads the same way').toBe(normal);
  } },
  { id: 'inquiry', first: 1, pick: 0, wrong: 0, right: 2, run: async page => {
    await page.locator('[data-energy-var="headwind"]').click();
    const control = page.locator('[data-energy-control="headwind"]').first(), need = page.locator('[data-energy-need]'), verdict = page.locator('[data-energy-verdict]');
    await page.locator('[data-energy-fly]').click(); await expect(verdict).toHaveAttribute('data-energy-verdict', 'made', SHOWN);
    const calm = Number(await need.getAttribute('data-energy-need')); expect(calm, 'about a third of its fat').toBeGreaterThan(28); expect(calm).toBeLessThan(39);
    await slide(page, control.locator('input[type="range"]'), 'ArrowLeft', async () => (await control.locator('strong').first().innerText()) === '22 mph in its face');
    await page.locator('[data-energy-fly]').click(); await expect(verdict).toHaveAttribute('data-energy-verdict', 'short', SHOWN);
    expect(Number(await need.getAttribute('data-energy-need')), 'more than all of its fat').toBeGreaterThan(100);
  } },
  { id: 'journey', first: 0, pick: 1, wrong: 1, right: 0, run: async page => {
    // The plan of the right prediction: fly on good days, rest on bad days. Then fly every day.
    for (const plan of ['choose', 'always'] as const) {
      await page.locator(plan === 'choose' ? '[data-journey-start]' : '[data-journey-restart]').click();
      for (let day = 0; day < 60; day++) {
        await expect(page.locator('[data-journey-choice],[data-journey-restart]').first()).toBeVisible();
        const now = await state(page); if (now.challengeComplete) break;
        const today = await page.locator('[data-forecast="today"]').innerText();
        const rest = plan === 'choose' && now.challengeEnergy < 85 && /headwind|storm/i.test(today);
        await page.locator(`[data-journey-choice="${rest ? 2 : 0}"]`).click();
        await expect.poll(async () => (await state(page)).challengeLog.length).toBe(day + 1);
      }
      expect((await state(page)).challengeComplete, 'the trip ends').toBe(true);
      const bars = await page.locator('[data-journey-rate]').evaluateAll(all => all.map(bar => bar.getAttribute('data-journey-rate')));
      expect(bars.length).toBeGreaterThan(0);
      // Every trip meets wind from behind by day 4, so the answer is always there to see.
      expect(bars[0], 'wind from behind gives the most miles').toMatch(/tailwind/i);
    }
    await expect(page.locator('[data-journey-trips]')).toHaveAttribute('data-journey-trips', '2');
    const letters = await page.locator('[data-journey-trips] [data-trip-sky]').allInnerTexts(); expect(new Set(letters).size, 'both trips met the same weather').toBe(1);
  } },
];

for (const [name, width, height, motion] of [
  ['on a computer, with moving pictures', 1100, 900, 'no-preference'],
  ['on a phone, with motion turned down', 390, 780, 'reduce'],
] as const) test(`a student can answer all ten questions ${name}`, async ({ page }) => {
  await open(page, width, height, motion);
  for (const [index, station] of STATIONS.entries()) await test.step(station.id, async () => {
    await expect(page.locator(`[data-migration-route="${station.id}"]`)).toBeVisible();
    const idea = page.locator('.mg-poe-idea'), reply = page.locator('.mg-poe-reply');

    // 1. Predict. A wrong guess is saved, and it can be changed.
    await expect(page.locator('[data-poe-see]')).toHaveCount(0); await expect(idea).toBeHidden();
    await page.locator(`[data-poe-option="${station.first}"]`).click();
    await page.locator(`[data-poe-option="${station.pick}"]`).click();
    await expect(page.locator(`[data-poe-option="${station.pick}"]`)).toHaveAttribute('aria-pressed', 'true');

    // 2. Go to the test and do what the card says. The bar keeps the task in view.
    await page.locator('[data-station-test]').click();
    await expect(page.locator('[data-station-task]')).toBeVisible();
    await station.run(page);
    await page.locator('[data-station-answer]').click();
    await expect(page.locator('[data-poe-see]').first()).toBeInViewport();

    // 3. A wrong answer gets a hint, not the explanation. The right one opens it.
    await page.locator(`[data-poe-see="${station.wrong}"]`).click();
    await expect(reply).toHaveAttribute('data-match', 'false'); await expect(reply).toHaveText(/\S{2,}/); await expect(idea).toBeHidden();
    await page.locator(`[data-poe-see="${station.right}"]`).click();
    await expect(reply).toHaveText('Yes, that is what the test shows.');
    await expect(page.locator('[data-poe-reveal=""]')).toHaveAttribute('aria-expanded', 'true');
    await expect(idea).toBeVisible(); await expect(idea).toContainText('Your first prediction was:'); await expect(idea).toContainText('Big idea:');
    await page.locator(`[data-poe-words="${station.id}"]`).fill(`My words about question ${index + 1}.`);

    expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
    const size = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); expect(size[0], 'no sideways scrolling').toBeLessThanOrEqual(size[1] + 1);
    await page.locator(index < STATIONS.length - 1 ? `[data-station-onward="${STATIONS[index + 1].id}"]` : '[data-station-finish]').click();
  });

  // Ten answers become one story, told with the learner's own words at hand.
  await expect(page.locator('[data-station-story]')).toHaveAttribute('open', '');
  await page.locator('[data-story-text]').fill('Animals migrate because food and long days wait in the north.');
  expect((await state(page)).migrationStory).toBe('Animals migrate because food and long days wait in the north.');
  const known = page.locator('[data-station-known]'); await expect(known).toHaveAttribute('data-station-known', '10');
  await known.locator('summary').click(); await expect(known.locator('[data-known-words]')).toHaveCount(10);
  await expect(known.locator('[data-known-words="why"]')).toContainText('My words about question 1.');
});

test('each flight challenge is solved by the one control it names', async ({ page }) => {
  await open(page, 1100, 900, 'reduce');
  await page.locator('[data-migration-tab="flight3d"]').click();
  // The link under the scene opens the closed notebook on its way down.
  await page.locator('.mg-lab-jump').click();
  const panel = page.locator('[data-migration-flight-challenges]'), feedback = panel.locator('[data-flight-challenge-feedback]');
  await panel.locator('> summary').click();
  const solve = {
    wind: async () => {
      const speed = page.locator('[data-flight-speed]');
      await slide(page, page.getByRole('slider', { name: /^Wind along the route/ }), 'ArrowRight', async () => Number(await speed.getAttribute('data-flight-speed')) >= 20);
    },
    formation: async () => {
      await page.locator('[data-flight-more] > summary').click();
      await page.getByRole('combobox', { name: '3D migration flight pattern' }).selectOption('v');
    },
    season: async () => { await page.getByRole('combobox', { name: 'Migration season and direction' }).selectOption('spring'); },
  };
  for (const id of ['wind', 'formation', 'season'] as const) await test.step(id, async () => {
    const goal = panel.locator(`[data-flight-challenge="${id}"]`); await goal.click();
    await expect(feedback).toHaveAttribute('data-model-condition', 'pending');
    await panel.locator('[data-tap-prediction="0"]').click();
    await panel.locator('[data-flight-challenge-action="load"]').click();
    await expect(feedback).toHaveAttribute('data-model-condition', 'not-met'); await expect(feedback).toContainText('Nothing has changed yet.');
    await panel.getByRole('link', { name: /^Adjust flight controls/ }).click();
    await solve[id]();
    await expect(feedback).toHaveAttribute('data-model-condition', 'met'); await expect(feedback).toContainText('Goal reached');
    await panel.locator('[data-migration-id="migration-mission-notes"]').fill('Only one thing changed, and the numbers show it.');
    await panel.locator('[data-flight-challenge-action="check"]').click();
    await expect(goal).toHaveAttribute('data-evidence-steps', '4');
  });
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});
