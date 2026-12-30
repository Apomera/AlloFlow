import { expect, test } from '@playwright/test';

test('Test Prep keeps the complete heading and display controls reachable on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  const teacher = page.locator('[data-pathway="teacher"]');
  await expect(teacher).toBeVisible({ timeout: 60000 });
  await teacher.press('Enter');
  await expect(page.locator('[data-lesson-map-finished-example]')).toBeVisible();
  const tools = page.getByRole('button', { name: 'Learning Tools', exact: true }).first();
  if (!await tools.isVisible()) {
    await page.locator('[data-help-key="header_settings_toggle"]:visible').first().press('Enter');
  }
  await tools.press('Enter');
  await page.getByRole('button', { name: /Test Prep Hub/ }).first().press('Enter');
  const dialog = page.locator('[data-test-prep-hub-root]');
  const controls = dialog.locator('[data-test-prep-header-controls]');
  const title = dialog.locator('#test-prep-title');
  const toggle = dialog.locator('[data-test-prep-mobile-controls-toggle]');
  const close = dialog.getByRole('button', { name: 'Close Test Prep Hub', exact: true });
  await expect(title).toHaveText('Test Prep Hub', { timeout: 30000 });
  const check = async () => {
    await expect(title).toBeInViewport({ ratio: 1 });
    await expect(close).toBeInViewport({ ratio: 1 });
    if (page.viewportSize()!.width < 640) {
      await expect(toggle).toBeInViewport({ ratio: 1 });
    }
    await expect.poll(() => title.evaluate(node => node.scrollWidth <= node.clientWidth + 1
      && node.scrollHeight <= node.clientHeight + 1 && node.clientWidth >= 50)).toBe(true);
    expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    // An enlarged header could consume almost the entire dialog on a short tablet.
    if (page.viewportSize()!.width >= 640) {
      await expect(controls).toBeInViewport({ ratio: 1 });
      expect(await dialog.evaluate(node => {
        const header = node.querySelector('header')!;
        return header.clientHeight <= node.clientHeight / 2;
      })).toBe(true);
    }
    expect(await close.evaluate(node => {
      const b = node.getBoundingClientRect();
      return b.width >= 44 && b.height >= 44 && node.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
    })).toBe(true);
  };
  for (const width of [320, 360, 390, 640, 768, 1280, 320]) {
    await page.setViewportSize({ width, height: width >= 640 ? 800 : 640 });
    await check();
  }
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(controls).toBeVisible();
  const faster = controls.locator('[data-test-prep-global-rate-faster]');
  const reset = controls.locator('[data-test-prep-global-rate-reset]');
  await faster.press('Enter');
  await expect(reset).toHaveText('110%');
  await reset.press('Enter');
  await expect(reset).toHaveText('100%');
  await controls.getByRole('button', { name: /Larger text/i }).press('Enter');
  await expect(dialog).toHaveAttribute('data-test-prep-text-size', 'large');
  await check();
  await toggle.press('Enter');
  await expect(controls).toBeHidden();
  await check();
  for (const width of [390, 640, 768, 879, 880, 320]) {
    await page.setViewportSize({ width, height: width >= 640 ? 480 : 640 });
    await check();
  }
  await close.press('Enter');
  await expect(dialog).toBeHidden();
});
