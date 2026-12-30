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
const { buildFirstWaveModule } = require('../_build_first_wave_view_modules.js');
const { INPUTS, renderReaderModule } = require('../dev-tools/lib/reader_compiler.cjs');
const fixture = readFileSync('dev-tools/reader_route_browser.cjs', 'utf8').match(/const fixture = String.raw`([\s\S]*?)`;/)[1];
let browser, runtime, css, reader, appStyles;

beforeAll(async () => {
  const bundleOptions = { stdin: {
    contents: "import React from 'react';import {createRoot} from 'react-dom/client';import {createPortal} from 'react-dom';window.createPortal=createPortal;import * as icons from 'lucide-react';window.React=React;window.createRoot=createRoot;window.AlloIcons=icons;",
    resolveDir: resolve('desktop/web-app'),
  }, bundle: true, write: false, format: 'iife', define: { 'process.env.NODE_ENV': '"production"' } };
  // esbuild needs Node's native typed arrays rather than jsdom's separate realm.
  runtime = execFileSync(process.execPath, ['-e', 'process.stdout.write(require("esbuild").buildSync(' + JSON.stringify(bundleOptions) + ').outputFiles[0].text)'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, windowsHide: true });
  const config = { ...web('./tailwind.config.js'), content: [resolve('view_simplified_source.jsx'), resolve('resource_clarity_footer_source.jsx')] };
  css = (await web('postcss')([web('tailwindcss')(config)]).process('@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined })).css;
  reader = process.env.ALLO_VIEW_CANDIDATE ? readFileSync(process.env.ALLO_VIEW_CANDIDATE, 'utf8') : renderReaderModule(INPUTS.map(file => readFileSync(file, 'utf8')));
  appStyles = process.env.ALLO_STYLES_CANDIDATE ? readFileSync(process.env.ALLO_STYLES_CANDIDATE, 'utf8') : buildAppStylesModule(readFileSync('app_styles_source.jsx', 'utf8'));
  browser = await chromium.launch({ headless: true });
}, 60000);
afterAll(async () => { await browser?.close(); }, 60000);

async function renderPage(width, height = 640, options = { fullPage: false }) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: !!options.hasTouch });
  const mount = options.lessonShell
    ? '<div data-activity-notices-inline><header class="allo-premium-header" style="height:8rem;flex:none"></header>' +
      '<main id="main-content"><div id="workspace-preview-pane"><div data-lesson-resource-bar><span data-lesson-voice-slot></span></div>' +
      '<div id="allo-resource"><div data-lesson-map-rail></div><div id="mount"></div></div>' +
      '<footer data-resource-clarity-footer style="height:3rem;flex:none"></footer></div></main></div>'
    : '<main id="mount"></main>';
  await page.route('**/*', route => route.request().url() === 'https://phone-toolbar.test/'
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + mount + '</body></html>' })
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
  const originalLesson = options.teacher && options.lessonPreview && options.original;
  await page.locator(originalLesson ? '[data-original-lesson]' : '[data-reader-primary-tools]').waitFor();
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
  it('folds the reading modes while keeping all three version choices on an illustrated original', async () => {
    const page = await renderPage(320, 700, { fullPage:true,hasTouch:true,original:true,focusToggle:true });
    try {
      await page.evaluate(() => {
        const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aSuoAAAAASUVORK5CYII=';
        window.renderFixture({ original:true, fullPage:true, focusToggle:true, readerProps:{
          onReadOriginal:() => {}, onOpenReadingArtifact:(row, both) => { window.versionRequest = [row.id, !!both]; },
          lessonReading:{links:[{image:{pointId:'roots'}, cue:'Roots take up water', label:'Roots',
            description:'Where water enters', url:image, aspectRatio:1, x:50, y:70}]}
        }});
      });
      const menu = page.locator('[data-reader-mode-toggle]');
      await menu.waitFor({ timeout:5000 });
      const versions = page.locator('[data-reading-version]');
      expect(await versions.count()).toBe(3);
      expect(await page.locator('[data-reading-version="original"]').getAttribute('aria-pressed')).toBe('true');
      expect(await page.locator('[data-reader-mode-buttons]').isVisible()).toBe(false);
      expect(await page.locator('[data-rp-original]').isVisible()).toBe(true);
      const top = (await page.locator('[data-original-source]').boundingBox()).y;
      for (const version of await versions.all()) {
        const rect = await version.boundingBox();
        expect(rect.height).toBeGreaterThanOrEqual(44);
        expect(rect.y + rect.height).toBeLessThan(top);
        expect(rect.x + rect.width).toBeLessThanOrEqual(320);
      }
      await menu.press('Enter');
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement.dataset.readingMode)).toBe('read');
      await page.keyboard.press('Escape');
      expect(await menu.evaluate(el => el === document.activeElement)).toBe(true);
      await page.locator('[data-reading-version="adapted"]').press('Enter');
      expect(await page.evaluate(() => window.versionRequest)).toEqual(['adapted',false]);
    } finally { await page.close(); }
  }, 60000);

  it('ties picture focus to the spoken sentence without reading the controls or changing the text', async () => {
    const page = await renderPage(320, 700, { fullPage:true });
    try {
      await page.evaluate(() => {
        const picture = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aSuoAAAAASUVORK5CYII=';
        const passage = 'Roots absorb water. Leaves use light.\n\nA stem supports the leaves.';
        const links = ['Roots absorb', 'Leaves use', 'A stem'].map((cue, i) => ({
          image:{ pointId:'point-' + i }, cue, url:picture, aspectRatio:1, x:25*i+20, y:50,
          label:['Roots','Leaves','Stem'][i], description:'Plant part ' + i, word:{ term:'Plant', definition:'A living thing.' }
        }));
        window.renderFixture({ fullPage:true, readerProps:{
          generatedContent:{ id:'parts', type:'simplified', data:passage, config:{language:'English'} },
          lessonReading:{links, explore:() => {}}, isPlaying:true, playingContentId:'simplified-main', playbackState:{currentIdx:1},
          handleSpeak:(...args) => { window.askedToSpeak = args; }
        } });
      });
      const first = page.locator('[data-reading-picture]').first();
      const summary = first.locator('[data-rp-toggle]');
      await summary.press('Enter');
      expect(await first.getAttribute('data-rp-selected')).toBe('point-1');
      expect(await first.getAttribute('data-rp-speaking')).toBe('');
      expect(await page.locator('[data-reading-sentence][aria-current=true]').innerText()).toContain('Leaves use light');
      expect(await page.locator('[data-reading-paragraph] [data-rp-toggle]').count()).toBe(0);
      await first.locator('[data-rp-read]').press('Enter');
      expect(await page.evaluate(() => window.askedToSpeak.slice(0, 3))).toEqual([
        'Roots absorb water. Leaves use light.\n\nA stem supports the leaves.', 'simplified-main', 1
      ]);
      await first.locator('[data-rp-guide]').press('Enter');
      expect(await page.locator('[data-rp-body]').count()).toBe(2);
      const term = first.locator('[data-rp-term]');
      await term.press('Enter');
      expect(await first.locator('blockquote').innerText()).toContain('Leaves use light');
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      expect(await first.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      await first.locator('[data-word-help-audio]').press('Escape');
      expect(await term.evaluate(b => document.activeElement === b)).toBe(true);
      await term.press('Escape');
      expect(await summary.evaluate(b => document.activeElement === b)).toBe(true);
      expect(await page.locator('[data-rp-body]').count()).toBe(0);
    } finally { await page.close(); }
  }, 60000);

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

  it('lets the teacher read source analysis between the rail and footer at double text size', async () => {
    const page = await browser.newPage({ viewport: { width: 320, height: 635 }, reducedMotion: 'reduce' });
    try {
      await page.setContent(`<!doctype html><html lang="en"><body><div id="styles"></div>
        <div data-activity-notices-inline style="min-height:100vh">
          <header style="height:7rem"></header>
          <main id="main-content" style="height:480px">
            <div id="workspace-preview-pane">
              <div data-lesson-resource-bar data-lesson-map-bar="title" style="min-height:6rem;flex:none">
                <button data-lesson-map-rail>Lesson Map</button>
              </div>
              <div id="allo-resource"><div data-analysis-view="true">
                <section style="min-height:300vh">Analyzed source</section>
              </div></div>
              <footer data-resource-clarity-footer style="min-height:7rem;flex:none">Before sharing</footer>
            </div>
          </main>
        </div></body></html>`);
      await page.addStyleTag({ content: css });
      await page.addStyleTag({ content: [
        ':where(#main-content,#workspace-preview-pane){overflow:hidden}',
        ':where(#workspace-preview-pane){height:100%;display:flex;flex-direction:column}',
        ':where(#allo-resource){overflow:auto;flex:1}',
      ].join(' ') });
      await page.addScriptTag({ content: runtime });
      await page.addScriptTag({ content: appStyles });
      await page.evaluate(() => {
        createRoot(document.querySelector('#styles')).render(React.createElement(AlloModules.AppStyles.AppStyles));
        document.documentElement.style.setProperty('font-size','32px','important');
      });
      const panel = page.locator('#allo-resource');
      await expect.poll(() => panel.evaluate(el => getComputedStyle(el).overflowY)).toBe('visible');
      const text = page.locator('[data-analysis-view] section');
      await text.evaluate(el => el.scrollIntoView({ block: 'center' }));
      await expect.poll(() => text.evaluate(el => [0.12, 0.5, 0.88].every(fraction =>
        el.contains(document.elementFromPoint(innerWidth / 2, innerHeight * fraction))))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.setViewportSize({ width: 1366, height: 850 });
      await page.evaluate(() => document.documentElement.style.removeProperty('font-size'));
      await expect.poll(() => panel.evaluate(el => getComputedStyle(el).overflowY)).toBe('auto');
    } finally { await page.close(); }
  }, 30000);

  it.each([
    [568, 320, true], [844, 390, false], [1024, 660, false], [320, 640, true],
    [720, 990, true], [768, 1024, false], [1280, 900, false],
    [320, 720, false], [1664, 900, false],
  ])(
    'keeps the passage reachable beneath the lesson controls at %i × %i with doubled text', async (width, height, original) => {
      const page = await renderPage(width, height, { teacher: true, lessonPreview: true, lessonShell: true, original, missingSource: !original });
      try {
        // The isolated reader normally has no app chrome. Reproduce the fixed
        // lesson shell with a wrapping header, navigation and review footer.
        await page.addStyleTag({ content: [
          '[data-activity-notices-inline], #workspace-preview-pane {display:flex;flex-direction:column}',
          ':where(#workspace-preview-pane) {height:100%;overflow:hidden} :where(#allo-resource) {overflow:auto;flex:1}',
          ':where([data-lesson-map-rail]) {position:sticky;top:0;height:5rem;background:white}',
          '[data-reading-passage] {min-height:300vh}',
        ].join(' ') });
        await page.evaluate(() => {
          document.documentElement.style.setProperty('font-size', '32px', 'important');
        });
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('32px');
        await page.locator('[data-reader-skip]').focus();
        await page.keyboard.press('Enter');
        const passage = page.locator('[data-reading-passage]').first();
        expect(await passage.evaluate(el => el === document.activeElement)).toBe(true);
        expect((await passage.boundingBox()).y).toBeLessThan(20);
        expect(await passage.evaluate(el => [0.12, 0.5, 0.88].every(fraction =>
          el.contains(document.elementFromPoint(el.getBoundingClientRect().x + el.clientWidth / 2, innerHeight * fraction))))).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
        await page.evaluate(() => document.documentElement.style.removeProperty('font-size'));
        await page.setViewportSize({ width: 1280, height: 900 });
        expect(await page.locator('#allo-resource').evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
        // Moving the scroll surface must not put the focused text behind the rail.
        const firstLineVisible = () => passage.evaluate(el => {
          const rect = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.top + 14));
        });
        await expect.poll(firstLineVisible).toBe(true);
        // Text and viewport updates can arrive in different frames. If the
        // intermediate reflow drops the anchor, rotation jumps above the text.
        await page.evaluate(async () => {
          document.documentElement.style.setProperty('font-size', '32px', 'important');
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        });
        expect(await firstLineVisible()).toBe(true);
        await page.setViewportSize({ width, height });
        await expect.poll(firstLineVisible).toBe(true);
        expect(await passage.evaluate(el => el === document.activeElement)).toBe(true);

        // Leaving the passage on purpose must release the reading position.
        await page.evaluate(async () => {
          window.scrollTo({ top: 0, behavior: 'instant' });
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        });
        await page.setViewportSize({ width: 1920, height: 1080 });
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
        expect(await page.locator('#allo-resource').evaluate(el => [el.scrollHeight > el.clientHeight, el.scrollTop])).toEqual([true, 0]);
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
      } finally { await page.close(); }
    }, 60000);

  it.each([true, false])('keeps the focused student passage visible on rotation and exit (original %s)', async original => {
    const page = await renderPage(390, 844, { original, lessonShell: true, focusToggle: true, fullPage: true });
    try {
      // Mirror the two scroll surfaces used by Student Focus and the regular
      // workspace. The lesson fixture already provides the reader and footer.
      await page.addStyleTag({ content: [
        ':where([data-activity-notices-inline], #main-content, #workspace-preview-pane) {display:flex;flex-direction:column}',
        ':where(#workspace-preview-pane) {height:100%;overflow:hidden} :where(#allo-resource) {overflow:auto;flex:1}',
        '[data-student-activity-shell] header, [data-student-activity-shell] [data-lesson-resource-bar] {display:none}',
        '[data-lesson-resource-bar] {height:4rem;flex:none} [data-reading-passage] {min-height:240vh}',
      ].join(' ') });
      await page.evaluate(() => {
        document.querySelector('[data-activity-notices-inline]').setAttribute('data-student-activity-shell', '');
        document.querySelector('[data-lesson-map-rail]').remove();
        document.querySelector('#workspace-preview-pane').setAttribute('role', 'tabpanel');
      });
      const passage = page.locator('[data-reading-passage]').first();
      const atText = () => passage.evaluate(el => {
        const b = el.getBoundingClientRect();
        return document.activeElement === el && el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + 16));
      });
      await page.locator('[data-reader-skip]').focus();
      await page.keyboard.press('Enter');
      await expect.poll(atText).toBe(true);
      await page.setViewportSize({ width: 568, height: 320 });
      await expect.poll(atText).toBe(true);
      await page.setViewportSize({ width: 320, height: 720 });
      await page.evaluate(() => document.documentElement.style.fontSize = '32px');
      await expect.poll(atText).toBe(true);
      // Like Escape, switch the mode while keyboard focus stays on the text.
      const toggle = page.locator('[data-reader-focus-view]');
      await toggle.evaluate(button => {
        button.closest('[data-student-activity-shell]').removeAttribute('data-student-activity-shell');
        button.click();
      });
      await page.waitForSelector('[data-reader-focus-view][aria-pressed=false]');
      await expect.poll(atText).toBe(true);
      expect((await passage.boundingBox()).y).toBeLessThan(28);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await toggle.focus();
      await toggle.evaluate(button => {
        button.closest('[data-activity-notices-inline]').setAttribute('data-student-activity-shell', '');
        button.click();
      });
      await page.waitForSelector('[data-reader-focus-view][aria-pressed=true]');
      await expect.poll(() => toggle.evaluate(el => {
        const b = el.getBoundingClientRect();
        return document.activeElement === el && el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
      })).toBe(true);
    } finally { await page.close(); }
  }, 60000);

  it('does not show a strip of moving text above the sticky desktop lesson bar', async () => {
    const page = await renderPage(1280, 900, { teacher: true, lessonPreview: true, lessonShell: true, missingSource: true });
    try {
      await page.addStyleTag({ content: [
        ':where([data-activity-notices-inline], #main-content, #workspace-preview-pane) {display:flex;flex-direction:column}',
        ':where(#workspace-preview-pane) {height:100%;overflow:hidden} :where(#allo-resource) {overflow:auto;flex:1;padding:2rem}',
        ':where([data-lesson-map-rail]) {position:sticky;top:0;height:4rem;background:white} [data-reading-passage] {min-height:220vh}',
      ].join(' ') });
      const rail = page.locator('[data-lesson-map-rail]');
      const gap = await rail.evaluate(el => {
        const pane = el.closest('#allo-resource');
        pane.scrollTop = 400;
        return [getComputedStyle(el).position, pane.scrollTop, el.getBoundingClientRect().top - pane.getBoundingClientRect().top];
      });
      expect(gap).toEqual(['sticky', 400, 0]);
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

  it('starts an unpaired student reading on the first screen and keeps every reading mode reachable', async () => {
    const page = await renderPage(320, 700, {
      hasTouch: true, fullPage: true, focusToggle: true, missingSource: true, lessonPreview: true,
      labels: {
        'simplified.reading_actions': 'Herramientas de lectura',
        'simplified.exit_focus_view': 'Salir de la vista de enfoque',
        'simplified.immersive_reader': 'Lector inmersivo',
        'simplified.listen_start': 'Escuchar desde el principio',
      },
    });
    try {
      const toggle = page.locator('[data-reader-mode-toggle]');
      const modes = page.locator('[data-reader-mode-buttons]');
      const passage = page.locator('[data-reading-passage]').first();
      expect(await toggle.isVisible()).toBe(true);
      expect(await modes.isVisible()).toBe(false);
      expect(await page.locator('[data-student-role-note]').innerText()).toBe('Adapted reading');
      expect(await page.locator('[data-reading-mode-status]').isVisible()).toBe(false);
      const start = (await passage.boundingBox()).y;
      expect(start).toBeLessThan(400);
      for (const sel of ['[data-reader-focus-view]', '[data-reader-display]', '[data-reader-listen]',
        '[data-reader-listen-along]', '[data-reading-outline-toggle]', '[data-help-key="simplified_immersive_reader"]']) {
        const rect = await page.locator(sel).boundingBox();
        expect(rect.width, sel).toBeGreaterThanOrEqual(44);
        expect(rect.height, sel).toBeGreaterThanOrEqual(44);
        expect(rect.y + rect.height, sel).toBeLessThan(start);
      }
      await toggle.press('Enter');
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement.dataset.readingMode)).toBe('read');
      const phonics = page.locator('[data-reading-mode="phonics"]');
      await phonics.press('Enter');
      await phonics.press('Escape');
      expect(await toggle.evaluate(el => el === document.activeElement)).toBe(true);
      expect(await modes.isVisible()).toBe(false);
      expect(await page.locator('[data-reading-mode-status="phonics"]').isVisible()).toBe(true);
      await toggle.press('Enter');
      await page.locator('[data-reading-mode="read"]').press('Enter');
      await page.keyboard.press('Escape');
      expect((await passage.boundingBox()).y).toBeCloseTo(start, 0);
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      for (const [width,height] of [[320,700], [844,390]]) {
        await page.setViewportSize({ width,height });
        const issues = await page.locator('[data-reader-primary-tools] button, [data-reader-passage-actions] > button').evaluateAll(buttons =>
          buttons.filter(b => b.getClientRects().length).filter(b => {
            const rect = b.getBoundingClientRect();
            return rect.width < 44 || rect.height < 44 || rect.height > 200 || rect.left < 0 || rect.right > innerWidth + 1
              || b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1;
          }).map(b => b.textContent));
        expect(issues).toEqual([]);
      }
      await page.locator('[data-reader-focus-view]').press('Enter');
      expect(await modes.isVisible()).toBe(true);
      expect(await toggle.count()).toBe(0);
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

  it('keeps an enlarged Arabic exit label inside its button in Student Focus', async () => {
    const page = await renderPage(320, 720, {
      fullPage: true, focusToggle: true, missingSource: true, hasTouch: true,
      labels: { 'simplified.exit_focus_view': 'الخروج من عرض التركيز' },
    });
    try {
      await page.evaluate(() => {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'ar';
        document.documentElement.style.fontSize = '32px';
      });
      const exit = page.locator('[data-reader-focus-view]');
      await exit.focus();
      const metrics = await exit.evaluate(el => {
        const label = el.querySelector('[data-reader-tool-label]');
        const rect = el.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(label);
        return {
          fits: [...range.getClientRects()].every(r => r.left >= rect.left && r.right <= rect.right),
          label: label.textContent, width: rect.width, height: rect.height,
        };
      });
      expect(metrics.label).toBe('الخروج من عرض التركيز');
      expect(metrics.fits).toBe(true);
      expect(metrics.width).toBeGreaterThan(120);
      expect(metrics.height).toBeLessThan(190);
      await page.keyboard.press('Enter');
      await page.waitForSelector('[data-reader-focus-view][aria-pressed="false"]');
    } finally { await page.close(); }
  }, 60000);

  it.each([
    ['rtl', 'ltr', 'Become a Plant Detective', 'Inputs and living leaves'],
    ['ltr', 'rtl', 'تعرّف على النباتات في حديقتك', 'مصادر الطاقة في أوراق الأشجار'],
  ])('keeps both arrows and the start of each translated resource title in the %s workspace', async (ui, direction, previous, next) => {
    const page = await renderPage(320, 720, { lessonShell: true, fullPage: false });
    try {
      await page.addScriptTag({ content: buildFirstWaveModule('ResourceContext') });
      await page.evaluate(({ ui, previous, next }) => {
        document.documentElement.dir = ui;
        const mount = document.createElement('div');
        mount.style.width = '288px';
        document.querySelector('footer[data-resource-clarity-footer]').replaceWith(mount);
        const resource = { id: 'reading', type: 'simplified' };
        window.createRoot(mount).render(React.createElement(AlloModules.ResourceContext.ResourceClarityFooter, {
          resource, history: [{ title: previous }, resource, { title: next }], index: 1,
          teacher: false, hasPrev: true, hasNext: true, onNavigate: d => { window.chosen = d; },
        }));
      }, { ui, previous, next });
      const row = page.locator('[data-resource-nav-row]');
      await row.scrollIntoViewIfNeeded();
      const check = () => row.locator('button.truncate').evaluateAll(buttons => buttons.map(b => {
        const [arrow, title] = b.classList.contains('text-start') ? [...b.children] : [...b.children].reverse();
        const r = b.getBoundingClientRect(), a = arrow.getBoundingClientRect(), t = title.getBoundingClientRect();
        const range = document.createRange();
        range.setStart(title.firstChild, 0);
        range.setEnd(title.firstChild, 3);
        const start = range.getBoundingClientRect();
        return {
          label: b.getAttribute('aria-label'), dir: getComputedStyle(title).direction,
          startsInView: t.width > 0 && start.left >= t.left - 1 && start.right <= t.right + 1,
          arrow: a.width > 0 && a.left >= r.left && a.right <= r.right &&
            b.contains(document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2)),
          target: r.width >= 44 && r.height >= 44,
        };
      }));
      const expected = [previous, next].map(name => expect.objectContaining({
        label: expect.stringContaining(name), dir: direction, startsInView: true, arrow: true, target: true,
      }));
      expect(await check()).toEqual(expected);
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      await row.scrollIntoViewIfNeeded();
      expect(await check()).toEqual([previous, next].map(name => expect.objectContaining({
        label: expect.stringContaining(name), arrow: true, target: true,
      })));
      await row.locator('button.text-end').press('Enter');
      expect(await page.evaluate(() => window.chosen)).toBe('next');
    } finally { await page.close(); }
  }, 45000);

  it('makes room beside the workspace tabs only while AlloBot needs it', async () => {
    const page = await renderPage(320, 720);
    try {
      await page.addScriptTag({ content: readFileSync('allobot_module.js', 'utf8') });
      await page.evaluate(() => {
        const nav = document.createElement('nav');
        nav.innerHTML = '<div role="tablist"><button role="tab" id="workspace-tab-create">Tools</button></div>';
        const target = document.createElement('div');
        document.body.prepend(nav, target);
        window.createRoot(target).render(React.createElement(window.AlloModules.AlloBot, { isStudentMode: true, canPlayIntro: false }));
      });
      await page.locator('[data-allobot-default-rest]').waitFor();
      const widths = await page.locator('#workspace-tab-create').evaluate(button => {
        const available = () => button.parentElement.clientWidth - parseFloat(getComputedStyle(button.parentElement).paddingRight);
        const slot = document.createElement('span');
        slot.setAttribute('data-lesson-voice-slot', '');
        const before = available();
        document.body.append(slot);
        const besideTitle = available();
        slot.remove();
        return [before, besideTitle, available()];
      });
      expect(widths[1] - widths[0]).toBeGreaterThanOrEqual(64);
      expect(widths[2]).toBe(widths[0]);
    } finally { await page.close(); }
  }, 60000);

  it('keeps the student touch actions out of the reader and footer across rotation', async () => {
    const page = await renderPage(320, 640, { fullPage: true, original: true, focusToggle: true, hasTouch: true });
    try {
      await page.addScriptTag({ content: readFileSync('allobot_module.js', 'utf8') });
      await page.evaluate(() => {
        localStorage.setItem('allo_bot_pos_v2', JSON.stringify({ x: 44, y: 337 }));
        const shell = document.createElement('div');
        shell.setAttribute('data-student-activity-shell', '');
        shell.setAttribute('data-activity-notices-inline', '');
        shell.style.cssText = 'display:flex;flex-direction:column';
        shell.innerHTML = '<main id="main-content"><div id="workspace-preview-pane">' +
          '<div data-lesson-voice-row="activity"></div><div id="allo-resource"></div>' +
          '<div data-resource-clarity-footer><button style="width:100%;height:44px">Next</button></div></div></main>';
        document.body.append(shell);
        shell.querySelector('#allo-resource').append(document.getElementById('mount'));
        const row = shell.querySelector('[data-lesson-voice-row]');
        const noop = () => {};
        const bot = React.createElement(window.AlloModules.AlloBot, {
          activeView: 'simplified', isStudentMode: true, studentActivityShell: true, canPlayIntro: false,
          onClick: noop, onVoiceSettingsClick: noop, onMicClick: noop, onToggleMute: noop,
          placeLessonControls: controls => window.createPortal(controls, row),
        });
        window.createRoot(document.createElement('div')).render(window.createPortal(bot, shell));
      });
      await page.addStyleTag({ content: [
        ':where(#workspace-preview-pane){display:flex;flex-direction:column;height:100%;overflow:hidden}',
        ':where(#allo-resource){overflow:auto;flex:1}',
        '[data-allobot-control-surface]{width:64px;height:64px}',
      ].join(' ') });
      const avatar = page.locator('[data-allobot-control-surface]');
      for (const [width, height] of [[320, 640], [568, 320]]) {
        await page.setViewportSize({ width, height });
        await avatar.waitFor();
        const start = await avatar.boundingBox();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        if (width === 320) {
          const footer = await page.locator('[data-resource-clarity-footer] button').boundingBox();
          expect(start.x).toBeGreaterThanOrEqual(footer.x + footer.width);
        } else {
          expect(start.y + start.height).toBeLessThanOrEqual((await page.locator('#allo-resource').boundingBox()).y);
        }
        await avatar.tap();
        const actions = page.locator('[data-allobot-lesson-actions] button');
        await actions.first().waitFor();
        expect(await actions.count()).toBe(4);
        expect(await avatar.boundingBox()).toEqual(start);
        expect(await actions.evaluateAll(buttons => buttons.every(el => {
          const r = el.getBoundingClientRect();
          return r.width >= 44 && r.height >= 44 &&
            el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }))).toBe(true);
        await actions.last().focus();
        await page.keyboard.press('Escape');
        await actions.first().waitFor({ state: 'detached' });
        expect(await avatar.evaluate(el => el.contains(document.activeElement))).toBe(true);
      }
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
