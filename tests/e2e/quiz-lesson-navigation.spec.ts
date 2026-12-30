import { test, expect } from '@playwright/test';

// A fresh context and the bundled lesson keep this independent of classes, AI and student data.
test('a learner can leave a partial quiz for writing and return without submitting', async ({ page }) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-pathway="teacher"]').click({ timeout: 60000 });
  await page.locator('[data-lesson-map-finished-example]').click();
  await page.locator('[data-lesson-map-shelf-open="quiz"]').click();
  await expect(page.locator('[data-assessment-settings-toggle]')).toBeVisible();
  // The header and both lesson bars used to leave only a thin, independently
  // scrolling strip of content on a phone turned sideways.
  await page.setViewportSize({ width: 740, height: 360 });
  const firstQuestion = page.locator('#assessment-question-0:visible').first();
  await firstQuestion.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(firstQuestion).toBeInViewport({ ratio: 0.75 });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.locator('[data-help-key="header_view_student"]:visible').first().click();
  await expect(page.locator('[data-assessment-student-view]')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });

  const jump = page.locator('[data-assessment-question-shortcuts] [data-assessment-next-unanswered]');
  const exit = page.locator('[data-lesson-continue]').filter({ has: page.locator('[data-lesson-quiz-exit]') });
  const answer = page.locator('#assessment-question-0 [data-assessment-choice]').filter({ hasText: 'Carbon dioxide from the air' });
  await expect(jump).toHaveAccessibleName('Next unanswered · Question 1');
  await expect(exit).toContainText('Writing');
  await expect(exit).toHaveAccessibleName(/Next activity.*Step 9 of 11.*Explain It Like a Scientist/);
  await answer.click();
  await expect(answer).toHaveAttribute('aria-pressed', 'true');
  await expect(jump).toHaveAccessibleName('Next unanswered · Question 2');
  await expect(page.locator('[data-assessment-draft-status]')).toContainText('Quiz draft · Saved in this tab');
  await expect(page.locator('[data-save-chip="confirmed"]')).toHaveCount(0);
  await jump.press('Enter');
  await expect(page.locator('#assessment-question-1')).toBeFocused();
  await expect(page.locator('[data-assessment-answered-count]')).toHaveText('1 / 7');

  await page.setViewportSize({ width: 320, height: 640 });
  await expect(exit.locator('[data-lesson-quiz-exit]')).toBeInViewport();
  await exit.click();
  await expect(page.locator('[data-lesson-menu]')).toHaveAccessibleName(/Step 9 of 11/);
  await page.locator('[data-lesson-actions] [data-lesson-back]').press('Enter');
  await expect(answer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-assessment-answered-count]')).toHaveText('1 / 7');
  await expect(page.locator('[data-assessment-submitted]')).toHaveCount(0);
  await page.locator('[data-assessment-submit-footer]').getByRole('button', { name: 'Review & submit' }).click();
  await expect(page.locator('#assessment-review-title')).toBeVisible();
  const counters = page.locator('[data-assessment-review-counts] > div');
  await expect(counters).toHaveCount(3);
  expect(await counters.evaluateAll(cells => cells.every(cell => {
    const label = cell.lastElementChild!;
    const range = document.createRange();
    range.selectNodeContents(label);
    const text = range.getBoundingClientRect();
    const box = cell.getBoundingClientRect();
    return text.width > 0 && text.left >= box.left && text.right <= box.right &&
      text.top >= box.top && text.bottom <= box.bottom && cell.scrollWidth <= cell.clientWidth + 1;
  }))).toBe(true);
  await expect(page.locator('[data-allobot-control-surface="true"][data-allobot-control-live="false"]:visible')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('#assessment-review-title')).toHaveCount(0);
  await expect(answer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-assessment-submitted]')).toHaveCount(0);
});
