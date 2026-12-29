// Number Line stage C (2026-11-03 evening): axe WCAG A/AA + 320px reflow in a real
// browser for the "Start here" path of each band, the grouped tab bar, the
// clickable line-plot grid, skip-count prediction and the teacher panel, in
// light, dark and high-contrast modes.
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium } from 'playwright';
import { loadTool, prepareStemBrowserRender, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { axeSource, numberLineBrowserHost, runtimeAppCssSheets } from './helpers/numberline_browser_theme.js';

const FILE = process.env.NUMBERLINE_DEEP_SRC || 'stem_lab/stem_tool_numberline.js';
const root = process.cwd();
const cssDirectory = path.join(root, 'app/static/css');
const cssFile = fs.readdirSync(cssDirectory).find((file) => /^main\.[a-z0-9]+\.css$/i.test(file));
const cssSource = fs.readFileSync(path.join(cssDirectory, cssFile), 'utf8');

const lpItem = { id: 'w-lp', kind: 'lineplot', band: 'b45', prec: 8, a: 2, span: 1, cols: 9, counts: [1, 2, 0, 3, 1, 2, 0, 1, 1], data: [2, 2.125, 2.125, 2.375, 2.375, 2.375, 2.5, 2.625, 2.625, 2.875, 3], thing: 'leaf', tries: 1,
  questions: [{ id: 'mode', answer: 2.375, count: 3 }, { id: 'range', answer: 1, max: 3, min: 2 }, { id: 'total', v: 2.375, answer: 7.125, count: 3 }] };
const B23 = { gradeLevel: '2nd Grade' }, B6 = { gradeBand: 'g68', gradeLevel: '6th Grade' };
const CASES = [
  ...[{ isContrast: true }, { isDark: true }, {}].map((theme, i) => ({
    name: 'expanded learner review, ' + ['high contrast', 'dark', 'light'][i], mark: 'data-nl-review', openReview: true,
    state: { tab: 'challenges', ppBand: 'b6', ppMissed: [
      { type: 'order', band: 'b6', reviewed: true }, { type: 'placeRational', band: 'b6' }, { type: 'icDebt', band: 'b6' }
    ] }, overrides: { ...B6, ...theme }
  })),
  { name: 'grades 2-3 path with ticks, skip-count prediction with a named slip', mark: 'data-skip-mis="skip_direction"', state: { tab: 'skipcount', skipFrom: 0, skipBy: 5, skipCount: 4, skipShown: 1, ppSolvedByType: { placeWhole: 2 }, skipPred: { key: '0|5|forward|2', text: '0', tries: 1, hints: 1, fb: { kind: 'wrong', mis: 'skip_direction' } } }, overrides: B23 },
  { name: 'grades 2-3 path, dark, skip-count result', mark: 'data-skip-pred-result', state: { tab: 'skipcount', skipShown: 2, skipPredLast: { kind: 'correct', base: '0|2|forward', n: 2, v: 4, xp: 1, independent: true } }, overrides: Object.assign({ isDark: true }, B23) },
  { name: 'grades 4-5 path + line plot grid with hints', mark: 'role="grid"', state: { tab: 'measure', msMode: 'plot', cerDone: true, lp: { item: lpItem, counts: [1, 1, 0, 3, 0, 0, 0, 0, 0], sel: 3, struck: { 0: true }, status: 'open', tries: 1, hints: 2, fb: { kind: 'wrong', mis: 'lp_too_few', col: 1 }, q: {} } } },
  { name: 'line plot grid, high contrast', mark: 'data-lp-cell', state: { tab: 'measure', msMode: 'plot', lp: { item: lpItem, counts: [0, 0, 0, 0, 0, 0, 0, 0, 0], sel: 0, struck: {}, status: 'open', tries: 0, q: {} } }, overrides: { isContrast: true } },
  { name: 'line plot questions with a hint ladder, dark', mark: 'data-nl-lp-questions', state: { tab: 'measure', msMode: 'plot', lp: { item: lpItem, counts: lpItem.counts, status: 'correct', tries: 1, fb: { kind: 'correct', xp: 5, independent: true }, q: { 0: { text: '', tries: 0, hints: 2 } } } }, overrides: { isDark: true } },
  { name: 'grade 6 path, teacher panel with the session note', mark: 'data-nl-teacher-session', state: { tab: 'intctx', nlbSolved: { icPlace: 2 } }, overrides: Object.assign({ isTeacherMode: true }, B6) },
  { name: 'grade 6 decimal compare revealed on demand, high contrast', mark: 'data-nl-revealed="dzCompare"', state: { tab: 'decimals', dz: { mode: 'compare', item: { id: 'w-dc', kind: 'dzCompare', band: 'b6', sa: '0.4', sb: '0.375', a: 0.4, b: 0.375, rel: '>', binary: true }, choice: '=', status: 'revealed', tries: 2, missed: true, hints: 1, fb: { kind: 'wrong', mis: 'dz_not_equal' } } }, overrides: Object.assign({ isContrast: true }, B6) },
];
describe('Number Line stage C surfaces pass WCAG A/AA and 320px reflow in a real browser', () => {
  let browser;
  beforeAll(async () => { browser = await chromium.launch({ headless: true }); });
  afterAll(async () => { if (browser) await browser.close(); }, 30000);

  // A real browser is essential here. A native number field can silently
  // discard the decimal separator or entire digits before React sees them.
  for (const [lang, shard, quarter] of [
    ['en', 'ui_strings_stem.p10.js', '0.25'],
    ['es', 'lang/stem/spanish_latin_america.p10.js', '0,25'],
    ['ar', 'lang/stem/arabic.p10.js', '٠٫٢٥'],
  ]) {
    async function practice(seed, test) {
      const strings = JSON.parse(fs.readFileSync(shard, 'utf8')).stem.numberline;
      const page = await browser.newPage({ locale: lang, viewport: { width: 320, height: 700 }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.setDefaultTimeout(4500);
      try {
        await page.setContent('<!doctype html><html lang="' + lang + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') +
          '"><head><style>' + cssSource + '</style></head><body>' +
          numberLineBrowserHost('<div id="mount"></div>') + '</body></html>');
        for (const content of runtimeAppCssSheets) await page.addStyleTag({ content });
        for (const path of ['desktop/web-app/node_modules/react/umd/react.production.min.js',
          'desktop/web-app/node_modules/react-dom/umd/react-dom.production.min.js']) await page.addScriptTag({ path });
        await page.evaluate(() => { window.StemLab = { registerTool(id, config) { this[id] = config; } }; });
        await page.addScriptTag({ path: FILE });
        await page.evaluate(({ table, seed }) => {
          const h = window.React.createElement;
          const noop = () => {};
          function App() {
            const [state, update] = window.React.useState({ _numberline: seed });
            window.practice = state._numberline;
            return window.StemLab.numberline.render({
              React: window.React, toolData: state, setToolData: update, isTeacherMode: false,
              gradeLevel: '5th Grade', gradeBand: 'g35', theme: 'light', props: {},
              icons: new Proxy({}, { get: () => () => null }),
              t: (key, fallback) => table[key.split('.').pop()] || fallback || key,
              addToast: noop, setStemLabTool: noop, awardXP: noop, beep: noop,
              srOnly: text => h('span', { className: 'sr-only' }, text),
              announceToSR: noop, a11yClick: fn => ({ onClick: fn }),
            });
          }
          window.ReactDOM.createRoot(document.querySelector('#mount')).render(h(App));
        }, { table: strings, seed });
        await test(page, strings);
        expect(errors).toEqual([]);
      } finally {
        await page.close();
      }
    }

    it('keyboard practice in ' + lang + ' preserves the typed decimal and reviews one fresh item at 320px', async () => {
      const table = JSON.parse(fs.readFileSync(shard, 'utf8')).stem.numberline;
      const seed = {
        muted: true, tab: 'challenges', challengeMode: 'quick', difficulty: 'medium',
        range: { min: 0, max: 2 }, teacher: { allowReveal: false }, ppBand: 'b45',
        challenge: { type: 'fraction', _arrowValue: 0.25, answer: 0.3, exact: 0.25,
          num: 1, den: 4, roundPlaces: 1, question: table.q_fraction_round.replace('{f}', '1/4') },
      };
      await practice(seed, async (page, strings) => {
        const field = page.locator('input[data-nl-start]');
        const list = page.locator('[data-nl-review]');
        const summary = list.locator('summary');
        const enter = async text => {
          await field.focus();
          await field.selectText();
          await page.keyboard.insertText(text);
          expect(await field.inputValue()).toEqual(text);
          await page.keyboard.press('Enter');
        };
        await enter('1/4');
        expect(await page.locator('#nl-entry-format').innerText()).toContain(strings.entry_retry);
        expect(await page.evaluate(() => window.practice.score)).toBeUndefined();
        await enter('9');
        expect(await list.count()).toBe(0);
        await enter('8');
        expect(await summary.textContent()).toContain(strings.review_count.replace('{n}', '1'));
        await summary.press('Enter');
        await page.keyboard.press('Tab');
        expect(await page.locator(':focus').getAttribute('data-nl-review-skill')).toBe('fraction');
        await page.keyboard.press('Enter');
        await page.locator('[data-nl-keep-work]:focus').waitFor();
        expect(await list.innerText()).toContain(strings.review_replace_note);
        expect(await list.innerText()).not.toMatch(/\{skill\}|1\/4|0\.25/);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        await page.keyboard.press('Enter');
        await page.locator('input[data-nl-start]:focus').waitFor();
        expect(await field.inputValue()).toBe('8');
        await enter(quarter);
        expect(await field.isDisabled()).toBe(true);
        expect(await page.evaluate(() => window.practice.score.correct)).toBe(0);
        expect(await summary.textContent()).toContain(strings.review_count.replace('{n}', '1'));
        await summary.press('Enter');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        await page.locator('input[data-nl-start]:focus').waitFor();
        expect(await field.inputValue()).toBe('');
        const fresh = await page.evaluate(() => window.practice.challenge);
        expect([fresh.num, fresh.den]).not.toEqual([1, 4]);
        await enter(String(fresh.answer));
        expect(await summary.textContent()).toContain(strings.review_done);
        expect(await list.locator('[data-nl-reviewed="fraction"]').count()).toBe(1);
        expect(await page.evaluate(() => window.practice.ppMissed)).toMatchObject([{ answer: '8', reviewed: true }]);
        expect(await page.evaluate(() => window.practice.independentCorrect)).toBe(1);
      });
    }, 30000);

    it('reads and plots in ' + lang + ' without swapping the numerator and denominator or revealing the comparison', async () => {
      await practice({ tab: 'fracdec', muted: true, fdValue: 0.375, fdDen: 4, fdMoreOpen: true, fdCompareOn: true },
        async (page, strings) => {
          const match = page.locator('[data-nl-match-tick]');
          const n = page.locator('#fdNum'), d = page.locator('#fdDenInput');
          const submit = async (el, value) => {
            await el.focus();
            await page.keyboard.insertText(value);
            await el.press('Enter');
          };
          expect(await match.textContent()).toBe(strings.fd_more_parts.replace('{d}', '8'));
          await match.press('Enter');
          await page.locator('svg[role="slider"]:focus').first().waitFor();
          expect(await page.evaluate(() => window.practice.fdValue)).toBe(0.375);
          expect((await n.boundingBox()).x).toBeLessThan((await d.boundingBox()).x);
          await submit(n, lang === 'ar' ? '١' : '1');
          expect(await page.locator(':focus').getAttribute('id')).toBe('fdDenInput');
          await submit(d, lang === 'ar' ? '٣' : '3');
          expect(await page.locator('[data-nl-equivalent="decimal"]').textContent()).toBe('0.333333…');
          await page.locator('#nl-fd-compare-value').fill(lang === 'ar' ? '٠٫٣٣٣' : '0,333');
          const check = page.locator('[data-nl-fd-compare-check]');
          expect(await check.textContent()).toContain(strings.fd_cmp_prompt);
          expect(await check.locator('[data-nl-fd-result]').count()).toBe(0);
          await check.locator('[data-nl-fd-symbol=">"]').press('Enter');
          expect(await check.innerText()).toContain('1000/3000 > 999/3000');
          expect(await check.innerText()).not.toMatch(/\{\w+\}/);
          const bounds = await page.evaluate(() => [document.documentElement,
            ...document.querySelectorAll('[data-nl-fd-compare-check], [data-nl-plot-inputs]')]
            .map(e => e.scrollWidth - e.clientWidth));
          expect(bounds.every(px => px <= 1), String(bounds)).toBe(true);
        });
    }, 30000);
  }

  for (const testCase of CASES) {
    it(testCase.name, async () => {
      resetStemLab();
      document.head.querySelectorAll('style').forEach((style) => style.remove());
      loadTool(FILE, 'numberline');
      const rendered = prepareStemBrowserRender(renderTool('numberline', { _numberline: { muted: true, ...testCase.state } }, testCase.overrides));
      expect(rendered.html, 'the learning path is rendered').toContain('data-nl-path');
      expect(rendered.html, 'the stage C surface is rendered').toContain(testCase.mark);
      const page = await browser.newPage({ viewport: { width: 320, height: 760 } });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setContent('<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + cssSource +
        '</style></head><body>' + numberLineBrowserHost(rendered.html, testCase.overrides) + '</body></html>', { waitUntil: 'domcontentloaded' });
      for (const css of runtimeAppCssSheets) await page.addStyleTag({ content: css });
      for (const css of rendered.cssSheets) await page.addStyleTag({ content: css });
      if (testCase.openReview) {
        const list = page.locator('[data-nl-review]');
        await list.locator('summary').press('Enter');
        expect(await list.locator('button:visible').count()).toBe(2);
        expect(await list.locator('summary, button').evaluateAll(nodes => nodes.every(n => n.offsetHeight >= 44))).toBe(true);
      }
      await page.addScriptTag({ content: axeSource });
      await page.evaluate(() => { for (const a of document.getAnimations()) a.cancel(); });
      const audit = await page.evaluate(async () => axe.run('#tool-root', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
      const reflow = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
      // Every path step and every tab is a 24px+ target; plot cells are whole columns.
      const small = await page.evaluate(() => [...document.querySelectorAll('[data-nl-path] button, [role="tab"], [data-lp-cell]')].map((el) => el.getBoundingClientRect()).filter((r) => r.width < 24 || r.height < 24).length);
      await page.close();
      expect(audit.violations.map((v) => ({ id: v.id, targets: v.nodes.slice(0, 4).map((n) => ({ target: n.target, html: n.html.slice(0, 160), data: n.any && n.any[0] && n.any[0].data ? { fg: n.any[0].data.fgColor, bg: n.any[0].data.bgColor, ratio: n.any[0].data.contrastRatio } : undefined })) }))).toEqual([]);
      expect(reflow.scrollWidth).toBeLessThanOrEqual(reflow.clientWidth);
      expect(small).toBe(0);
    }, 60000);
  }
});
