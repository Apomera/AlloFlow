import { expect, test } from '@playwright/test';

test('a teacher can start with a passage, switch sources and read it without AI', async ({ page }) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-pathway="teacher"]').click({ timeout: 60000 });
  await page.locator('[data-lesson-map-branch="lesson"]').press('Enter');
  await expect(page.locator('[data-lesson-map-step="1"] h3')).toBeFocused();
  const field = page.locator('[data-lesson-map-paste-textarea]');
  await expect(field).toBeInViewport();
  const next = page.locator('[data-lesson-map-use-material]');
  await field.fill('Sunlight helps plants grow');
  await expect(next).toBeDisabled();
  await field.fill('Sunlight helps plants grow quickly');
  await expect(next).toBeEnabled();
  const passage = 'Plants use sunlight to make food. Roots take up water from the soil.';
  await field.fill(passage);
  await expect(field).toBeFocused();
  await page.locator('[data-lesson-map-source="url"]').click();
  await expect(page.locator('[data-lesson-map-url-input]')).toBeFocused();
  await page.locator('[data-lesson-map-source="paste"]').click();
  await expect(field).toHaveValue(passage);
  await next.click();
  await expect(page.locator('[data-lesson-map-step="2"] h3')).toBeFocused();
  await page.locator('[data-lesson-map-to-activities]').click();
  await expect(page.locator('[data-lesson-map-step="3"] h3')).toBeFocused();
  const read = page.locator('[data-lesson-map-step3-read-original]');
  await expect(read).toBeInViewport();
  await read.click();
  await expect(page.getByText('Listen to original', { exact: true }).first()).toBeVisible();
  await expect(page.locator('#allo-resource')).toContainText('Roots take up water');
});

test('the ready lesson stays searchable and the planner stays navigable on a phone', async ({ page }) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-pathway="teacher"]').click({ timeout: 60000 });
  await page.locator('[data-lesson-map-finished-example]').click();

  // A phone used to hide every result after the third, including exact matches.
  const filter = page.locator('[data-lesson-map-filter]');
  const results = page.locator('#lesson-map-resource-results [data-lesson-map-shelf-open]');
  await filter.fill('a');
  await expect(results.nth(3)).toBeVisible();
  const count = await results.count();
  await expect(results.filter({ visible: true })).toHaveCount(count);
  const summary = page.locator('[data-lesson-map-built-shelf]').getByRole('status').filter({ hasText: 'Showing' });
  await expect(summary).toContainText(`Showing ${count} of`);
  await filter.press('Enter');
  await expect(results.first()).toBeFocused();
  await filter.press('Escape');
  await expect(filter).toHaveValue('');
  await expect(page.locator('[data-lesson-map-read-original]')).toBeVisible();

  await page.locator('[data-lesson-map-planning-toggle]').press('Enter');
  const steps = page.locator('#lesson-map-steps');
  const bar = steps.locator('.lm-step-bar');
  const buttons = bar.locator('nav button');
  await expect(buttons.first()).toBeFocused();
  for (const [width, height, step] of [[390, 844, 3], [320, 640, 4], [390, 844, 1]]) {
    await page.setViewportSize({ width, height });
    const button = buttons.nth(step - 1);
    await button.click();
    const heading = steps.locator(`[data-lesson-map-step="${step}"] h3`);
    await expect(heading).toBeFocused();
    await expect(button).toHaveAttribute('aria-current', 'step');
    await expect(bar).toBeInViewport({ ratio: 0.99 });
    // Shared mobile navigation rules can make otherwise visible buttons overlap.
    await expect.poll(() => bar.evaluate(el => {
      const rects = [...el.querySelectorAll('button')].map(b => b.getBoundingClientRect());
      return rects.every((r, i) => r.width >= 44 && r.height >= 44 &&
        rects.slice(i + 1).every(s => r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom));
    })).toBe(true);
    const clearance = () => heading.evaluate(h =>
      h.getBoundingClientRect().top - document.querySelector('.lm-step-bar')!.getBoundingClientRect().bottom
    );
    await expect.poll(clearance).toBeGreaterThanOrEqual(0);
    if (step === 4) {
      // A short pane can grow without changing width when a notice or keyboard closes.
      await page.setViewportSize({ width, height: 530 });
      await expect(steps).not.toHaveAttribute('data-lm-pinned');
      await button.press('Enter');
      await expect(heading).toBeFocused();
      await page.setViewportSize({ width, height: 700 });
      await expect(steps).toHaveAttribute('data-lm-pinned');
      await expect.poll(clearance).toBeGreaterThanOrEqual(0);
      await expect(heading).toBeInViewport({ ratio: 1 });
    }
  }
  await expect(page.locator('[data-lesson-map-edit-source]')).toBeVisible();
  await page.setViewportSize({ width: 740, height: 360 });
  await buttons.nth(2).click();
  await expect(steps).not.toHaveAttribute('data-lm-pinned');
  await expect(steps.locator('[data-lesson-map-step="3"] h3')).toBeInViewport();
  await bar.locator('[data-lesson-map-return]').press('Enter');
  await expect(page.locator('[data-lesson-map-ready]')).toBeVisible();
});
