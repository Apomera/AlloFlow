import { test, expect } from '@playwright/test';

// Follow the local example from first launch to the learner's quiz.
test('forced colors keep teacher choices readable and quiz actions identifiable on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  const teacher = page.locator('[data-pathway="teacher"]');
  await expect(teacher).toBeVisible({ timeout: 60000 });
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const contrastFailures = () => page.evaluate(async () => {
    const { violations }: import('axe-core').AxeResults = await (window as any).axe.run(document.body, {
      runOnly: { type: 'rule', values: ['color-contrast'] },
    });
    return violations.flatMap(rule => rule.nodes.map(node => node.target));
  });
  expect(await contrastFailures()).toEqual([]);
  await teacher.press('Enter');
  const example = page.locator('[data-lesson-map-finished-example]');
  await expect(example).toBeVisible();
  await expect(page.locator('.allo-premium-pii-text')).toBeVisible();
  expect(await contrastFailures()).toEqual([]);

  const voice = page.locator('[data-lesson-map-voice-toggle]');
  const workspace = page.locator('.lm-map-header [data-lesson-map-exit]');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: width === 320 ? 640 : 844 });
    await expect(voice).toBeInViewport();
    await expect(workspace).toBeInViewport();
    const [a, b] = await Promise.all([voice.boundingBox(), workspace.boundingBox()]);
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(2);
    expect(Math.min(a!.height, b!.height)).toBeGreaterThanOrEqual(44);
    expect(a!.x + a!.width).toBeLessThanOrEqual(b!.x);
    await expect(example).toBeInViewport({ ratio: 1 });
  }
  await example.press('Enter');
  await page.locator('[data-lesson-map-shelf-open="quiz"]').press('Enter');
  await expect(page.locator('[data-assessment-settings-toggle]')).toBeVisible();
  await page.locator('[data-help-key="header_settings_toggle"]:visible').first().press('Enter');
  await page.getByRole('button', { name: 'Switch to Student View', exact: true }).first().press('Enter');
  await expect(page.locator('[data-assessment-student-view]')).toBeVisible();
  const review = page.getByRole('button', { name: 'Review & submit', exact: true });
  await expect(review).toHaveCount(2);
  for (const action of [page.locator('[data-assessment-skip]'), review.first(), review.last()]) {
    await expect(action).toHaveCSS('border-top-style', 'solid');
    await expect(action).not.toHaveCSS('border-top-width', '0px');
  }
  await review.first().press('Enter');
  await expect(page.locator('#assessment-review-title')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(review.first()).toBeFocused();
  await expect(page.locator('[data-assessment-submitted]')).toHaveCount(0);
});
