// Both (Original | Adapted) with a bilingual adaptation: the "Adapted version" choice can show the adapted
// language and its translation together. The translation gets a third pane that scrolls with the other two and
// has its own audio controls. Before, the adapted pane showed one language at a time.
// Same real-browser setup as reader_comparison_flow_browser.test.js; the bilingual splitter is the host's own.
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
const sections = "Array.from({length:18},(_,i)=>'## '+HEAD+' '+(i+1)+'\\n\\n'+BODY).join('\\n\\n')";
const passage = (head, body) => sections.replace('HEAD', JSON.stringify(head)).replace('BODY', JSON.stringify(body));
const routeFixture = readFileSync('dev-tools/reader_route_browser.cjs', 'utf8').match(/const fixture = String.raw`([\s\S]*?)`;/)[1];
// An English original and an adaptation in another language that carries an English translation. The Original
// header gets its third button ("Open original reader"), as in the app, so header heights differ between panes.
const bilingualFixture = (language, head, body) => routeFixture
  .replace(/const text=.*?;\r?\n/, splitter
    + 'const text=' + passage('Section', 'Plants use sunlight to grow. Roots take up water from the soil. Leaves turn light into food. Bees carry pollen between flowers so that new seeds can form.') + ';'
    + 'const adaptedText=' + passage(head, body) + ';'
    + 'const english=' + passage('Part', 'Plants use sunlight to grow. Roots take water from the soil. Leaves change light into food. Bees carry pollen from flower to flower so new seeds can form.') + ';\n')
  .replace("data:text,config:{language:'English',grade:'5'}", "data:adaptedText+'\\n\\n--- ENGLISH TRANSLATION ---\\n\\n'+english,config:{language:" + JSON.stringify(language) + ",grade:'5'}")
  .replace('getSideBySideContent:()=>null', 'getSideBySideContent')
  .replace("getContentDirection:()=> 'ltr'", "getContentDirection:language=>/arabic|hebrew|urdu|persian/i.test(String(language))?'rtl':'ltr'")
  .replace('const props={t,', 'const props={onReadOriginal:noop,t,');
const fixture = bilingualFixture('Spanish', 'Sección', 'Las plantas usan la luz del sol para crecer. Las raíces toman agua del suelo. Las hojas convierten la luz en alimento. Las abejas llevan polen de flor en flor para que se formen semillas nuevas.');
const arabicFixture = bilingualFixture('Arabic', 'القسم', 'تستخدم النباتات ضوء الشمس لتنمو. تأخذ الجذور الماء من التربة. تحول الأوراق الضوء إلى غذاء. يحمل النحل حبوب اللقاح من زهرة إلى زهرة لتتكون بذور جديدة.');
let browser, runtime, css, reader, appStyles, axeSource;

beforeAll(async () => {
  expect(splitter.length, 'host bilingual splitter not found').toBeGreaterThan(0);
  for (const made of [fixture, arabicFixture]) {
    expect(made).toContain('--- ENGLISH TRANSLATION ---');
    expect(made).not.toContain('getSideBySideContent:()=>null');
    expect(made).toContain('onReadOriginal:noop');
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
  await page.route('**/*', route => route.request().url() === 'https://comparison-both.test/'
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="mount"></main></body></html>' })
    : route.abort());
  await page.goto('https://comparison-both.test/');
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: runtime });
  await page.addScriptTag({ content: 'window.t=key=>({"simplified.diff_original":"Original","simplified.diff_adapted":"Adapted"}[key]||key);window.AlloLanguageContext=React.createContext({t});window.AlloModules={};' });
  await page.addScriptTag({ content: appStyles });
  for (const file of ['instructional_context_module.js', 'pure_helpers_module.js', 'phase_n_misc_helpers_module.js', 'text_pipeline_helpers_module.js', 'immersive_reader_module.js']) {
    await page.addScriptTag({ content: readFileSync(file, 'utf8') });
  }
  await page.addScriptTag({ content: reader });
  await page.addScriptTag({ content: options.fixture || fixture });
  if (options.scroll) await page.evaluate(scroll => localStorage.setItem('alloflow_compare_scroll_together', scroll), options.scroll);
  await page.evaluate(shell => renderFixture({ compare: true, teacher: false, shell }), options.shell || 'light');
  await page.locator('[data-compare-version="source"]').waitFor();
  return page;
}

const languageChoice = page => page.locator('select', { has: page.locator('option[value="both"]') });
const showBoth = async page => { await languageChoice(page).selectOption('both'); await page.locator('[data-compare-version="translation"]').waitFor(); };
const panes = page => page.locator('[data-compare-version]').evaluateAll(nodes => nodes.map(node => {
  const rect = node.getBoundingClientRect();
  return { name: node.getAttribute('data-compare-version'), lang: node.getAttribute('lang'), dir: node.getAttribute('dir'), top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width, height: rect.height,
    scrollTop: node.scrollTop, canScroll: node.scrollHeight > node.clientHeight + 1, start: node.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) };
}));

describe('comparison with a bilingual adaptation', () => {
  it('offers both languages, named from the adapted language and the translation label', async () => {
    const page = await renderPage(1400);
    try {
      expect(await languageChoice(page).locator('option').evaluateAll(options => options.map(option => [option.value, option.textContent]))).toEqual([
        ['auto', 'Match source language when known'], ['adapted', 'Spanish'], ['english', 'English Translation'], ['both', 'Spanish + English Translation'],
      ]);
    } finally { await page.close(); }
  });

  it('shows one language at a time for the existing choices, with no third pane', async () => {
    const page = await renderPage(1400);
    try {
      await languageChoice(page).selectOption('adapted');
      let shown = await panes(page);
      expect(shown.map(pane => pane.name)).toEqual(['source', 'adapted']);
      expect(shown[1].lang).toBe('es');
      expect(shown[1].start).toContain('Sección 1');
      await languageChoice(page).selectOption('english');
      await page.waitForFunction(() => document.querySelector('[data-compare-version="adapted"]').getAttribute('lang') === 'en');
      shown = await panes(page);
      expect(shown.map(pane => pane.name)).toEqual(['source', 'adapted']);
      expect(shown[1].start).toContain('Part 1');
      expect(await page.locator('[data-compare-translation]').count()).toBe(0);
    } finally { await page.close(); }
  });

  it('shows the adapted language and its translation in two panes next to the original', async () => {
    const page = await renderPage(1400);
    try {
      await showBoth(page);
      const shown = await panes(page);
      expect(shown.map(pane => [pane.name, pane.lang])).toEqual([['source', 'en'], ['adapted', 'es'], ['translation', 'en']]);
      expect(shown[0].start).toContain('Section 1');
      expect(shown[1].start).toContain('Sección 1');
      expect(shown[2].start).toContain('Part 1');
      // The translation is its own pane, not text inside the adapted passage (word help and listening read that).
      expect(await page.locator('[data-compare-version="adapted"]').evaluate(node => node.textContent.includes('Part 1'))).toBe(false);
      expect(await page.locator('[data-compare-translation="adapted"] h3').textContent()).toBe('English Translation');
      expect(await page.locator('[data-compare-version="translation"]').getAttribute('aria-label')).toBe('English Translation');
      expect(await page.locator('[data-compare-version="translation"]').evaluate(node => node.tabIndex)).toBe(0);
      // Its own audio controls, named from the pane title.
      expect(await page.locator('[data-compare-translation="adapted"] button').evaluateAll(buttons => buttons.map(button => [button.textContent, button.getAttribute('aria-label')]))).toEqual([
        ['Listen', 'Listen: English Translation'], ['Audio Read-Along', 'Audio Read-Along: English Translation'],
      ]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1400);
      // Going back to one language removes the pane.
      await languageChoice(page).selectOption('adapted');
      await page.waitForFunction(() => !document.querySelector('[data-compare-version="translation"]'));
      expect((await panes(page)).map(pane => pane.name)).toEqual(['source', 'adapted']);
    } finally { await page.close(); }
  });

  it('sets each pane to its own language and direction for a right-to-left adaptation', async () => {
    const page = await renderPage(1400, { fixture: arabicFixture });
    try {
      expect(await languageChoice(page).locator('option[value="both"]').textContent()).toBe('Arabic + English Translation');
      await showBoth(page);
      expect((await panes(page)).map(pane => [pane.name, pane.lang, pane.dir])).toEqual([['source', 'en', 'ltr'], ['adapted', 'ar', 'rtl'], ['translation', 'en', 'ltr']]);
    } finally { await page.close(); }
  });

  it('gives three columns only when the comparison itself has room, whatever the window width', async () => {
    const page = await renderPage(1440);
    try {
      await showBoth(page);
      // Room for three: one row, level tops even though the Original header is taller (three buttons).
      let [source, adapted, translation] = await panes(page);
      expect(await page.locator('[data-comparison-listen="source"]').locator('xpath=..').locator('button').count()).toBe(3);
      expect(Math.abs(source.top - adapted.top)).toBeLessThan(2);
      expect(Math.abs(adapted.top - translation.top)).toBeLessThan(2);
      expect(adapted.left).toBeGreaterThan(source.left);
      expect(translation.left).toBeGreaterThan(adapted.left);
      for (const pane of [source, adapted, translation]) expect(pane.width).toBeGreaterThanOrEqual(288 - 48);
      expect(await page.locator('[data-compare-arrangement]').count()).toBe(0);
      const wideHeight = adapted.height;
      // The same wide window with the workspace sidebar taking its share: the reader has about 820px. The
      // translation goes under the adapted pane, and the pair share the original's height so all three show.
      await page.evaluate(() => { document.querySelector('#mount').style.width = '820px'; });
      await page.locator('[data-compare-arrangement="beside"]').waitFor();
      [source, adapted, translation] = await panes(page);
      expect(Math.abs(source.top - adapted.top)).toBeLessThan(2);
      expect(Math.abs(translation.left - adapted.left)).toBeLessThan(2);
      expect(translation.top).toBeGreaterThan(adapted.bottom);
      expect(adapted.height).toBeLessThan(source.height / 2);
      expect(Math.abs(adapted.height - translation.height)).toBeLessThan(2);
      expect(Math.abs(translation.bottom - source.bottom)).toBeLessThan(24);
      const sectionTop = await page.locator('[data-compare-panes="3"]').evaluate(node => node.getBoundingClientRect().top);
      expect(translation.bottom - sectionTop).toBeLessThanOrEqual(760);
      for (const pane of [source, adapted, translation]) expect(pane.canScroll).toBe(true);
      expect(await page.evaluate(() => document.querySelector('#mount').scrollWidth)).toBeLessThanOrEqual(820);
      // There the translation still follows the others, and they follow it, though it is not level with them.
      await page.locator('[data-compare-version="source"]').evaluate(node => { node.scrollTop = 400; });
      await page.waitForFunction(() => ['adapted', 'translation'].every(name => document.querySelector('[data-compare-version="' + name + '"]').scrollTop > 250));
      await page.locator('[data-compare-version="translation"]').evaluate(node => { node.scrollTop = 0; });
      await page.waitForFunction(() => ['source', 'adapted'].every(name => document.querySelector('[data-compare-version="' + name + '"]').scrollTop < 20));
      // Room again: back to three in a row at full height.
      await page.evaluate(() => { document.querySelector('#mount').style.width = ''; });
      await page.waitForFunction(() => !document.querySelector('[data-compare-arrangement]'));
      [source, adapted, translation] = await panes(page);
      expect(Math.abs(adapted.top - translation.top)).toBeLessThan(2);
      expect(Math.abs(adapted.height - wideHeight)).toBeLessThan(2);
      await page.evaluate(() => { document.querySelector('#mount').style.width = '820px'; });
      await page.locator('[data-compare-arrangement="beside"]').waitFor();
      // Two panes are untouched by any of this: the md breakpoint still gives two columns at this width.
      await languageChoice(page).selectOption('adapted');
      await page.waitForFunction(() => !document.querySelector('[data-compare-version="translation"]'));
      [source, adapted] = await panes(page);
      expect(Math.abs(source.top - adapted.top)).toBeLessThan(2);
      expect(adapted.left).toBeGreaterThan(source.left);
      // A phone: stacked on the page's own scroll, no sideways scroll, no shared-height arrangement.
      await page.evaluate(() => { document.querySelector('#mount').style.width = ''; });
      await page.setViewportSize({ width: 375, height: 760 });
      await showBoth(page);
      await page.waitForFunction(() => !document.querySelector('[data-compare-arrangement]'));
      [source, adapted, translation] = await panes(page);
      expect(adapted.top).toBeGreaterThan(source.top);
      expect(translation.top).toBeGreaterThan(adapted.top);
      for (const pane of [source, adapted, translation]) expect(pane.canScroll).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    } finally { await page.close(); }
  });

  it('scrolls all three panes together, whichever one the reader scrolls', async () => {
    const page = await renderPage(1440, { scroll: 'on' });
    try {
      await page.locator('[data-compare-options-toggle]').click();
      await showBoth(page);
      for (const pane of await panes(page)) { expect(pane.canScroll).toBe(true); expect(pane.scrollTop).toBe(0); }
      const top = name => page.locator('[data-compare-version="' + name + '"]').evaluate(node => node.scrollTop);
      await page.locator('[data-compare-version="source"]').evaluate(node => { node.scrollTop = 300; });
      await page.waitForFunction(() => ['adapted', 'translation'].every(name => document.querySelector('[data-compare-version="' + name + '"]').scrollTop > 200));
      await page.locator('[data-compare-version="translation"]').evaluate(node => { node.scrollTop = 900; });
      await page.waitForFunction(() => ['source', 'adapted'].every(name => document.querySelector('[data-compare-version="' + name + '"]').scrollTop > 700));
      // Settles: no pane keeps pushing the others once the reader stops.
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const settled = [await top('source'), await top('adapted'), await top('translation')];
      await page.evaluate(() => new Promise(done => setTimeout(done, 250)));
      expect([await top('source'), await top('adapted'), await top('translation')]).toEqual(settled);
      // Turning the setting off stops the following.
      await page.locator('[data-compare-scroll-together]').uncheck();
      const before = [await top('adapted'), await top('translation')];
      await page.locator('[data-compare-version="source"]').evaluate(node => { node.scrollTop = 100; });
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      expect([await top('adapted'), await top('translation')]).toEqual(before);
    } finally { await page.close(); }
  });

  it.each(['light', 'dark', 'contrast'])('adds no accessibility violation in the %s theme, contrast included', async shell => {
    const page = await renderPage(1440, { shell });
    try {
      await page.addScriptTag({ content: axeSource });
      const run = selector => page.evaluate(async selector => (await axe.run(document.querySelector(selector), { resultTypes: ['violations'] })).violations
        .map(violation => violation.id + ' ×' + violation.nodes.length).sort(), selector);
      await languageChoice(page).selectOption('adapted');
      const twoPanes = await run('[data-reading-comparison]');
      await showBoth(page);
      // Nothing in the new pane itself, and nothing new in the comparison as a whole, in either arrangement.
      expect(await run('[data-compare-translation]')).toEqual([]);
      expect(await run('[data-reading-comparison]')).toEqual(twoPanes);
      await page.evaluate(() => { document.querySelector('#mount').style.width = '820px'; });
      await page.locator('[data-compare-arrangement="beside"]').waitFor();
      expect(await run('[data-compare-translation]')).toEqual([]);
      expect(await run('[data-reading-comparison]')).toEqual(twoPanes);
    } finally { await page.close(); }
  });
});
