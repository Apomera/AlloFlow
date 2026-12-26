// On a phone the reader's mode bar wrapped to five rows and the passage started
// below the first screen (2026-10-29 review). Every action should fit without
// sideways scrolling. Student Focus exposes word help and a labelled exit.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const web = createRequire(resolve('desktop/web-app/package.json'));
const { buildAppStylesModule } = require('../_build_app_styles_module.js');
const { INPUTS, renderReaderModule } = require('../dev-tools/lib/reader_compiler.cjs');
const fixture = readFileSync('dev-tools/reader_route_browser.cjs', 'utf8').match(/const fixture = String.raw`([\s\S]*?)`;/)[1];
let browser, runtime, css, reader, appStyles;

beforeAll(async () => {
  const bundleOptions = { stdin: {
    contents: "import React from 'react';import {createRoot} from 'react-dom/client';import * as icons from 'lucide-react';window.React=React;window.createRoot=createRoot;window.AlloIcons=icons;",
    resolveDir: resolve('desktop/web-app'),
  }, bundle: true, write: false, format: 'iife', define: { 'process.env.NODE_ENV': '"production"' } };
  // esbuild needs Node's native typed arrays rather than jsdom's separate realm.
  runtime = execFileSync(process.execPath, ['-e', 'process.stdout.write(require("esbuild").buildSync(' + JSON.stringify(bundleOptions) + ').outputFiles[0].text)'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, windowsHide: true });
  const config = { ...web('./tailwind.config.js'), content: [resolve('view_simplified_source.jsx')] };
  css = (await web('postcss')([web('tailwindcss')(config)]).process('@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined })).css;
  reader = process.env.ALLO_VIEW_CANDIDATE ? readFileSync(process.env.ALLO_VIEW_CANDIDATE, 'utf8') : renderReaderModule(INPUTS.map(file => readFileSync(file, 'utf8')));
  appStyles = process.env.ALLO_STYLES_CANDIDATE ? readFileSync(process.env.ALLO_STYLES_CANDIDATE, 'utf8') : buildAppStylesModule(readFileSync('app_styles_source.jsx', 'utf8'));
  browser = await chromium.launch({ headless: true });
}, 60000);
afterAll(async () => { await browser?.close(); }, 60000);

async function renderPage(width, height = 640, options = { fullPage: false }) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: !!options.hasTouch });
  await page.route('**/*', route => route.request().url() === 'https://phone-toolbar.test/'
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="mount"></main></body></html>' })
    : route.abort());
  await page.goto('https://phone-toolbar.test/');
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: runtime });
  await page.evaluate(labels => {
    window.t = key => labels[key] || key;
    window.AlloLanguageContext = React.createContext({ t: window.t });
    window.AlloModules = {};
  }, options.labels || {});
  await page.addScriptTag({ content: appStyles });
  for (const file of ['instructional_context_module.js', 'pure_helpers_module.js', 'phase_n_misc_helpers_module.js', 'text_pipeline_helpers_module.js', 'immersive_reader_module.js']) {
    await page.addScriptTag({ content: readFileSync(file, 'utf8') });
  }
  await page.addScriptTag({ content: reader });
  await page.addScriptTag({ content: fixture });
  await page.evaluate(options => renderFixture(options), options);
  await page.locator('[data-reader-primary-tools]').waitFor();
  return page;
}

const toolbar = page => page.evaluate(() => {
  const box = el => el.getBoundingClientRect();
  const modes = [...document.querySelectorAll('[data-reader-mode-buttons] > button')].map(el => ({ top: Math.round(box(el).top), height: box(el).height, text: el.textContent }));
  const display = document.querySelector('[data-reader-display]');
  const label = display.querySelector('[data-reader-tool-label]');
  return {
    modes,
    displayTop: Math.round(box(display).top),
    toolbarHeight: box(document.querySelector('[data-reader-primary-tools]')).height,
    labelWidth: box(label).width,
    displayName: display.textContent,
    passageTop: box(document.querySelector('[data-reading-passage]')).top,
    pageWidth: document.documentElement.scrollWidth,
    scroller: (s => ({ overflowX: getComputedStyle(s).overflowX, scrollWidth: s.scrollWidth, clientWidth: s.clientWidth }))(document.querySelector('[data-reader-mode-buttons]')),
  };
});

describe('reader toolbar on a phone', () => {
  it.each([[320, 720], [844, 390]])('skips to the start of a long passage at %i × %i', async (width, height) => {
    const page = await renderPage(width, height, { teacher: true, lessonPreview: true, missingSource: true });
    try {
      // Replicate a passage taller than the screen and the inset reserved for navigation.
      await page.addStyleTag({ content: 'html{scroll-padding-block-start:48px}[data-reading-passage]{min-block-size:400vh}' });
      const skip = page.locator('[data-reader-skip]');
      await skip.focus();
      await page.keyboard.press('Enter');
      const passage = page.locator('[data-reading-passage]');
      expect(await passage.evaluate(el => document.activeElement === el)).toBe(true);
      const box = await passage.boundingBox();
      expect(box.y).toBeGreaterThanOrEqual(47);
      expect(box.y).toBeLessThan(60);
      expect(await passage.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + 14));
      })).toBe(true);
    } finally { await page.close(); }
  }, 60000);

  it('keeps long translated labels and the section questions inside a 320px reader at twice the text size', async () => {
    const page = await renderPage(320, 800, {
      teacher: true, lessonPreview: true, missingSource: true, focusToggle: true, shell: 'contrast', theme: 'highContrast',
      labels: {
        'simplified.reading_actions': 'Lesewerkzeuge',
        'simplified.word_meaning': 'Wortbedeutung',
        'simplified.prompt_all_sections': 'Alle Abschnittsfragen'
      }
    });
    try {
      await page.evaluate(() => {
        document.documentElement.lang = 'de';
        document.documentElement.style.fontSize = '200%';
      });
      const menu = page.locator('[data-reader-mode-toggle]');
      const questions = page.locator('[data-section-prompts-toggle]');
      expect(await menu.innerText()).toContain('Lesewerkzeuge');
      expect(await questions.innerText()).toContain('Alle Abschnittsfragen');
      const checkWidth = async () => {
        const metrics = await page.evaluate(() => {
          const targets = Array.from(document.querySelectorAll('[data-reader-primary-tools] button,[data-reader-passage-actions] > button,[data-section-prompts-toggle]'));
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            clipped: targets.filter(el => el.getClientRects().length && (
              el.getBoundingClientRect().width < 44 || el.getBoundingClientRect().height < 44 ||
              el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1
            )).map(el => el.innerText)
          };
        });
        expect(metrics.overflow).toBe(0);
        expect(metrics.clipped).toEqual([]);
      };
      await checkWidth();
      const bar = await page.locator('[data-reader-primary-tools]').boundingBox();
      expect((await menu.boundingBox()).width).toBeGreaterThan(bar.width * .8);
      await menu.click();
      await page.locator('[data-reader-mode-buttons]').waitFor();
      await checkWidth();
      await questions.click();
      await page.locator('[data-section-prompts]').waitFor();
      await checkWidth();
    } finally { await page.close(); }
  }, 60000);

  it('keeps an enlarged sentence choice readable through keyboard selection and cancellation', async () => {
    const page = await renderPage(320, 900, {
      teacher: true, lessonPreview: true, missingSource: true, focusToggle: true, shell: 'contrast', theme: 'highContrast',
      labels: {
        'simplified.prompt_support': '¿Qué oración la respalda?',
        'simplified.prompt_choose_sentence': 'Elige una oración'
      }
    });
    try {
      await page.evaluate(() => {
        document.documentElement.lang = 'es';
        document.documentElement.style.fontSize = '200%';
      });
      await page.locator('[data-section-prompts-toggle]').click();
      const section = page.locator('[data-section-prompts-section]');
      const roots = await section.locator('option').filter({ hasText: 'Roots' }).first().getAttribute('value');
      await section.selectOption(roots);
      const picker = page.getByRole('combobox', { name: '¿Qué oración la respalda?', exact: true });
      await picker.evaluate(el => el.scrollIntoView({ block: 'center' }));
      const fits = () => picker.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1);
      expect(await picker.locator('option:checked').textContent()).toBe('Elige una oración');
      expect(await fits()).toBe(true);
      if (await page.evaluate(() => CSS.supports('(appearance: base-select) and selector(select::picker(select))'))) {
        await picker.press('Space');
        expect(await picker.evaluate(el => el.matches(':open') && [...el.options].every(opt => {
          const box = opt.getBoundingClientRect();
          return box.left >= -1 && box.right <= innerWidth + 1 && box.height >= 44 && opt.scrollWidth <= opt.clientWidth + 1;
        }))).toBe(true);
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Escape');
        expect(await picker.inputValue()).toBe('');
        expect(await picker.evaluate(el => el === document.activeElement)).toBe(true);
        await picker.press('Space');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
      } else {
        await picker.selectOption({ index: 1 });
      }
      expect(await picker.inputValue()).toBe('Roots take up water.');
      expect(await fits()).toBe(true);
    } finally { await page.close(); }
  }, 60000);

  it('keeps English sentence punctuation and Arabic prompt labels in their own directions', async () => {
    const page = await renderPage(320, 800, {
      teacher: true, lessonPreview: true, missingSource: true,
      labels: {
        'simplified.prompt_support': 'أي جملة تدعمها؟',
        'simplified.prompt_choose_sentence': 'اختر جملة'
      }
    });
    try {
      await page.evaluate(() => {
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';
      });
      await page.locator('[data-section-prompts-toggle]').click();
      const picker = page.getByRole('combobox', { name: 'أي جملة تدعمها؟', exact: true });
      const direction = locator => locator.evaluate(el => getComputedStyle(el).direction);
      expect(await direction(picker)).toBe('rtl');
      expect(await direction(picker.locator('option:checked'))).toBe('rtl');
      await picker.selectOption({ index: 1 });
      expect(await direction(picker)).toBe('ltr');
      expect(await picker.locator('option:checked').getAttribute('lang')).toBe('en');
      expect(await direction(picker.locator('option:checked'))).toBe('ltr');
      await picker.selectOption({ index: 0 });
      expect(await direction(picker)).toBe('rtl');
      const response = page.locator('[data-section-prompt="mainIdea"]');
      await response.fill('Plants use water.');
      expect(await direction(response)).toBe('ltr');
      await response.fill('تحتاج النباتات إلى الماء.');
      expect(await direction(response)).toBe('rtl');
    } finally { await page.close(); }
  }, 60000);

  it.each([320, 390])('offers reading modes in the teacher preview at %ipx without hiding the warning or audio', async width => {
    const page = await renderPage(width, 640, { teacher: true, lessonPreview: true, missingSource: true, focusToggle: true });
    try {
      const toggle = page.locator('[data-reader-mode-toggle]');
      const modes = page.locator('[data-reader-mode-buttons]');
      expect(await toggle.getAttribute('aria-expanded')).toBe('false');
      expect(await toggle.getAttribute('aria-controls')).toBe(await modes.getAttribute('id'));
      expect(await modes.isVisible()).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      expect(await page.locator('[data-teacher-setup-attention]').innerText()).toContain('Original not captured');
      for (const sel of ['[data-reader-mode-toggle]', '[data-reader-focus-view]', '[data-reader-display]', '[data-teacher-setup-toggle]', '[data-reader-listen]', '[data-reader-listen-along]']) {
        const button = page.locator(sel);
        const rect = await button.boundingBox();
        expect(rect.height, sel).toBeGreaterThanOrEqual(44);
        expect(rect.width, sel).toBeGreaterThanOrEqual(44);
        expect(await button.evaluate(el => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }), sel).toBe(true);
      }
      const passage = page.locator('[data-reading-passage]');
      const top = (await passage.boundingBox()).y;
      expect(top).toBeLessThan(540);
      await toggle.focus();
      await page.keyboard.press('Enter');
      expect(await modes.isVisible()).toBe(true);
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement.getAttribute('data-reading-mode'))).toBe('read');
      expect(await page.locator('[data-reading-mode="phonics"]').isVisible()).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.keyboard.press('Escape');
      expect(await modes.isVisible()).toBe(false);
      expect(await toggle.evaluate(el => el === document.activeElement)).toBe(true);
      expect((await passage.boundingBox()).y).toBeCloseTo(top, 0);
      await page.setViewportSize({ width: 1220, height: 800 });
      expect(await modes.isVisible()).toBe(true);
      expect(await toggle.isVisible()).toBe(false);
    } finally { await page.close(); }
  }, 60000);

  it.each([320, 390])('keeps audio and reflection together on an unpaired student reading at %ipx', async width => {
    const page = await renderPage(width, 720, { hasTouch: true, fullPage: false, missingSource: true, lessonPreview: true });
    try {
      const row = page.locator('[data-reader-passage-actions]');
      await row.waitFor();
      expect(await row.locator('[data-reading-versions]').count()).toBe(0);
      expect(await page.locator('[data-student-role-note]').isVisible()).toBe(true);
      const actions = await row.locator(':scope > button').evaluateAll(buttons => buttons.map(el => {
        const r = el.getBoundingClientRect();
        return { outline: el.hasAttribute('data-reading-outline-toggle'),
          top: r.top, width: r.width, height: r.height, overflow: el.scrollWidth - el.clientWidth,
          visible: el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) };
      }));
      // This fixture has three headings, so its separate outline button may wrap.
      expect(actions.filter(a => a.outline)).toHaveLength(1);
      const primary = actions.filter(a => !a.outline);
      expect(primary).toHaveLength(3);
      expect(actions.filter(a => !a.visible || a.width < 44 || a.height < 44 || a.overflow > 1)).toEqual([]);
      expect(new Set(primary.map(a => a.top)).size).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const passage = page.locator('[data-reading-passage]');
      const top = (await passage.boundingBox()).y;
      await page.locator('[data-reading-mode="phonics"]').click();
      expect(await page.locator('[data-reading-mode-status]').getAttribute('data-reading-mode-status')).toBe('phonics');
      expect((await passage.boundingBox()).y).toBeCloseTo(top, 0);
    } finally { await page.close(); }
  }, 60000);

  it.each([320, 390])('keeps word help, the exit and the reading within reach in Focus at %ipx', async width => {
    const page = await renderPage(width, 640, { fullPage: true, focusToggle: true, original: true });
    try {
      const controls = page.locator('[data-reader-primary-tools] button');
      expect(await controls.count()).toBeGreaterThan(5);
      for (const control of await controls.all()) {
        const rect = await control.boundingBox();
        expect(rect.x).toBeGreaterThanOrEqual(0);
        expect(rect.x + rect.width).toBeLessThanOrEqual(width);
        expect(rect.height).toBeGreaterThanOrEqual(44);
        expect(await control.evaluate(el => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        })).toBe(true);
      }
      const exit = page.locator('[data-reader-focus-view]');
      expect((await exit.locator('[data-reader-tool-label]').boundingBox()).width).toBeGreaterThan(20);
      expect((await page.locator('[data-reader-listen]').boundingBox()).y).toBeLessThan(530);
      expect((await page.locator('[data-reading-passage]').first().boundingBox()).y).toBeLessThan(600);
      await exit.click();
      await page.waitForSelector('[data-reader-focus-view][aria-pressed="false"]');
      expect(await page.locator('[data-reader-student-focus]').count()).toBe(0);
    } finally { await page.close(); }
  }, 60000);

  it.each([320, 390])('shows every action at %ipx without horizontal scrolling, with the passage on the first screen', async width => {
    const page = await renderPage(width);
    try {
      const bar = await toolbar(page);
      expect(bar.modes.length).toBeGreaterThan(3);
      expect(bar.toolbarHeight).toBeLessThan(205);
      const actions = await page.locator('[data-reader-primary-tools] button').evaluateAll(buttons => buttons.map(button => {
        const r = button.getBoundingClientRect();
        return {
          name: button.textContent, height: r.height, left: r.left, right: r.right,
          hit: button.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)),
          fits: button.scrollWidth <= button.clientWidth + 1
        };
      }));
      for (const action of actions) {
        expect(action.height, action.name).toBeGreaterThanOrEqual(44);
        expect(action.left, action.name).toBeGreaterThanOrEqual(0);
        expect(action.right, action.name).toBeLessThanOrEqual(width);
        expect(action.hit && action.fits, action.name).toBe(true);
      }
      expect(bar.pageWidth).toBeLessThanOrEqual(width);
      expect(bar.labelWidth).toBeLessThanOrEqual(1);
      expect(bar.displayName).toContain('Display');
      expect(bar.passageTop).toBeLessThan(640);
      // Keyboard focus should reach the last mode without moving the pane.
      await page.locator('[data-reader-practice]').focus();
      const practice = await page.locator('[data-reader-practice]').boundingBox();
      expect(practice.x + practice.width).toBeLessThanOrEqual(width);
    } finally { await page.close(); }
  }, 60000);

  it('leaves a wide pane as it was: labelled Display, no sideways scroll', async () => {
    const page = await renderPage(1100);
    try {
      const bar = await toolbar(page);
      expect(new Set(bar.modes.map(mode => mode.top)).size).toBe(1);
      expect(bar.labelWidth).toBeGreaterThan(20);
      expect(bar.scroller.scrollWidth).toBeLessThanOrEqual(bar.scroller.clientWidth);
    } finally { await page.close(); }
  }, 60000);
});
