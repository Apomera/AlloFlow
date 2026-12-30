import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

test.describe.configure({ timeout: 120_000 });
test.use({ actionTimeout: 15_000, video: 'off' });

async function blockWebgl(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: any[]) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return orig.apply(this, [type, ...args] as any);
    };
  });
}

test.describe('Music Synthesizer 3D studio stages', () => {
  const harness = new GlHarness({
    toolFile: 'stem_lab/stem_tool_music.js',
    toolId: 'musicSynth',
    preScripts: ['stem_lab/stem_lab_module.js'],
    appStyles: true, layout: 'document', width: 1080, height: 920,
  });
  test.beforeAll(async () => { await harness.start(); });
  test.afterAll(async () => { await harness.stop(); });
  test.afterEach(async ({ page }) => { await harness.destroy(page); });

  test('3D harmonics and 3D envelope track live waveform, filter cutoff, and ADSR parameters while keeping 2D oscilloscope in Compare', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));

    await harness.mount(page, { musicSynth: { synthTab: 'play', synthEngine: 'standard', waveType: 'sawtooth', lastFreq: 261.63, filterCutoff: 8000, filterQ: 1 } }, undefined, { expectCanvas: false });
    const stage = page.locator('[data-study-stage="harmonics"]');

    // 3D harmonics responds to waveform and low-pass filter cutoff changes
    await stage.locator('[data-study-view="1"]').click();
    const gl = stage.locator('.allo-orbit-study[data-orbit-status="ready"] canvas');
    await expect(gl).toBeVisible();
    await expect(stage).toContainText(/LPF 8000 Hz/i);
    const sawShot = await gl.screenshot({ animations: 'disabled' });

    await page.evaluate(() => (window as any).__ctx.updateMulti('musicSynth', { waveType: 'square', filterCutoff: 900, filterQ: 3.5 }));
    await expect(stage).toContainText(/LPF 900 Hz/i);
    await expect.poll(async () => !(await gl.screenshot({ animations: 'disabled' })).equals(sawShot)).toBe(true);

    // 3D envelope responds to ADSR changes
    await stage.locator('[data-study-view="2"]').click();
    await expect(stage).toContainText(/ADSR curtain/i);
    await page.evaluate(() => (window as any).__ctx.updateMulti('musicSynth', { waveType: 'square', attack: 0.01, decay: 0.14, sustain: 0.22, release: 0.25 }));
    const pluckShot = await gl.screenshot({ animations: 'disabled' });
    await page.evaluate(() => (window as any).__ctx.updateMulti('musicSynth', { waveType: 'triangle', attack: 0.65, decay: 0.45, sustain: 0.85, release: 1.4 }));
    await expect.poll(async () => !(await gl.screenshot({ animations: 'disabled' })).equals(pluckShot)).toBe(true);

    // Compare keeps 2D oscilloscope canvas mounted
    await stage.locator('[data-study-view="3"]').click();
    await expect(page.locator('canvas[data-show-fft]')).toBeVisible();

    // Compact launcher drawer expands to show full command deck
    await page.locator('.mus-launcher-fold > summary').click();
    await expect(page.locator('.mus-launcher-fold [data-music-command]')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('blocked WebGL keeps 2D oscilloscope usable and phone layouts avoid overflow', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await blockWebgl(page);
    await harness.mount(page, { musicSynth: { synthTab: 'play' } }, undefined, { expectCanvas: false });
    await page.addStyleTag({ content: '#wrap{width:100%}' });

    const stage = page.locator('[data-study-stage="harmonics"]');
    await stage.locator('[data-study-view="1"]').click();
    await expect(stage.locator('.allo-orbit-study')).toHaveAttribute('data-orbit-status', 'failed');
    await expect(page.locator('canvas[data-show-fft]')).toBeVisible();

    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
  });
});
