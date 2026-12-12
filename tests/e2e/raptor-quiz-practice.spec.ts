import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const lab = new GlHarness({
  toolFile: 'stem_lab/stem_tool_raptorhunt.js', toolId: 'raptorHunt',
  width: 1280, height: 800, appStyles: true, layout: 'document',
});
test.beforeAll(async () => { await lab.start(); });
test.afterEach(async ({ page }) => { await lab.destroy(page); });
test.afterAll(async () => { await lab.stop(); });
test.beforeEach(async ({ page }) => {
  await lab.mount(page, { raptorHunt: { activeSection: 'quiz' } }, undefined, { expectCanvas: false });
  await page.addStyleTag({ content: '#wrap{width:100%}' });
});

test('a phone practice run reviews both missed questions without changing the original score', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const panel = page.locator('#rh-panel-quiz');
  const button = (name: string | RegExp) => panel.getByRole('button', { name, exact: true });
  const heading = panel.locator('[data-quiz-heading]');
  await page.locator('[data-round=owl]').press('Enter');
  await expect(heading).toBeFocused();
  await expect(button('Submit answer')).toBeInViewport();
  async function answer(choice: string | RegExp, index: number, total: number) {
    await expect(panel).toContainText('Question ' + index + ' of ' + total);
    await button(choice).click();
    await expect(button(choice)).toHaveAttribute('aria-pressed', 'true');
    await button('Submit answer').click();
    await expect(panel.locator('[data-quiz-feedback]')).toBeFocused();
    await expect(panel.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(index));
    await button(index === total ? 'See final results' : 'Next question').click();
    await expect(heading).toBeFocused();
  }
  const choices = ['Touch', 'Equal proportions', /Shapes the direction/, 'Hollow feather shafts', /At the same propagation speed/];
  for (const [i, choice] of choices.entries()) await answer(choice, i + 1, 5);
  await expect(panel).toContainText('3 / 5 correct');
  await panel.locator('summary').click();
  await expect(panel.locator('li')).toHaveCount(2);
  await expect(panel.locator('li').first()).toContainText('Hearing');
  await button(/Review 2 missed/).click();
  await answer('Hearing', 1, 2);
  await answer('More rods, fewer cones', 2, 2);
  await expect(panel).toContainText('2 / 2 correct');
  await expect(button(/Review .* missed/)).toHaveCount(0);
  await button('Back to quiz menu').click();
  await expect(panel.locator('[data-round=owl]')).toContainText('Best 3 / 5');
  await expect(panel.locator('[data-quiz-history]')).toContainText('Completed quizzes: 1');
  await expect(panel.locator('[data-quiz-history]')).not.toContainText('3/73');
  await expect(button('Start quiz with 73 questions')).toBeVisible();
});

test('topics and longer quizzes remain separate and fit a narrow host', async ({ page }) => {
  await page.addStyleTag({ content: '#wrap{width:320px}' });
  const panel = page.locator('#rh-panel-quiz');
  for (const id of ['identify', 'flight']) {
    await panel.locator('[data-round=' + id + ']').click();
    await expect(panel).toContainText('Question 1 of 5');
    await panel.getByText('End practice').click();
  }
  await panel.getByRole('button', { name: /Easy .*17 questions/ }).click();
  await panel.getByRole('button', { name: 'Start quiz with 17 questions' }).click();
  await expect(panel).toContainText('Question 1 of 17');
  expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => (window as any).__events.errors)).toEqual([]);
});

test('a completed long quiz records a best only for its own difficulty', async ({ page }) => {
  await page.evaluate(() => {
    const host = window as any;
    host.__toolData.raptorHunt.quiz = {
      started: true, difficulty: 'easy', ix: 16, score: 12, answered: true, selected: 0,
      completedRuns: 2, bestScore: 60, missedIds: []
    };
    host.__rerender();
  });
  const panel = page.locator('#rh-panel-quiz');
  await panel.getByRole('button', { name: 'See final results' }).click();
  await panel.getByRole('button', { name: 'Back to quiz menu' }).click();
  const history = panel.locator('[data-quiz-history]');
  await expect(history).toContainText('12/17');
  await expect(history).toContainText('Completed quizzes: 3');
  await panel.getByRole('button', { name: /Medium .*31 questions/ }).click();
  await expect(history).not.toContainText('12/');
  await expect(history).not.toContainText('60/');
  await panel.getByRole('button', { name: /Easy .*17 questions/ }).click();
  await expect(history).toContainText('12/17');
});
