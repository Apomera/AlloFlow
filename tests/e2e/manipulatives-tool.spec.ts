import { test, expect } from '@playwright/test';
import { bootAlloFlow, openStemLab } from './helpers';

// Smoke test for Math Manipulatives v3.
// Covers the v3 expansion from 4 modes to 17 (12 manipulatives + 5 meta modes).
test.describe('Math Manipulatives v3', () => {
  test('opens, switches between v3 modes, and exercises challenges', async ({ page }) => {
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
        if (!/firebase|firestore|workbox|GA_/i.test(text)) {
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

    // Open Math Manipulatives
    const manipBtn = page.locator('button').filter({ hasText: /Math Manipulatives/i }).first();
    await manipBtn.waitFor({ state: 'visible', timeout: 30000 });
    await manipBtn.click({ force: true });
    await page.waitForTimeout(1500);

    // Verify the default mode selector (Base-10 Blocks) is visible
    const modeSelect = page.getByRole('combobox', { name: /Choose a tool by learning goal/i });
    await expect(modeSelect).toBeVisible({ timeout: 30000 });
    await expect(modeSelect).toHaveValue('blocks');

    // Helper to switch tools through the real goal-grouped selector and ignore collapsed <details> text
    const selectMode = async (value: string) => {
      await modeSelect.selectOption(value);
      await expect(modeSelect).toHaveValue(value);
      await page.waitForTimeout(300);
    };
    const expectVisibleText = async (pattern: RegExp) => {
      await expect(page.getByText(pattern).filter({ visible: true }).first()).toBeVisible();
    };

    // Open Ten Frames mode (v3 addition)
    await selectMode('tenFrame');
    await expectVisibleText(/Double frame|of 10/i);

    // Open Counters mode
    await selectMode('counters');
    await expectVisibleText(/Net value|yellow|red/i);

    // Open Pattern Blocks mode
    await selectMode('patternBlocks');
    await expectVisibleText(/Shape palette|Hexagon/i);

    // Open Hundreds Chart
    await selectMode('hundredsChart');
    await expectVisibleText(/Skip-count|Show primes/i);

    // Open Cuisenaire
    await selectMode('cRods');
    await expectVisibleText(/Rod palette|Workspace/i);

    // Open Number Bonds
    await selectMode('numberBonds');
    await expectVisibleText(/Explore|Practice|Rainbow/i);

    // ── v3.1 NEW MANIPULATIVES ──
    // (Number Line mode removed in v3.2 — the richer standalone stem_tool_numberline.js
    //  covers number-line work. Use the STEM Lab launcher's Number Line tool instead.)

    // Fraction Bars
    await selectMode('fracBars');
    await expectVisibleText(/1\/2|1\/3|1\/4|Clear/i);

    // Algebra Tiles
    await selectMode('algebraTiles');
    await expectVisibleText(/Tile palette|expression|zero pair/i);

    // ── v3 META MODES ──

    // CRA Progression
    await selectMode('cra');
    await expectVisibleText(/Choose an operation|Addition|Concrete/i);

    // Challenge Hub
    await selectMode('challenges');
    await expectVisibleText(/Pick a problem|Categories/i);

    // Brain Teasers
    await selectMode('puzzles');
    await expectVisibleText(/Brain Teaser|Show hint|Reveal answer/i);

    // History
    await selectMode('history');
    await expectVisibleText(/BCE|Cuisenaire|Abacus/i);

    // Curriculum Map
    await selectMode('curriculum');
    await expectVisibleText(/Legend|core|intro|review/i);

    // Glossary
    await selectMode('glossary');
    await expectVisibleText(/Place value|Regroup|Decompose/i);

    // Standards
    await selectMode('standards');
    await expectVisibleText(/Grade|CCSS|standard/i);

    // Library
    await selectMode('library');
    await expectVisibleText(/Save|Saved|Export JSON/i);

    // Teacher
    await selectMode('teacher');
    await expectVisibleText(/Student progress|Export|Reset/i);

    // Activity Cards
    await selectMode('activities');
    await expectVisibleText(/MATERIALS|STEPS|EXTENSION/i);

    // Help & FAQ
    await selectMode('help');
    await expectVisibleText(/FAQ|Shortcuts|About/i);

    // Verify no critical page errors
    expect(pageErrors).toHaveLength(0);
  });
});
