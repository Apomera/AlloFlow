// Particle Lab 3D: the molecular processes in a real browser, where the 3D scene, the charts and the layout all run.
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium } from 'playwright';

const root = process.cwd();
let browser, css, axe;

async function mount(viewport, state = {}, theme = 'default') {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' }), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => route.abort());
  await page.setContent('<!doctype html><html lang="en"><head><title>Molecular processes</title></head><body><main id="root" class="theme-' + theme + '"></main></body></html>');
  await page.addStyleTag({ content: css });
  for (const file of ['desktop/web-app/node_modules/react/umd/react.production.min.js', 'desktop/web-app/node_modules/react-dom/umd/react-dom.production.min.js', 'vendor/three-r128/three.min.js', 'vendor/three-r128/OrbitControls.js', 'app_styles_module.js']) await page.addScriptTag({ path: path.join(root, file) });
  await page.evaluate(() => { window.StemLab = { registerTool: (id, config) => { window.particleConfig = config; }, isRegistered: () => false }; });
  await page.addScriptTag({ path: path.join(root, 'stem_lab/stem_tool_particlelab3d.js') });
  await page.evaluate(({ state, theme }) => {
    function Lab() {
      const [toolData, setToolData] = React.useState({ particleLab3d: { quality: 'eco', ...state } });
      window.saved = toolData.particleLab3d;
      return particleConfig.render({ React, toolData, setToolData, theme: theme === 'default' ? 'light' : theme, isDark: theme === 'dark', isContrast: theme === 'contrast', announceToSR: () => {}, addToast: () => {}, t: (key, fallback) => fallback, update: (id, key, value) => setToolData(previous => ({ ...previous, [id]: { ...(previous[id] || {}), [key]: value } })) });
    }
    ReactDOM.createRoot(document.querySelector('#root')).render(React.createElement(React.Fragment, null, React.createElement(window.AlloModules.AppStyles.AppStyles), React.createElement(Lab)));
  }, { state, theme });
  await page.waitForSelector('#particle-stage[aria-busy="false"]');
  return { page, errors };
}
const runButton = page => page.locator('#particle-essential-controls button').first();
const reading = page => page.locator('.particle-mol-reading').first();

beforeAll(async () => {
  const directory = path.join(root, 'app/static/css');
  css = fs.readFileSync(path.join(directory, fs.readdirSync(directory).find(file => /^main\.[a-z0-9]+\.css$/i.test(file))), 'utf8');
  axe = fs.readFileSync(path.join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
  browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] });
}, 60000);
afterAll(async () => { await browser?.close(); }, 60000);

describe('molecular processes in a browser', () => {
  it('runs, keeps a run for comparison, rebuilds for a new substance and replays', async () => {
    const { page, errors } = await mount({ width: 1440, height: 900 }, { preset: 'melting', temperature: 50, boxSize: 10, molecular: { energy: 'heat', colors: 'phase' } });
    try {
      await runButton(page).click();
      await expect.poll(() => page.locator('#particle-molecular-dock dd').first().textContent().catch(() => ''), { timeout: 30000 }).toMatch(/%/);
      await expect.poll(async () => { await page.getByRole('button', { name: 'Keep this run to compare' }).click(); return page.getByRole('button', { name: 'Clear kept run' }).count(); }, { timeout: 30000, interval: 1500 }).toBe(1);
      expect(await page.locator('.particle-mol-chart path[stroke-dasharray]').count()).toBeGreaterThan(0);
      await page.getByRole('button', { name: 'Xenon', exact: true }).click();
      expect(await page.evaluate(() => window.saved.temperature)).toBe(100);
      await expect.poll(() => reading(page).textContent(), { timeout: 10000 }).toContain('Heat added 0 kJ/mol · 100 K'); // a new sample starts a new curve, at its own setpoint
      expect(await page.locator('.particle-mol-legend .is-kept').count()).toBeGreaterThan(0); // and argon's stays beside it
      await runButton(page).click();
      await expect.poll(() => reading(page).textContent(), { timeout: 30000 }).not.toContain('Heat added 0 kJ/mol');
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it('loses atoms through the open lid without breaking the scene', async () => {
    const { page, errors } = await mount({ width: 1280, height: 800 }, { preset: 'evaporation', temperature: 400, boxSize: 9, molecular: { energy: 'bath', colors: 'speed' } });
    try {
      await runButton(page).click();
      await expect.poll(async () => Number((await page.locator('#particle-molecular-dock').textContent()).match(/Escaped(\d+)/)?.[1] || 0), { timeout: 45000 }).toBeGreaterThan(5);
      expect(await page.evaluate(() => Number(window.saved.temperature))).toBe(400);
      await page.getByRole('button', { name: 'Lid is open: close it' }).click();
      expect(await page.evaluate(() => window.saved.molecular.lidOpen)).toBe(false);
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it.each([{ width: 320, height: 640 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }])('fits every process at $width px', async viewport => {
    const { page, errors } = await mount(viewport, { preset: 'melting' });
    try {
      for (const label of ['Two particles', 'Dissolve salt', 'Oil and water', 'Fold a chain', 'Spin and vibrate', 'Infrared light', 'Brownian motion', 'Heat flow', 'Melt and boil', 'Evaporate', 'Squeeze a gas', 'React']) {
        await page.locator('#particle-process-row').getByRole('button', { name: label, exact: false }).click();
        const layout = await page.evaluate(() => ({
          page: document.documentElement.scrollWidth - innerWidth,
          cut: Array.from(document.querySelectorAll('#particle-process-row button, .particle-mol-choices button, .particle-mol-vibrations button, .particle-mol-chart, .particle-mol-chart svg, .particle-mol-dock div')).filter(el => el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0).map(el => el.textContent.slice(0, 60)),
          small: Array.from(document.querySelectorAll('.particle-mol-controls button, #particle-process-row button, #particle-molecular-bench button')).filter(el => { const r = el.getBoundingClientRect(); return r.width && (r.height < 24 || r.width < 24); }).length,
        }));
        expect(layout.page, label).toBeLessThanOrEqual(1);
        expect(layout.cut, label).toEqual([]);
        expect(layout.small, label).toBe(0);
      }
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it.each(['default', 'dark', 'contrast'])('passes the WCAG A and AA rules in the %s theme', async theme => {
    const { page, errors } = await mount({ width: 1280, height: 900 }, { preset: 'melting' }, theme);
    try {
      await page.addScriptTag({ content: axe });
      for (const label of ['Melt and boil', 'React', 'Two particles', 'Infrared light', 'Heat flow', 'Fold a chain']) {
        await page.locator('#particle-process-row').getByRole('button', { name: label }).click();
        const found = await page.evaluate(async () => {
          const result = await window.axe.run('#particle-stage-grid', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
          return result.violations.flatMap(v => v.nodes.map(n => v.id + ': ' + n.target.join(' ') + ' ' + (n.any[0]?.message || '')));
        });
        expect(found, label + '\n' + found.join('\n')).toEqual([]);
      }
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it('lets go of a pair, follows its slider, and shows distance instead of temperature', async () => {
    const { page, errors } = await mount({ width: 1280, height: 800 }, { preset: 'pair', boxSize: 10, temperature: 300, molecular: { pair: 'argon', energy: 'insulated' } });
    try {
      const dock = () => page.locator('#particle-molecular-dock').textContent();
      await expect.poll(dock, { timeout: 20000 }).toContain('Distance6.11 \u00C5');
      await page.locator('.particle-mol-controls input[type="range"]').first().fill('2');
      await expect.poll(dock, { timeout: 20000 }).toContain('Distance7.64 \u00C5'); // moved by hand while paused
      await runButton(page).click();
      await expect.poll(async () => parseFloat((await dock()).match(/Distance([\d.]+)/)?.[1] || '9'), { timeout: 40000 }).toBeLessThan(5); // and pulled together by the force
      expect(await page.locator('#particle-readouts').textContent()).toMatch(/\u00C5apart/);
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it.each(['3d', 'flat'])('follows the forces on a chosen particle, and changes with the choice while paused (%s)', async viewMode => {
    const { page, errors } = await mount({ width: 1280, height: 900 }, { preset: 'squeeze', viewMode, boxSize: 8, temperature: 110, molecular: { energy: 'bath' } });
    try {
      await runButton(page).click(); await page.waitForTimeout(1500); await runButton(page).click();
      await page.getByRole('button', { name: 'Forces on one particle' }).click();
      const card = () => page.locator('.particle-mol-chart').first().textContent();
      await expect.poll(card, { timeout: 20000 }).toMatch(/Net force\d+ pN/);
      const before = await card(), pick = page.locator('#particle-trace-selector');
      if (await pick.count()) { await pick.fill('30'); await pick.press('Enter'); await expect.poll(card, { timeout: 20000 }).toContain('Forces on particle 30'); expect(await card()).not.toBe(before); }
      expect(await page.locator('.particle-mol-legend, .particle-mol-key').filter({ hasText: 'net force' }).count()).toBeGreaterThan(0);
      await page.addScriptTag({ content: axe });
      expect(await page.evaluate(async () => (await window.axe.run('#particle-stage-grid', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map(v => v.id))).toEqual([]);
      await page.getByRole('button', { name: 'Forces on one particle' }).click();
      await expect.poll(card).not.toContain('Net force');
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it('ticks a step off when the run gives the evidence, says so, and keeps it with the project', async () => {
    const { page, errors } = await mount({ width: 1280, height: 800 }, { preset: 'pair', boxSize: 10, temperature: 300, molecular: { pair: 'argon', energy: 'insulated' } });
    try {
      expect(await page.locator('.particle-mol-steps .is-done').count()).toBe(0);
      await runButton(page).click();
      await expect.poll(() => page.locator('.particle-mol-steps .is-done').count(), { timeout: 60000 }).toBe(1);
      expect(await page.locator('.particle-mol-got').textContent()).toMatch(/fastest when 3\.[6-9]\d* \u00C5 apart/);
      await expect.poll(() => page.evaluate(() => window.saved.molResults && window.saved.molResults.pair.fastest), { timeout: 10000 }).toBeGreaterThan(3);
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it('adds a dot to the spectrum for each light setting and keeps them through a reset', async () => {
    const { page, errors } = await mount({ width: 1280, height: 800 }, { preset: 'infrared', boxSize: 10, temperature: 300, molecular: { molecule: 'CO2', light: 675, energy: 'insulated' } });
    try {
      const rows = () => page.locator('.particle-mol-table').last().locator('tbody tr').count(), dots = () => page.locator('.particle-mol-chart').first().locator('circle').count();
      await runButton(page).click();
      await expect.poll(dots, { timeout: 40000 }).toBe(1);
      await page.getByRole('button', { name: 'Shine 1333' }).click();
      await expect.poll(dots, { timeout: 40000 }).toBe(2);
      expect(await rows()).toBe(2);
      await page.getByRole('button', { name: 'Reset', exact: false }).first().click();
      await page.waitForSelector('#particle-stage[aria-busy="false"]');
      expect(await dots()).toBe(2);
      await page.getByText('Readings collected over several runs').click(); // the table and its button are folded away until asked for
      await page.getByRole('button', { name: 'Clear these readings' }).click();
      await expect.poll(dots).toBe(0);
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 150000);

  it.each(['3d', 'flat'])('pulls a chosen atom out of a crystal, says when it comes free, and writes the force down (%s)', async viewMode => {
    const { page, errors } = await mount({ width: 1280, height: 900 }, { preset: 'melting', viewMode, boxSize: 10, temperature: 40, molecular: { energy: 'bath', probe: true } });
    try {
      const card = () => page.locator('.particle-mol-chart').first().textContent(), hold = page.getByRole('button', { name: 'Pull it free' });
      await hold.click(); expect(await hold.getAttribute('aria-pressed')).toBe('true');
      await runButton(page).click();
      await expect.poll(card, { timeout: 40000 }).toMatch(/Your pull\d+ pN/);
      expect(await page.locator('.particle-mol-key').textContent()).toContain('your pull');
      await expect.poll(card, { timeout: 100000 }).toMatch(/It came free at \d+ pN/);
      const dots = page.locator('.particle-mol-chart').nth(1).locator('circle'); await expect.poll(() => dots.count()).toBe(1);
      await runButton(page).click(); // pausing saves what was measured
      await expect.poll(() => page.evaluate(() => Object.keys(window.saved.molTallies || {})), { timeout: 10000 }).toContain('melting|pullargon');
      await page.getByRole('button', { name: 'Forces on one particle' }).click();
      expect(await hold.count()).toBe(0); expect(await page.evaluate(() => window.saved.molecular.pull)).toBe(false); // hiding the forces lets go
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 200000);

  it('puts a dot on the map of states once the walls have rested, in every theme', async () => {
    for (const theme of ['default', 'dark', 'contrast']) {
      const { page, errors } = await mount({ width: 1280, height: 900 }, { preset: 'squeeze', boxSize: 8, temperature: 110, molecular: { energy: 'bath', probe: true } }, theme);
      try {
        const map = page.locator('.particle-mol-chart').filter({ hasText: 'Your map of states' });
        expect(await map.textContent()).toContain('Leave the walls and the temperature alone');
        await runButton(page).click();
        await expect.poll(() => map.textContent(), { timeout: 60000 }).toMatch(/1 dots? under the line/);
        await page.addScriptTag({ content: axe });
        expect(await page.evaluate(async () => (await window.axe.run('#particle-stage-grid', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map(v => v.id)), theme).toEqual([]);
        await page.getByRole('button', { name: 'Insulate', exact: true }).click(); // without a held temperature there is no point to place
        expect(await map.count()).toBe(0); expect(errors).toEqual([]);
      } finally { await page.close(); }
    }
  }, 240000);

  it('offers 4x speed in the molecular chambers only, and falls back to 2x elsewhere', async () => {
    const { page, errors } = await mount({ width: 1280, height: 800 }, { preset: 'melting', boxSize: 10, temperature: 50, timeScale: 4 });
    try {
      const speeds = () => page.locator('[aria-label="Simulation speed"] button').evaluateAll(list => list.map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')));
      expect(await speeds()).toEqual(['SLOW', '1\u00D7', '2\u00D7', '4\u00D7*']);
      await page.getByRole('button', { name: 'Gas', exact: false }).filter({ hasNotText: 'Squeeze' }).first().click();
      await expect.poll(speeds).toEqual(['SLOW', '1\u00D7', '2\u00D7*']);
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);

  it.each(['molecules', 'pair', 'conduction', 'infrared'])('draws the flat 2D view of %s too', async preset => {
    const { page, errors } = await mount({ width: 1280, height: 800 }, { preset, viewMode: 'flat', boxSize: 10, temperature: 300 });
    try {
      await runButton(page).click();
      await expect.poll(() => page.locator('#particle-molecular-dock').textContent(), { timeout: 30000 }).toMatch({ molecules: /Tumbling\d+%/, infrared: /Tumbling\d+%/, pair: /Force[\d.]+ pN/, conduction: /cold wall[\d.]+ kJ/ }[preset]);
      expect(errors).toEqual([]);
    } finally { await page.close(); }
  }, 120000);
});
