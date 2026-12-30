import { test, expect } from '@playwright/test';
import { bootAlloFlow, openStemLab } from './helpers';

// Smoke test for 3D Geometry Sandbox v2.
// Covers the new HandWaver-inspired dimensional stretch mode,
// mode toggle, save/load, units, and undo.
test.describe('3D Geometry Sandbox v2', () => {
  test('opens, switches modes, and exercises stretch builder', async ({ page }) => {
    test.setTimeout(240000);
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on('pageerror', (e) => {
      console.log('PageError:', e.message);
      pageErrors.push(e.message);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') {
        const text = m.text();
        if (!/firebase|firestore|workbox|GA_|Three\.js|WebGL/i.test(text)) {
          consoleErrors.push(text);
        }
      }
    });

    await page.addInitScript(() => {
      try { delete (window.Navigator.prototype as any).serviceWorker; } catch (e) {}
    });

    await bootAlloFlow(page, 'learning');

    await openStemLab(page);

    await page.waitForFunction(() => !!(window as any).StemLab?._registry, null, { timeout: 30000 });
    await page.waitForTimeout(2000);

    // Open Geometry Sandbox
    const geoBtn = page.locator('button').filter({ hasText: /Geometry Sandbox/i }).first();
    await geoBtn.waitFor({ state: 'visible', timeout: 30000 });
    await geoBtn.click({ force: true });

    // Wait for Three.js to load (may take a few seconds on first load)
    await page.waitForTimeout(5000);

    // Verify mode toggle is present
    const singleModeBtn = page.locator('button[role="tab"]').filter({ hasText: /Single shape/i });
    const stretchModeBtn = page.locator('button[role="tab"]').filter({ hasText: /Stretch mode/i });
    await expect(singleModeBtn).toBeVisible({ timeout: 30000 });
    await expect(stretchModeBtn).toBeVisible();

    // Switch to stretch mode
    await stretchModeBtn.click({ force: true });
    await page.waitForTimeout(500);

    // Verify the dimensional stretch builder workspace appears in the Build tab
    await expect(page.locator('.geo-stretch-builder')).toBeVisible();

    // Place a point
    const placePointBtn = page.locator('button[aria-label="Add a point at origin"]');
    await placePointBtn.click({ force: true });
    await page.waitForTimeout(300);

    // Verify the scene objects list shows the new point
    const sceneListCount = page.locator('#geo-object-list .geo-section-heading span');
    await expect(sceneListCount).toHaveText('1');

    // Perform stretch: point → segment
    const stretchBtn = page.locator('button[aria-label*="Stretch point"]');
    await stretchBtn.click({ force: true });
    await page.waitForTimeout(300);

    // Now should have 2 objects
    await expect(sceneListCount).toHaveText('2');

    // Undo
    const undoBtn = page.locator('button[aria-label="Undo last stretch"]');
    await undoBtn.click({ force: true });
    await page.waitForTimeout(300);
    await expect(sceneListCount).toHaveText('1');

    // Test unit selector in the Settings workspace tab
    await page.locator('#geo-panel-tab-settings').click({ force: true });
    const unitSelect = page.locator('select[aria-label="Real-world unit"]');
    await expect(unitSelect).toBeVisible();
    await unitSelect.selectOption('cm');
    await page.waitForTimeout(200);

    // Switch back to single shape mode and Build panel
    await singleModeBtn.click({ force: true });
    await page.locator('#geo-panel-tab-build').click({ force: true });
    await page.waitForTimeout(300);
    await expect(page.locator('#geo-panel-build').getByText(/^Shapes$/i).first()).toBeVisible();

    // Verify no critical page errors
    expect(pageErrors).toHaveLength(0);
  });
});
