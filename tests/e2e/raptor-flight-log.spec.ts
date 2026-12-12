import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const lab = new GlHarness({
  toolFile: 'stem_lab/stem_tool_raptorhunt.js', toolId: 'raptorHunt',
  width: 1280, height: 800, layout: 'document', appStyles: true,
});
const flight = { speciesId: 'peregrine', missionId: 'highStoop', catches: 1,
  energyPct: 75, flightTimeS: 95, peakAltitudeM: 1050, maxSpeedMph: 145 };
const history = [
  { ...flight, id: '1', energyPct: 12 },
  { ...flight, id: '2', speciesId: 'greatHorned', missionId: 'silentStrike' },
  { ...flight, id: '3' },
  { ...flight, id: '4', missionId: 'feedChicks', catches: 7 },
  { ...flight, id: '5', speciesId: 'redTail', catches: 8 },
  { ...flight, id: '6', energyPct: 50, catches: 2, maxSpeedMph: 200, outcome: 'success' },
];
test.beforeAll(async () => { await lab.start(); });
test.afterEach(async ({ page }) => { await lab.destroy(page); });
test.afterAll(async () => { await lab.stop(); });

test('recent flights use the nearest earlier matching attempt and restore the selected setup', async ({ page }) => {
  await lab.mount(page, { raptorHunt: { activeSection: 'hub', runHistory: history,
    speciesBests: { peregrine: { flights: 3, bestSpeedMph: 200, bestAltitudeM: 1050, bestCatches: 7 } },
  } }, undefined, { expectCanvas: false });
  await page.addStyleTag({ content: '#wrap{width:320px}' });
  const comparison = page.locator('[data-raptor-flight-compare]');
  await expect(comparison.locator('tbody td').last()).toHaveText(/Most catches\s*7/);
  expect(await comparison.evaluate(el => {
    const bounds = el.getBoundingClientRect();
    return [...el.querySelectorAll('tbody td')].every(cell => {
      const rect = cell.getBoundingClientRect();
      return rect.left >= bounds.left && rect.right <= bounds.right && cell.scrollWidth <= cell.clientWidth;
    });
  })).toBe(true);
  await page.getByRole('button', { name: /Recent flights/ }).press('Enter');
  await expect(page.locator('#rh-log-title')).toBeFocused();
  const log = page.locator('[data-raptor-flight-history]');
  expect(await log.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(log.locator('option')).toHaveCount(6);
  await expect(log.locator('[data-flight-measure=catches] td')).toHaveText(['2','1','+1']);
  await expect(log.locator('[data-flight-measure=energyPct] td')).toHaveText(['50%','75%','-25 pts']);
  await expect(log.locator('[data-flight-measure=peakAltitudeM] td').last()).toHaveText('Same');
  await log.getByLabel('View flight').selectOption('1');
  await expect(log.locator('[data-raptor-attempt=single]')).toBeVisible();
  await log.getByLabel('View flight').selectOption('3');
  await expect(log.locator('[data-flight-measure=energyPct] td')).toHaveText(['75%','12%','+63 pts']);
  await log.getByLabel('View flight').selectOption('4');
  await log.getByRole('button', { name: /Review Great Horned Owl/ }).click();
  await expect(page.locator('.rh-launch')).toBeFocused();
  await expect(page.locator('[data-raptor-species-select]')).toHaveValue('greatHorned');
  await expect(page.locator('.rh-mode-card input:checked')).toHaveValue('silentStrike');
  await expect(page.locator('[data-raptor-canvas]')).toHaveCount(0);
});

test('first flight links to the related science activity without inventing a baseline', async ({ page }) => {
  await lab.mount(page, { raptorHunt: { activeSection: 'hub', runHistory: [flight] } }, undefined, { expectCanvas: false });
  const log = page.locator('[data-raptor-flight-history]');
  await expect(log.locator('tbody tr')).toHaveCount(5);
  await expect(log.locator('[data-trend-state]')).toHaveCount(0);
  await log.getByRole('button', { name: /Explore Stoop Calculator/ }).click();
  await expect(page.locator('#rh-active-section-title')).toBeFocused();
  await expect(page.locator('[data-raptorhunt-root]')).toHaveAttribute('data-raptor-active-section','stoop');
});
