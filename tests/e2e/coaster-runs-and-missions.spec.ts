import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';
// Comparing test runs, missions that coach, and the links through the long Build tab.
const harness = new GlHarness({ toolFile: 'stem_lab/stem_tool_coasterlab.js', toolId: 'coasterLab', width: 1440, height: 960,
  probes: "document.head.insertAdjacentHTML('beforeend', '<style>#wrap{width:100%}.clab-root{width:100%;height:100vh!important}</style>');" });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

const ROOT = '[aria-label="Coaster Lab 3-D designer"]';
const lab = (page: Page, read: string) => page.evaluate(([root, code]) => new Function('L', 'return ' + code)((document.querySelector(root) as any)._lab), [ROOT, read]);
async function open(page: Page, size = { width: 1440, height: 960 }, onboarding = 'complete') {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(state => { localStorage.setItem('coaster_lab_onboarding_v1', state); localStorage.setItem('coaster_lab_fx', 'lite'); }, onboarding);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(size);
  await harness.mount(page, {}, `document.querySelector('${ROOT}')._lab`);
  return errors;
}
// change the design the way an import does, then run it
const run = (page: Page, change = '') => lab(page, `(() => { const d = JSON.parse(L.exportDesign()); ${change}; L.loadDesignObject(d); L.fastRun(false, false); })()`);

test('each test run is compared with an earlier one, graphed and copied', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page), card = page.locator('#clab-runDiff');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => { (window as any).copied = text; } } }));
  await run(page);
  await page.locator('#clab-tab-report-btn').click();
  await expect(card).toContainText('Change one thing about your coaster');
  await run(page, 'd.points[3].y += 4');
  await expect(card).toContainText('Node 3: 4.0 m higher');
  await expect(card.locator('[data-fair="yes"]')).toBeVisible();
  await expect(card.locator('tbody tr')).toHaveCount(6);
  await expect(card.locator('.clab-run-plot')).toHaveCount(0);
  await run(page, 'd.points[3].y += 4; d.cars = 8');
  await expect(card.locator('[data-fair="no"]')).toContainText('2 changes at once');
  await expect(card.locator('.clab-run-plot svg circle:not(.hit)')).toHaveCount(3);
  await expect(card.locator('.clab-run-plot .ideal')).toHaveCount(1);

  // compare with the first run instead; the menu keeps the keyboard focus
  await page.locator('#clab-runBase').selectOption('1');
  await expect(card).toContainText('Node 3: 8.0 m higher');
  await expect(page.locator('#clab-runBase')).toBeFocused();
  await page.locator('#clab-runPlotX').selectOption('cars');
  await expect(page.locator('#clab-runPlotX')).toBeFocused();
  await expect(card.locator('.clab-run-plot .ideal')).toHaveCount(0);

  await card.getByRole('button', { name: 'Copy all runs as a table' }).click();
  await expect(card.locator('.clab-run-copy [role="status"]')).toContainText('Copied');
  const rows = (await page.evaluate(() => (window as any).copied)).split('\n');
  expect(rows).toHaveLength(4);

  // a train that stalls is explained, and gets no dot
  await run(page, 'd.points[3].y -= 20');
  await expect(card).toContainText('ran out of energy');
  await expect(card.locator('.clab-run-plot svg circle:not(.hit)')).toHaveCount(3);
  // nothing in the card runs over its edge
  expect(await card.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(false);
  expect(errors).toEqual([]);
});

test('Ride & Solve and inspections are not mixed into the list of test runs', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await run(page);
  await lab(page, 'L.fastRun(true, false)');
  expect(await lab(page, 'L.runs().length')).toBe(1);
  expect(errors).toEqual([]);
});

test('a mission opens from the keyboard, shows how close the last run came, and leads to the Lab', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page), floater = page.locator('[data-mission="floater"]');
  await page.locator('#clab-tab-missions-btn').click();
  await floater.locator('summary').press('Enter');
  await expect(floater).toContainText('Finish a test run to see how close you are.');
  await run(page, 'd.points[3].y += 2');
  await expect(floater).toHaveAttribute('open', '');   // the list is drawn again, but stays as the student left it
  await expect(floater).toContainText(/Airtime\s*[\d.]+ s, needs 3\.0 s or more/);
  await expect(page.locator('.clab-mission-next')).toContainText('You are closest to');
  await floater.getByRole('button', { name: /Which hill makes you float/ }).click();
  await expect(page.locator('#clab-tab-lab')).toBeVisible();
  await expect(page.locator('[data-lab-q="float"]')).toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});

test('an untouched ready-made layout says that it must be changed first', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page);
  await lab(page, 'L.fastRun(false, false)');
  await page.locator('#clab-tab-missions-btn').click();
  await expect(page.locator('.clab-mission-next')).toContainText('ready-made layout');
  await expect(page.locator('[data-mission].done')).toHaveCount(1);   // only First ride
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('coaster_lab_missions_v1') || '{}')))).toEqual(['first']);
  expect(errors).toEqual([]);
});

test('links in Build lead to each part without moving the page, on a computer and a phone', async ({ page }) => {
  test.setTimeout(240000);
  for (const size of [{ width: 1440, height: 960 }, { width: 390, height: 844 }]) {
    const errors = await open(page, size), nav = page.locator('#clab-buildNav');
    await expect(nav.locator('button')).toHaveText(['Pieces', 'Energy', 'Challenge', 'Layouts', 'Train', 'Share']);
    for (let i = 0; i < 6; i++) {
      await nav.locator('button').nth(i).press('Enter');
      await page.waitForTimeout(150);
      const spot = await page.evaluate(() => {
        const card = document.activeElement as HTMLElement, tab = document.querySelector('#clab-tab-build')!.getBoundingClientRect(), bar = document.querySelector('#clab-buildNav') as HTMLElement;
        const top = card.getBoundingClientRect().top, sticky = getComputedStyle(bar).position === 'sticky';
        return { page: window.scrollY, isCard: card.classList.contains('card'), top: top - tab.top, bottom: tab.height, clear: sticky ? top - bar.getBoundingClientRect().bottom : 0 };
      });
      expect(spot.isCard, `${size.width} link ${i}`).toBe(true);
      expect(spot.top).toBeGreaterThanOrEqual(0); expect(spot.top).toBeLessThan(spot.bottom);
      expect(spot.clear).toBeGreaterThanOrEqual(0);   // the bar does not cover the card's first line
      expect(spot.page).toBe(0);
      await expect(nav.locator('[aria-current]')).toHaveCount(1);
    }
    expect(errors).toEqual([]);
    await harness.destroy(page);
  }
});

test('a new student sees plain words and no extra links', async ({ page }) => {
  test.setTimeout(240000);
  const errors = await open(page, { width: 1440, height: 960 }, 'ready');
  await expect(page.locator('#clab-guidedWelcome')).toContainText('guess what the ride will do');
  await expect(page.locator('#clab-guidedWelcome')).not.toContainText(/ungraded|commit/i);
  await expect(page.locator('#clab-buildNav')).toBeHidden();
  expect(errors).toEqual([]);
});
