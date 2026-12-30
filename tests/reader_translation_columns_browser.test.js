// Ordinary reading view of a bilingual adaptation: the on-screen "Side-by-Side" switch puts each paragraph's
// translation beside it, and a default comparison opens in both languages.
// Same real-browser setup as reader_comparison_both_languages_browser.test.js; the bilingual splitter is the host's own.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const web = createRequire(resolve('desktop/web-app/package.json'));
const { buildAppStylesModule } = require('../_build_app_styles_module.js');
const { INPUTS, renderReaderModule } = require('../dev-tools/lib/reader_compiler.cjs');
const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const splitter = sliceBetween(host, 'const getSideBySideContent = (text) => {', 'const pcmToWav = ', { file: 'AlloFlowANTI.txt' });
const sections = "Array.from({length:6},(_,i)=>'## '+HEAD+' '+(i+1)+'\\n\\n'+BODY).join('\\n\\n')";
const passage = (head, body) => sections.replace('HEAD', JSON.stringify(head)).replace('BODY', JSON.stringify(body));
const routeFixture = readFileSync('dev-tools/reader_route_browser.cjs', 'utf8').match(/const fixture = String.raw`([\s\S]*?)`;/)[1];
const fixture = routeFixture
  .replace(/const text=.*?;\r?\n/, splitter
    + 'const text=' + passage('Section', 'Plants use sunlight to grow. Roots take up water from the soil.') + ';'
    + 'const adaptedText=' + passage('Sección', 'Las plantas usan la luz del sol para crecer. Las raíces toman agua del suelo.') + ';'
    + 'const english=' + passage('Part', 'Plants use sunlight to grow. Roots take water from the soil.') + ';\n')
  .replace("data:text,config:{language:'English',grade:'5'}", "data:adaptedText+'\\n\\n--- ENGLISH TRANSLATION ---\\n\\n'+english,config:{language:'Spanish',grade:'5'}")
  .replace('getSideBySideContent:()=>null', 'getSideBySideContent')
  .replace('const props={t,', 'const props={onReadOriginal:noop,t,');
let browser, runtime, css, reader, appStyles, axeSource;

beforeAll(async () => {
  expect(splitter.length, 'host bilingual splitter not found').toBeGreaterThan(0);
  expect(fixture).toContain('--- ENGLISH TRANSLATION ---');
  expect(fixture).not.toContain('getSideBySideContent:()=>null');
  const bundleOptions = { stdin: {
    contents: "import React from 'react';import {createRoot} from 'react-dom/client';import * as icons from 'lucide-react';window.React=React;window.createRoot=createRoot;window.AlloIcons=icons;",
    resolveDir: resolve('desktop/web-app'),
  }, bundle: true, write: false, format: 'iife', define: { 'process.env.NODE_ENV': '"production"' } };
  // esbuild needs Node's native typed arrays rather than jsdom's separate realm.
  runtime = execFileSync(process.execPath, ['-e', 'process.stdout.write(require("esbuild").buildSync(' + JSON.stringify(bundleOptions) + ').outputFiles[0].text)'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, windowsHide: true });
  const config = { ...web('./tailwind.config.js'), content: [resolve('view_simplified_source.jsx')] };
  css = (await web('postcss')([web('tailwindcss')(config)]).process('@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined })).css;
  reader = renderReaderModule(INPUTS.map(file => readFileSync(file, 'utf8')));
  appStyles = buildAppStylesModule(readFileSync('app_styles_source.jsx', 'utf8'));
  axeSource = readFileSync(web.resolve('axe-core/axe.min.js'), 'utf8');
  browser = await chromium.launch({ headless: true });
}, 60000);
afterAll(async () => { await browser?.close(); }, 60000);

async function renderPage(width, options = {}) {
  const page = await browser.newPage({ viewport: { width, height: 760 }, reducedMotion: 'reduce' });
  await page.route('**/*', route => route.request().url() === 'https://translation-columns.test/'
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="mount"></main></body></html>' })
    : route.abort());
  await page.goto('https://translation-columns.test/');
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: runtime });
  await page.addScriptTag({ content: 'window.t=key=>({"simplified.diff_original":"Original","simplified.diff_adapted":"Adapted"}[key]||key);window.AlloLanguageContext=React.createContext({t});window.AlloModules={};' });
  await page.addScriptTag({ content: appStyles });
  for (const file of ['instructional_context_module.js', 'pure_helpers_module.js', 'phase_n_misc_helpers_module.js', 'text_pipeline_helpers_module.js', 'immersive_reader_module.js']) {
    await page.addScriptTag({ content: readFileSync(file, 'utf8') });
  }
  await page.addScriptTag({ content: reader });
  await page.addScriptTag({ content: fixture });
  await page.evaluate(([compare, shell]) => renderFixture({ compare, teacher: false, shell }), [!!options.compare, options.shell || 'light']);
  return page;
}
const columnsSwitch = page => page.locator('[data-reading-translation-columns]');
const cards = page => page.locator('[data-reading-passage] .grid > section[data-reading-language]').evaluateAll(nodes => nodes.map(node => {
  const rect = node.getBoundingClientRect();
  return { language: node.getAttribute('data-reading-language'), lang: node.getAttribute('lang'), top: rect.top, left: rect.left, right: rect.right, width: rect.width };
}));

describe('bilingual reading in a real browser', () => {
  it('puts each paragraph\'s translation beside it when the switch is on, and stacks them on a phone', async () => {
    const page = await renderPage(1100);
    try {
      await columnsSwitch(page).waitFor();
      expect(await columnsSwitch(page).getAttribute('aria-pressed')).toBe('false');
      expect(await cards(page)).toEqual([]);
      // Off: the translation follows the whole text under its own heading.
      const below = await page.evaluate(() => {
        const passage = document.querySelector('[data-reading-passage]');
        const heading = Array.from(passage.querySelectorAll('h2')).find(node => node.textContent === 'English Translation');
        const firstSpanish = passage.querySelector('[data-reading-language="Spanish"]');
        return heading && firstSpanish ? heading.getBoundingClientRect().top > firstSpanish.getBoundingClientRect().bottom - 1 : null;
      });
      expect(below).toBe(true);
      await columnsSwitch(page).click();
      await page.waitForFunction(() => document.querySelectorAll('[data-reading-passage] .grid > section[data-reading-language]').length > 0);
      expect(await columnsSwitch(page).getAttribute('aria-pressed')).toBe('true');
      let shown = await cards(page);
      // Six sections of heading + paragraph, in two languages.
      expect(shown.length).toBe(24);
      for (let row = 0; row < shown.length; row += 2) {
        const [spanish, english] = [shown[row], shown[row + 1]];
        expect([spanish.lang, english.lang]).toEqual(['es', 'en']);
        expect(Math.abs(spanish.top - english.top)).toBeLessThan(2);
        expect(english.left).toBeGreaterThanOrEqual(spanish.right);
        expect(Math.abs(spanish.width - english.width)).toBeLessThan(2);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1100);
      // A phone: one column, each translation directly under its paragraph, no sideways scroll.
      await page.setViewportSize({ width: 375, height: 760 });
      shown = await cards(page);
      for (let row = 0; row < shown.length; row += 2) {
        expect(shown[row + 1].top).toBeGreaterThan(shown[row].top);
        expect(Math.abs(shown[row + 1].left - shown[row].left)).toBeLessThan(2);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      // Off again.
      await columnsSwitch(page).click();
      await page.waitForFunction(() => document.querySelectorAll('[data-reading-passage] .grid > section[data-reading-language]').length === 0);
      expect(await columnsSwitch(page).getAttribute('aria-pressed')).toBe('false');
    } finally { await page.close(); }
  });

  it('can be worked from the keyboard', async () => {
    const page = await renderPage(1100);
    try {
      await columnsSwitch(page).focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('[data-reading-translation-columns]').getAttribute('aria-pressed') === 'true');
      expect(await page.evaluate(() => document.activeElement?.hasAttribute('data-reading-translation-columns'))).toBe(true);
      await page.keyboard.press('Space');
      await page.waitForFunction(() => document.querySelector('[data-reading-translation-columns]').getAttribute('aria-pressed') === 'false');
      const box = await columnsSwitch(page).boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
    } finally { await page.close(); }
  });

  it('opens a comparison in both languages when no choice has been made', async () => {
    const page = await renderPage(1440, { compare: true });
    try {
      await page.locator('[data-compare-version="translation"]').waitFor();
      expect(await page.locator('select', { has: page.locator('option[value="both"]') }).inputValue()).toBe('both');
      expect(await page.locator('[data-compare-version]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-compare-version') + ':' + node.getAttribute('lang')))).toEqual(['source:en', 'adapted:es', 'translation:en']);
    } finally { await page.close(); }
  });

  it.each(['light', 'dark', 'contrast'])('adds no accessibility violation in the %s theme, contrast included', async shell => {
    const page = await renderPage(1100, { shell });
    try {
      await page.addScriptTag({ content: axeSource });
      const run = selector => page.evaluate(async selector => (await axe.run(document.querySelector(selector), { resultTypes: ['violations'] })).violations
        .map(violation => violation.id + ' ×' + violation.nodes.length).sort(), selector);
      await columnsSwitch(page).waitFor();
      // The switch itself, off and on.
      expect(await run('[data-reading-translation-columns]')).toEqual([]);
      const off = (await run('[data-simplified-reading-body]')).map(entry => entry.replace(/ ×\d+$/, ''));
      await columnsSwitch(page).click();
      await page.waitForFunction(() => document.querySelectorAll('[data-reading-passage] .grid > section[data-reading-language]').length > 0);
      expect(await run('[data-reading-translation-columns]')).toEqual([]);
      // Nothing of a new kind in the reading as a whole once the columns are showing.
      const on = (await run('[data-simplified-reading-body]')).map(entry => entry.replace(/ ×\d+$/, ''));
      expect(on.filter(rule => !off.includes(rule))).toEqual([]);
    } finally { await page.close(); }
  });
});
