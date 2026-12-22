// Side-by-Side layout of a bilingual reading: one box per paragraph and its translation, with the two language
// names once above the columns. Before, every paragraph of each language was its own box with the language name
// repeated on it (24 boxes and 24 labels for six short sections).
// Same real-browser setup as reader_translation_columns_browser.test.js; the bilingual splitter is the host's own.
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
const sections = (count) => "Array.from({length:" + count + "},(_,i)=>'## '+HEAD+' '+(i+1)+'\\n\\n'+BODY).join('\\n\\n')";
const passage = (count, head, body) => sections(count).replace('HEAD', JSON.stringify(head)).replace('BODY', JSON.stringify(body));
const routeFixture = readFileSync('dev-tools/reader_route_browser.cjs', 'utf8').match(/const fixture = String.raw`([\s\S]*?)`;/)[1];
// An adaptation in another language with an English translation; `translated` sections may be fewer than `adapted`.
const bilingualFixture = (language, head, body, adapted = 6, translated = 6) => routeFixture
  .replace(/const text=.*?;\r?\n/, splitter
    + 'const text=' + passage(adapted, 'Section', 'Plants use sunlight to grow. Roots take up water from the soil.') + ';'
    + 'const adaptedText=' + passage(adapted, head, body) + ';'
    + 'const english=' + passage(translated, 'Part', 'Plants use sunlight to grow. Roots take water from the soil.') + ';\n')
  .replace("data:text,config:{language:'English',grade:'5'}", "data:adaptedText+'\\n\\n--- ENGLISH TRANSLATION ---\\n\\n'+english,config:{language:" + JSON.stringify(language) + ",grade:'5'}")
  .replace('getSideBySideContent:()=>null', 'getSideBySideContent')
  .replace("getContentDirection:()=> 'ltr'", "getContentDirection:language=>/arabic|hebrew|urdu|persian/i.test(String(language))?'rtl':'ltr'")
  .replace('const props={t,', 'const props={onReadOriginal:noop,t,');
const SPANISH = ['Spanish', 'Sección', 'Las plantas usan la luz del sol para crecer. Las raíces toman agua del suelo.'];
const fixture = bilingualFixture(...SPANISH);
const shortTranslation = bilingualFixture(...SPANISH, 6, 4);
const arabicFixture = bilingualFixture('Arabic', 'القسم', 'تستخدم النباتات ضوء الشمس لتنمو. تأخذ الجذور الماء من التربة.');
let browser, runtime, css, reader, appStyles, axeSource;

beforeAll(async () => {
  expect(splitter.length, 'host bilingual splitter not found').toBeGreaterThan(0);
  for (const made of [fixture, shortTranslation, arabicFixture]) {
    expect(made).toContain('--- ENGLISH TRANSLATION ---');
    expect(made).not.toContain('getSideBySideContent:()=>null');
    expect(made).toContain("?'rtl':'ltr'");
  }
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
  await page.route('**/*', route => route.request().url() === 'https://translation-pairs.test/'
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="mount"></main></body></html>' })
    : route.abort());
  await page.goto('https://translation-pairs.test/');
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: runtime });
  await page.addScriptTag({ content: 'window.t=key=>({"simplified.diff_original":"Original","simplified.diff_adapted":"Adapted"}[key]||key);window.AlloLanguageContext=React.createContext({t});window.AlloModules={};' });
  await page.addScriptTag({ content: appStyles });
  for (const file of ['instructional_context_module.js', 'pure_helpers_module.js', 'phase_n_misc_helpers_module.js', 'text_pipeline_helpers_module.js', 'immersive_reader_module.js']) {
    await page.addScriptTag({ content: readFileSync(file, 'utf8') });
  }
  await page.addScriptTag({ content: reader });
  await page.addScriptTag({ content: options.fixture || fixture });
  await page.evaluate(shell => renderFixture({ compare: false, teacher: false, shell }), options.shell || 'light');
  await page.locator('[data-reading-translation-columns]').click();
  await page.locator('[data-reading-translation-pairs]').waitFor();
  return page;
}
// What a sighted reader gets: the pairs, their boxes, and every language name that is actually displayed.
const picture = page => page.evaluate(() => {
  const shown = node => { const style = getComputedStyle(node), rect = node.getBoundingClientRect(); return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0; };
  const box = node => { const rect = node.getBoundingClientRect(); return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, width: rect.width }; };
  const heads = document.querySelector('[data-reading-column-heads]');
  return {
    heads: { shown: shown(heads), cells: Array.from(heads.children, node => Object.assign({ text: node.textContent }, box(node))) },
    pairs: Array.from(document.querySelectorAll('[data-reading-pair]'), pair => ({
      kind: pair.getAttribute('data-reading-pair'), border: parseFloat(getComputedStyle(pair).borderTopWidth) || 0, ...box(pair),
      cells: Array.from(pair.querySelectorAll(':scope > section[data-reading-language]'), cell => ({
        language: cell.getAttribute('data-reading-language'), lang: cell.getAttribute('lang'), dir: cell.getAttribute('dir'), text: cell.querySelector(':scope > div:not([data-reading-ui])').textContent.replace(/\s+/g, ' ').trim(),
        label: (() => { const label = cell.querySelector(':scope > [data-reading-ui]'); return label && shown(label) ? label.textContent : null; })(), ...box(cell),
      })),
    })),
  };
});

describe('Side-by-Side layout of a bilingual reading', () => {
  it('names each language once above its column and boxes each paragraph with its translation', async () => {
    const page = await renderPage(1100);
    try {
      const { heads, pairs } = await picture(page);
      expect(heads.shown).toBe(true);
      expect(heads.cells.map(cell => cell.text)).toEqual(['Spanish', 'English']);
      // Six sections: a heading pair and a paragraph pair each. Only the paragraph pairs are boxed.
      expect(pairs.map(pair => pair.kind)).toEqual(Array.from({ length: 12 }, (_, i) => i % 2 ? 'text' : 'heading'));
      for (const pair of pairs) {
        expect(pair.border > 0).toBe(pair.kind === 'text');
        expect(pair.cells.map(cell => cell.lang)).toEqual(['es', 'en']);
        const [spanish, english] = pair.cells;
        // No language name inside the cells: the column heads carry it.
        expect([spanish.label, english.label]).toEqual([null, null]);
        expect(Math.abs(spanish.top - english.top)).toBeLessThan(2);
        expect(english.left).toBeGreaterThanOrEqual(spanish.right);
        expect(Math.abs(spanish.width - english.width)).toBeLessThan(2);
        // Each head sits over its own column.
        expect(Math.abs(heads.cells[0].left - spanish.left)).toBeLessThan(2);
        expect(Math.abs(heads.cells[1].left - english.left)).toBeLessThan(2);
      }
      expect(pairs[1].cells[0].text).toContain('Las plantas usan la luz del sol');
      expect(pairs[1].cells[1].text).toContain('Plants use sunlight to grow.');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1100);
    } finally { await page.close(); }
  });

  it('keeps a language name on each boxed part when the columns stack on a phone', async () => {
    const page = await renderPage(1100);
    try {
      await page.setViewportSize({ width: 375, height: 760 });
      const { heads, pairs } = await picture(page);
      expect(heads.shown).toBe(false);
      for (const pair of pairs) {
        const [spanish, english] = pair.cells;
        // A heading in two languages needs no label; a boxed paragraph and its translation each get one.
        expect([spanish.label, english.label]).toEqual(pair.kind === 'heading' ? [null, null] : ['Spanish', 'English']);
        expect(english.top).toBeGreaterThanOrEqual(spanish.bottom - 1);
        expect(Math.abs(english.left - spanish.left)).toBeLessThan(2);
        // The translation stays inside its paragraph's box.
        expect(english.bottom).toBeLessThanOrEqual(pair.bottom + 1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    } finally { await page.close(); }
  });

  it('says so in the empty place when the translation has fewer paragraphs', async () => {
    const page = await renderPage(1100, { fixture: shortTranslation });
    try {
      const { pairs } = await picture(page);
      expect(pairs.length).toBe(12);
      expect(await page.locator('[data-reading-passage] [role="status"]').first().textContent()).toContain('different paragraph counts');
      // Rows nine to twelve have no English.
      for (const pair of pairs.slice(8)) {
        expect(pair.cells.length).toBe(2);
        expect(pair.cells[0].text).not.toBe('');
        expect(pair.cells[1].text).toBe('No corresponding paragraph in this version.');
      }
      expect(pairs[7].cells[1].text).toContain('Plants use sunlight to grow.');
    } finally { await page.close(); }
  });

  it('sets each column to its own language and direction for a right-to-left adaptation', async () => {
    const page = await renderPage(1100, { fixture: arabicFixture });
    try {
      const { heads, pairs } = await picture(page);
      expect(heads.cells.map(cell => cell.text)).toEqual(['Arabic', 'English']);
      for (const pair of pairs) expect(pair.cells.map(cell => [cell.lang, cell.dir])).toEqual([['ar', 'rtl'], ['en', 'ltr']]);
    } finally { await page.close(); }
  });

  it.each(['light', 'dark', 'contrast'])('has no accessibility violation of its own in the %s theme, contrast included', async shell => {
    const page = await renderPage(1100, { shell });
    try {
      await page.addScriptTag({ content: axeSource });
      const run = () => page.evaluate(async () => (await axe.run(document.querySelector('[data-reading-translation-pairs]'), { resultTypes: ['violations'] })).violations
        .map(violation => violation.id + ' ×' + violation.nodes.length).sort());
      expect(await run()).toEqual([]);
      await page.setViewportSize({ width: 375, height: 760 });
      expect(await run()).toEqual([]);
    } finally { await page.close(); }
  });
});
