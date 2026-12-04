import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');

let pipeline;
let browser;
const cleanups = [];

beforeAll(() => {
  global.React = window.React = React;
  loadAlloModule('doc_pipeline_module.js');
  loadAlloModule('view_glossary_module.js');
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => '{}',
    callGeminiVision: async () => '{}',
    callImagen: async () => null,
    addToast: () => {},
    t: key => key,
    isRtlLang: lang => ['Arabic', 'Hebrew', 'Urdu', 'Persian'].includes(lang),
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Vocabulary',
    state: {},
  });
});

afterEach(() => {
  cleanups.splice(0).reverse().forEach(fn => { try { fn(); } catch (_) {} });
});

afterAll(async () => { await browser?.close(); }, 60_000);

async function getBrowser() {
  if (!browser) browser = await chromium.launch({ headless: true });
  return browser;
}

const CONTRAST_HELPER_SOURCE = `
  function parseRgba(str) {
    if (!str) return null;
    const m = str.match(/rgba?\\(\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)(?:\\s*,\\s*(\\d+(?:\\.\\d+)?))?\\s*\\)/i);
    if (!m) return null;
    return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  }
  function blendOver(fg, bg) {
    const a = fg[3];
    return [
      fg[0] * a + bg[0] * (1 - a),
      fg[1] * a + bg[1] * (1 - a),
      fg[2] * a + bg[2] * (1 - a),
      1,
    ];
  }
  function effectiveBg(el) {
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c && c[3] > 0) layers.push(c);
      if (c && c[3] >= 0.999) break;
      cur = cur.parentElement;
    }
    let acc = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) acc = blendOver(layers[i], acc);
    return acc;
  }
  function relLum([r, g, b]) {
    const s = [r, g, b].map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
  }
  function contrastRatio(el) {
    const fgRaw = parseRgba(getComputedStyle(el).color) || [0, 0, 0, 1];
    const bg = effectiveBg(el);
    const fg = blendOver(fgRaw, bg);
    const l1 = relLum(fg), l2 = relLum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
`;

describe('Wave 15A: Live Glossary toolbar, disclosures, add-language, lightbox & phonics popup', () => {
  it('exposes semantic phonics & lightbox hooks in rendered GlossaryView', () => {
    const seed = glossaryMediaProps();
    const props = glossaryMediaProps({
      activeView: 'glossary',
      isTeacherMode: true,
      isEditingGlossary: false,
      phonicsData: {
        word: 'Photosynthesis',
        x: 120,
        y: 120,
        data: {
          phoneticSpelling: 'foh-toh-SIN-thuh-sis',
          ipa: '/ˌfoʊtoʊˈsɪnθəsɪs/',
          syllables: ['pho', 'to', 'syn', 'the', 'sis'],
        },
      },
      generatedContent: {
        ...seed.generatedContent,
        data: [{ ...seed.generatedContent.data[0], term: 'Photosynthesis', stressedSyllable: 2 }],
      },
      filteredGlossaryData: [{ ...seed.generatedContent.data[0], term: 'Photosynthesis', stressedSyllable: 2, _originalIdx: 0 }],
    });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    cleanups.push(() => { act(() => root.unmount()); host.remove(); });
    act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));

    const popup = host.querySelector('[data-glossary-phonics-popup="true"]');
    expect(popup).not.toBeNull();
    expect(popup.querySelector('[data-phonics-close="true"]')).not.toBeNull();
    expect(popup.querySelector('[data-phonics-replay="true"]')).not.toBeNull();
    expect(popup.querySelectorAll('[data-phonics-syllable="true"]')).toHaveLength(5);
    expect(popup.querySelector('[data-phonics-stressed="true"]')?.textContent).toBe('syn');
    expect(popup.querySelectorAll('[data-phonics-dot="true"]')).toHaveLength(4);
  });

  it('maintains WCAG >= 4.5:1 contrast for toolbar, disclosures, add-language, lightbox, and phonics popup across warm, dark, highContrast, .theme-dark, and .theme-contrast in Chromium', async () => {
    const viewStyleText = document.getElementById('allo-glossary-hover-styles')?.textContent || '';
    expect(viewStyleText).toContain('[data-glossary-phonics-popup="true"] [data-phonics-syllable="true"]');
    expect(viewStyleText).toContain('[data-glossary-toolbar]>section');

    const appStylesSrc = readFileSync('app_styles_source.jsx', 'utf8');
    const rtTokenLines = appStylesSrc
      .split(/\r?\n/)
      .filter(line => /^\s*\[data-reading-theme="(?:warm|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
      .join('\n');

    const html = `<!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8" />
      <style>
        body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; }
        .theme-dark { background: #0f172a; color: #f8fafc; }
        .theme-contrast { background: #000000; color: #ffff00; }
        ${rtTokenLines}
        .bg-white { background-color: #ffffff; }
        .bg-white\\/80 { background-color: rgba(255,255,255,0.8); }
        .bg-blue-50 { background-color: #eff6ff; }
        .bg-blue-100 { background-color: #dbeafe; }
        .bg-indigo-50\\/70 { background-color: rgba(238,242,255,0.7); }
        .bg-indigo-700 { background-color: #4338ca; }
        .bg-violet-50 { background-color: #f5f3ff; }
        .bg-violet-700 { background-color: #6d28d9; }
        .bg-emerald-50 { background-color: #ecfdf5; }
        .bg-emerald-100 { background-color: #d1fae5; }
        .bg-emerald-700 { background-color: #047857; }
        .bg-slate-50 { background-color: #f8fafc; }
        .bg-slate-100 { background-color: #f1f5f9; }
        .text-white { color: #ffffff; }
        .text-blue-900 { color: #1e3a8a; }
        .text-blue-800 { color: #1e40af; }
        .text-indigo-800 { color: #3730a3; }
        .text-indigo-700 { color: #4338ca; }
        .text-violet-900 { color: #4c1d95; }
        .text-emerald-950 { color: #022c22; }
        .text-emerald-900 { color: #064e3b; }
        .text-emerald-800 { color: #065f46; }
        .text-emerald-700 { color: #047857; }
        .text-emerald-600 { color: #059669; }
        .text-slate-900 { color: #0f172a; }
        .text-slate-800 { color: #1e293b; }
        .text-slate-700 { color: #334155; }
        .text-slate-600 { color: #475569; }
        .min-h-11 { min-height: 44px; }
        ${viewStyleText}
      </style>
    </head>
    <body>
      <div id="theme-host">
        <div data-glossary-view="true">
          <div data-glossary-toolbar>
            <section class="bg-blue-50">
              <div data-glossary-compact-toolbar>
                <div data-help-key="glossary_search"><input type="search" value="photo" class="bg-white" /></div>
                <div role="group" class="bg-white">
                  <button type="button" aria-pressed="true" class="bg-blue-100 text-blue-800 min-h-11">All</button>
                  <button type="button" aria-pressed="false" class="text-slate-700 min-h-11">Tier 2</button>
                </div>
                <label data-glossary-sort class="text-blue-900">Sort<select class="bg-white text-slate-800"><option>Lesson order</option></select></label>
                <button type="button" data-glossary-tools-toggle aria-expanded="true" class="bg-indigo-700 text-white min-h-11">Tools</button>
                <button type="button" data-glossary-export-toggle aria-expanded="false" class="bg-white text-indigo-800 min-h-11">Present &amp; Export</button>
              </div>
              <div id="glossary-export-tools" class="bg-white">
                <h2 class="text-slate-800">Presentation cards</h2>
                <p id="glossary-presentation-help" class="text-slate-600">3 words available.</p>
                <p data-glossary-shared-scope-note="true" class="text-indigo-800">Shared with Games.</p>
              </div>
              <div id="glossary-toolbar-tools">
                <p data-glossary-udl-goal class="text-blue-800"><strong>UDL Goal:</strong> Build vocabulary.</p>
                <div role="group" class="bg-white/80">
                  <h2 id="glossary-study-tools-title" class="text-blue-800">Practice</h2>
                  <button type="button" data-glossary-copy-list="true" class="bg-white text-slate-800 min-h-11">Copy word list</button>
                </div>
                <p id="glossary-tier-help" class="text-blue-800">Academic vocabulary appears across subjects.</p>
              </div>
              <div id="glossary-games-tools" class="bg-indigo-50/70">
                <h2 id="glossary-games-tools-title" class="text-indigo-800">Start game</h2>
                <div data-glossary-game-grid>
                  <button type="button" class="bg-white text-slate-700"><span><span>Word Search</span><span class="text-slate-600">Find hidden words</span></span></button>
                </div>
              </div>
              <div id="glossary-teacher-tools" class="bg-white">
                <h2 id="glossary-teacher-tools-title" class="text-slate-700">More tools</h2>
                <label class="bg-violet-50 text-violet-900"><span>Audio to prepare</span><select class="bg-white"><option>All fields</option></select></label>
                <p id="glossary-audio-prep-help" class="text-slate-600">Prepares all glossary words.</p>
              </div>
              <div data-glossary-search-feedback>
                <p data-glossary-result-count class="text-blue-900">Showing 3 words</p>
                <button type="button" data-glossary-density-toggle aria-pressed="false" class="bg-white text-blue-900 min-h-11">Compact</button>
              </div>
            </section>
          </div>

          <div data-glossary-add-language class="bg-slate-50">
            <input type="text" value="Spanish" class="bg-white text-slate-800" />
            <button type="button" data-glossary-add-language-submit class="bg-white text-indigo-800 min-h-11">Add</button>
          </div>

          <p data-glossary-dictionary-credit="true" class="bg-slate-50 text-slate-700">Definitions from <a href="https://en.wiktionary.org" class="text-indigo-800">Wiktionary</a>.</p>

          <div data-glossary-image-lightbox="true">
            <div role="dialog" class="bg-white">
              <h3 id="glossary-image-lightbox-title" class="text-slate-900">Photosynthesis</h3>
              <button type="button" data-glossary-lightbox-close="true" class="bg-slate-100 text-slate-700 min-h-11">X</button>
              <p data-glossary-lightbox-definition class="text-slate-800">Plants convert sunlight into food.</p>
              <p data-glossary-lightbox-example class="text-slate-700"><span class="text-indigo-800">Example:</span> Leaves use sunlight.</p>
              <div data-glossary-lightbox-translation="Spanish"><span data-glossary-lightbox-lang="true" class="text-indigo-700">Spanish</span><p class="text-slate-800"><strong class="text-slate-900">Fotosíntesis</strong>: Proceso vegetal.</p></div>
              <div data-glossary-lightbox-nav><button type="button" data-glossary-lightbox-prev class="bg-white text-slate-700 min-h-11">Previous</button><span data-glossary-lightbox-counter class="text-slate-600">1 / 3</span></div>
            </div>
          </div>

          <div data-glossary-phonics-popup="true" role="dialog" class="bg-white">
            <h5 id="glossary-phonics-popup-title" class="text-emerald-900">Photosynthesis</h5>
            <button type="button" data-phonics-close="true" class="bg-slate-100 text-slate-600 min-h-11">X</button>
            <div data-phonics-panel="true" class="bg-emerald-50">
              <div data-phonics-label="true" class="text-emerald-700">Phonetic spelling</div>
              <div class="text-slate-800">/foh-toh-SIN-thuh-sis/</div>
              <button type="button" data-phonics-replay="true" class="bg-emerald-700 text-white min-h-11">Play</button>
            </div>
            <div data-phonics-panel="true" class="bg-slate-50">
              <div data-phonics-label="true" class="text-slate-600">Syllables</div>
              <span data-phonics-syllable="true" class="bg-white text-slate-700">pho</span>
              <span data-phonics-dot="true" class="text-emerald-600">•</span>
              <span data-phonics-syllable="true" data-phonics-stressed="true" class="bg-emerald-100 text-emerald-950">syn</span>
            </div>
            <button type="button" data-phonics-retry="true" class="bg-white text-emerald-800 min-h-11">Try again</button>
          </div>
        </div>
      </div>
    </body>
    </html>`;

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1100, height: 1200 } });
    try {
      await page.setContent(html, { waitUntil: 'load' });
      const modes = [
        { name: 'rt-warm', cls: '', rt: 'warm' },
        { name: 'rt-dark', cls: '', rt: 'dark' },
        { name: 'rt-highContrast', cls: '', rt: 'highContrast' },
        { name: 'app-dark', cls: 'theme-dark', rt: '' },
        { name: 'app-contrast', cls: 'theme-contrast', rt: '' },
      ];
      for (const mode of modes) {
        await page.evaluate(m => {
          const host = document.getElementById('theme-host');
          host.className = m.cls;
          if (m.rt) host.setAttribute('data-reading-theme', m.rt);
          else host.removeAttribute('data-reading-theme');
        }, mode);

        const checks = await page.evaluate(helper => {
          eval(helper);
          const sels = [
            '[data-help-key="glossary_search"] input',
            '[data-glossary-compact-toolbar] button[aria-pressed="true"]',
            '[data-glossary-compact-toolbar] button[aria-pressed="false"]',
            '[data-glossary-sort]',
            '[data-glossary-sort] select',
            '[data-glossary-tools-toggle]',
            '[data-glossary-export-toggle]',
            '#glossary-export-tools h2',
            '#glossary-presentation-help',
            '[data-glossary-shared-scope-note="true"]',
            '[data-glossary-udl-goal]',
            '#glossary-study-tools-title',
            '[data-glossary-copy-list="true"]',
            '#glossary-tier-help',
            '#glossary-games-tools-title',
            '[data-glossary-game-grid] button span span:first-child',
            '[data-glossary-game-grid] button span span:last-child',
            '#glossary-teacher-tools-title',
            '#glossary-teacher-tools label',
            '#glossary-audio-prep-help',
            '[data-glossary-result-count]',
            '[data-glossary-density-toggle]',
            '[data-glossary-add-language] input',
            '[data-glossary-add-language-submit]',
            '[data-glossary-dictionary-credit="true"]',
            '[data-glossary-dictionary-credit="true"] a',
            '#glossary-image-lightbox-title',
            '[data-glossary-lightbox-close="true"]',
            '[data-glossary-lightbox-definition]',
            '[data-glossary-lightbox-example] span',
            '[data-glossary-lightbox-lang="true"]',
            '[data-glossary-lightbox-prev]',
            '[data-glossary-lightbox-counter]',
            '#glossary-phonics-popup-title',
            '[data-phonics-close="true"]',
            '[data-phonics-label="true"]',
            '[data-phonics-replay="true"]',
            '[data-phonics-syllable="true"]:not([data-phonics-stressed])',
            '[data-phonics-stressed="true"]',
            '[data-phonics-retry="true"]',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const item of checks) {
          expect(item.ratio, `${mode.name} ${item.sel} contrast`).toBeGreaterThanOrEqual(4.5);
        }
        // Active pressed/expanded toolbar buttons must remain visually distinct from inactive buttons
        const activeDistinct = await page.evaluate(() => {
          const activeTier = getComputedStyle(document.querySelector('[data-glossary-toolbar] [role="group"] button[aria-pressed="true"]')).backgroundColor;
          const inactiveTier = getComputedStyle(document.querySelector('[data-glossary-toolbar] [role="group"] button[aria-pressed="false"]')).backgroundColor;
          const activeToggle = getComputedStyle(document.querySelector('[data-glossary-tools-toggle]')).backgroundColor;
          const inactiveToggle = getComputedStyle(document.querySelector('[data-glossary-export-toggle]')).backgroundColor;
          return { activeTier, inactiveTier, activeToggle, inactiveToggle };
        });
        expect(activeDistinct.activeTier, `${mode.name} active vs inactive tier pill`).not.toBe(activeDistinct.inactiveTier);
        expect(activeDistinct.activeToggle, `${mode.name} active vs inactive disclosure toggle`).not.toBe(activeDistinct.inactiveToggle);
      }
    } finally {
      await page.close();
    }
  }, 45_000);
});

describe('Wave 15B: Full-pack Cloze Glossary Word Bank & Interactive Blanks', () => {
  it('supports Enter-advance, theme-safe used-chip styling, 44px controls, 0 axe violations, and >= 4.5:1 contrast across Light, Dark, Sepia, HC, and Print-from-Dark in Chromium', async () => {
    const items = [
      {
        id: 'sim-cloze',
        type: 'simplified',
        title: 'Plant Energy Cloze',
        data: 'Green plants use photosynthesis and chlorophyll to capture sunlight inside leaves.',
      },
      {
        id: 'g-cloze',
        type: 'glossary',
        title: 'Plant Vocabulary',
        data: [
          { term: 'Photosynthesis', def: 'Plants use light to make food.' },
          { term: 'Chlorophyll', def: 'Green pigment in leaves.' },
        ],
      },
    ];
    const html = pipeline.generateFullPackHTML(items, 'Cloze Pack', false, {}, {
      includeSimplified: true,
      includeGlossary: true,
      clozeWorksheet: true,
      clozeInteractive: true,
      clozeWordBankPosition: 'top',
      annotations: [],
    });
    expect(html).toContain('Word Bank');
    expect(html).not.toContain('export.cloze_word_bank');
    expect(html).not.toContain('export.cloze_instructions');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 850 } });
    try {
      await page.setContent(html, { waitUntil: 'load' });

      // Click first word-bank chip to fill first blank & verify theme-safe used-chip class without inline light bg override
      const firstChip = page.locator('#sim-cloze .alloflow-cloze-chip').first();
      await firstChip.click();
      const chipState = await page.evaluate(() => {
        const chip = document.querySelector('#sim-cloze .alloflow-cloze-chip');
        const checkRect = document.querySelector('#sim-cloze .alloflow-cloze-check-btn').getBoundingClientRect();
        const resetRect = document.querySelector('#sim-cloze .alloflow-cloze-reset-btn').getBoundingClientRect();
        return {
          usedClass: chip.classList.contains('alloflow-cloze-chip-used'),
          usedAttr: chip.getAttribute('data-chip-used'),
          inlineBg: chip.style.background,
          inlineOpacity: chip.style.opacity,
          checkH: checkRect.height,
          resetH: resetRect.height,
        };
      });
      expect(chipState.usedClass).toBe(true);
      expect(chipState.usedAttr).toBe('true');
      expect(chipState.inlineBg).toBe('');
      expect(chipState.inlineOpacity).toBe('');
      expect(chipState.checkH).toBeGreaterThanOrEqual(44);
      expect(chipState.resetH).toBeGreaterThanOrEqual(44);

      // Enter key advances focus from blank 1 to blank 2, and from blank 2 to Check button
      await page.locator('#sim-cloze .alloflow-cloze-input').nth(0).focus();
      await page.keyboard.press('Enter');
      const focusedSecond = await page.evaluate(() => document.activeElement === document.querySelectorAll('#sim-cloze .alloflow-cloze-input')[1]);
      expect(focusedSecond).toBe(true);
      await page.keyboard.press('Enter');
      const focusedCheck = await page.evaluate(() => document.activeElement === document.querySelector('#sim-cloze .alloflow-cloze-check-btn'));
      expect(focusedCheck).toBe(true);

      // Click Check answers so both correct & wrong blank states exist for contrast audit
      await page.locator('#sim-cloze .alloflow-cloze-check-btn').click();

      // Axe audit on cloze section
      await page.addScriptTag({ content: axe.source });
      const axeViolations = await page.evaluate(async () => (await window.axe.run(document.getElementById('sim-cloze'))).violations);
      expect(axeViolations).toEqual([]);

      // WCAG >= 4.5:1 across all 4 screen themes
      for (const theme of ['light', 'dark', 'sepia', 'hc']) {
        await page.evaluate(th => {
          if (th === 'light') document.documentElement.removeAttribute('data-alloflow-theme');
          else document.documentElement.setAttribute('data-alloflow-theme', th);
        }, theme);
        const checks = await page.evaluate(helper => {
          eval(helper);
          const sec = document.getElementById('sim-cloze');
          const sels = [
            '.alloflow-cloze-instructions',
            '.alloflow-cloze-bank-title',
            '.alloflow-cloze-chip.alloflow-cloze-chip-used',
            '.alloflow-cloze-chip:not(.alloflow-cloze-chip-used)',
            '.alloflow-cloze-num',
            '.alloflow-cloze-input.is-cloze-correct',
            '.alloflow-cloze-input.is-cloze-wrong',
            '.alloflow-cloze-check-btn',
            '.alloflow-cloze-reset-btn',
            '.alloflow-cloze-results',
          ];
          return sels.map(sel => {
            const el = sec.querySelector(sel);
            return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
          }).filter(r => r.ratio !== null);
        }, CONTRAST_HELPER_SOURCE);
        expect(checks.length).toBeGreaterThanOrEqual(8);
        for (const r of checks) {
          expect(r.ratio, `${theme} cloze ${r.sel} contrast`).toBeGreaterThanOrEqual(4.5);
        }
      }

      // Print-from-Dark contrast verification
      await page.evaluate(() => document.documentElement.setAttribute('data-alloflow-theme', 'dark'));
      await page.emulateMedia({ media: 'print' });
      const printChecks = await page.evaluate(helper => {
        eval(helper);
        const sec = document.getElementById('sim-cloze');
        return ['.alloflow-cloze-instructions', '.alloflow-cloze-bank-title', '.alloflow-cloze-chip', '.alloflow-cloze-num', '.alloflow-cloze-input'].map(sel => {
          const el = sec.querySelector(sel);
          return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
        });
      }, CONTRAST_HELPER_SOURCE);
      for (const r of printChecks) {
        expect(r.ratio, `print-from-dark cloze ${r.sel} contrast`).toBeGreaterThanOrEqual(4.5);
      }
    } finally {
      await page.close();
    }
  }, 45_000);
});
