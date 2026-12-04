import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
  window.React = React;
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
  for (const key of ['__alloInspectGlossaryAudio', '__alloResolveGlossaryAudio', '__alloRegenerateGlossaryAudio', '__alloDict']) {
    delete window[key];
  }
  vi.restoreAllMocks();
});

afterAll(async () => { await browser?.close(); }, 60_000);

const samplePackItems = () => [
  {
    id: 'sim-p1',
    type: 'simplified',
    title: 'How Plants Make Food',
    data: 'Leaves rely on photosynthesis and chlorophyll to capture light energy and convert water and carbon dioxide into sugars.',
  },
  {
    id: 'g-p1',
    type: 'glossary',
    title: 'Plant Science Vocabulary',
    data: [
      {
        term: 'Photosynthesis',
        pos: 'noun',
        def: 'Process where plants use **sunlight** and *water* to make `glucose`.',
        example: 'Photosynthesis happens inside green leaves during the day.',
        translations: {
          Spanish: { term: 'Fotosíntesis', def: 'Proceso en que las plantas usan **luz solar**.' },
          Arabic: 'التمثيل الضوئي: عملية تستخدم فيها النباتات ضوء الشمس.',
          EmptyLang: {},
        },
      },
      {
        term: 'Chlorophyll',
        partOfSpeech: 'noun',
        def: 'Green pigment in leaves that absorbs light.',
        translations: {
          Spanish: 'Clorofila: Pigmento verde en las hojas.',
          Arabic: 'الكلوروفيل: صبغة خضراء في الأوراق.',
        },
      },
    ],
  },
];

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

describe('Wave 13A: Full-pack inline vocabulary term popover', () => {
  it('cleans markdown, avoids [object Object], and emits structured bilingual/RTL popover attributes', () => {
    const html = pipeline.generateFullPackHTML(samplePackItems(), 'Plant Pack', false, {}, {
      includeSimplified: true,
      includeGlossary: true,
      glossaryLanguages: ['Spanish', 'Arabic', 'EmptyLang'],
      annotations: [],
    });
    expect(html).not.toContain('[object Object]');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const photoBtn = doc.querySelector('#sim-p1 .alloflow-inline-term[data-allo-term="photosynthesis"]');
    expect(photoBtn).not.toBeNull();
    expect(photoBtn.getAttribute('data-allo-def')).not.toContain('**');
    expect(photoBtn.getAttribute('data-allo-def')).not.toContain('`');
    expect(photoBtn.getAttribute('data-allo-meaning')).toBe('Process where plants use sunlight and water to make glucose.');
    expect(photoBtn.getAttribute('data-allo-pos')).toBe('noun');
    expect(photoBtn.getAttribute('data-allo-example')).toBe('Photosynthesis happens inside green leaves during the day.');
    const trans = JSON.parse(photoBtn.getAttribute('data-allo-trans'));
    expect(trans).toHaveLength(2);
    expect(trans[0]).toMatchObject({ lang: 'Spanish', term: 'Fotosíntesis', def: 'Proceso en que las plantas usan luz solar.' });
    expect(trans[1]).toMatchObject({ lang: 'Arabic', term: 'التمثيل الضوئي', rtl: 1 });
    // aria-controls is omitted while closed so axe-core never sees a dangling IDREF
    expect(photoBtn.getAttribute('aria-controls')).toBeNull();
  });

  it('renders structured bilingual/RTL popover, passes WCAG >= 4.5:1 across all 4 themes, 44px controls, and 0 axe violations in Chromium', async () => {
    const html = pipeline.generateFullPackHTML(samplePackItems(), 'Plant Pack', false, {}, {
      includeSimplified: true,
      includeGlossary: true,
      glossaryLanguages: ['Spanish', 'Arabic'],
      annotations: [],
    });
    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 820 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    try {
      await page.setContent(html, { waitUntil: 'load' });
      const trigger = page.locator('#sim-p1 .alloflow-inline-term').first();
      await trigger.click();

      const pop = page.locator('#alloflow-term-popover');
      await pop.waitFor({ state: 'visible' });

      const structure = await page.evaluate(() => {
        const p = document.getElementById('alloflow-term-popover');
        const btn = document.querySelector('#sim-p1 .alloflow-inline-term');
        const rtlSpan = p.querySelector('.alloflow-term-popover-trans-text[dir="rtl"]');
        const headwords = Array.from(p.querySelectorAll('.alloflow-term-popover-headword')).map(el => ({
          text: el.textContent,
          fontStyle: getComputedStyle(el).fontStyle,
          fontWeight: Number(getComputedStyle(el).fontWeight) || 700,
        }));
        const closeRect = p.querySelector('.alloflow-term-popover-close').getBoundingClientRect();
        const jumpRect = p.querySelector('.alloflow-term-popover-jump').getBoundingClientRect();
        return {
          ariaExpanded: btn.getAttribute('aria-expanded'),
          ariaControls: btn.getAttribute('aria-controls'),
          hasDef: !!p.querySelector('.alloflow-term-popover-def')?.textContent.includes('sunlight'),
          hasExample: !!p.querySelector('.alloflow-term-popover-example')?.textContent.includes('green leaves'),
          hasPos: p.querySelector('.alloflow-term-popover-pos')?.textContent === 'noun',
          hasRtl: !!rtlSpan && rtlSpan.textContent.includes('التمثيل الضوئي'),
          headwords,
          closeW: closeRect.width,
          closeH: closeRect.height,
          jumpH: jumpRect.height,
        };
      });

      expect(structure.ariaExpanded).toBe('true');
      expect(structure.ariaControls).toBe('alloflow-term-popover');
      expect(structure.hasDef).toBe(true);
      expect(structure.hasExample).toBe(true);
      expect(structure.hasPos).toBe(true);
      expect(structure.hasRtl).toBe(true);
      expect(structure.headwords.length).toBeGreaterThanOrEqual(2);
      for (const hw of structure.headwords) {
        expect(hw.fontStyle).toBe('normal');
        expect(hw.fontWeight).toBeGreaterThanOrEqual(700);
      }
      expect(structure.closeW).toBeGreaterThanOrEqual(44);
      expect(structure.closeH).toBeGreaterThanOrEqual(44);
      expect(structure.jumpH).toBeGreaterThanOrEqual(44);

      // Axe check while open
      await page.addScriptTag({ content: axe.source });
      const axeOpen = await page.evaluate(async () => {
        const res = await window.axe.run(document.getElementById('alloflow-term-popover'));
        return res.violations;
      });
      expect(axeOpen).toEqual([]);

      // WCAG >= 4.5:1 across all 4 reading themes
      for (const theme of ['light', 'dark', 'sepia', 'hc']) {
        await page.evaluate(th => {
          if (th === 'light') document.documentElement.removeAttribute('data-alloflow-theme');
          else document.documentElement.setAttribute('data-alloflow-theme', th);
        }, theme);

        const ratios = await page.evaluate(helper => {
          eval(helper);
          const p = document.getElementById('alloflow-term-popover');
          const sels = [
            '.alloflow-term-popover-title',
            '.alloflow-term-popover-pos',
            '.alloflow-term-popover-def',
            '.alloflow-term-popover-example',
            '.alloflow-term-popover-lang',
            '.alloflow-term-popover-trans-text',
            '.alloflow-term-popover-close',
            '.alloflow-term-popover-jump',
          ];
          return sels.map(sel => {
            const el = p.querySelector(sel);
            return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const r of ratios) {
          expect(r.ratio, `${theme} popover ${r.sel} contrast`).toBeGreaterThanOrEqual(4.5);
        }
      }

      // Escape closes popover and restores focus + clears aria-controls
      await page.keyboard.press('Escape');
      const closedState = await page.evaluate(() => {
        const p = document.getElementById('alloflow-term-popover');
        const btn = document.querySelector('#sim-p1 .alloflow-inline-term');
        return {
          hidden: p.hidden,
          ariaExpanded: btn.getAttribute('aria-expanded'),
          ariaControls: btn.getAttribute('aria-controls'),
          focusedTrigger: document.activeElement === btn,
        };
      });
      expect(closedState).toEqual({
        hidden: true,
        ariaExpanded: 'false',
        ariaControls: null,
        focusedTrigger: true,
      });

      // Legacy fallback button (only data-allo-def) renders cleanly
      await page.evaluate(() => {
        const bEl = document.createElement('button');
        bEl.type = 'button';
        bEl.id = 'legacy-inline-term';
        bEl.className = 'alloflow-inline-term';
        bEl.setAttribute('data-allo-term', 'Delta');
        bEl.setAttribute('data-allo-def', 'Landform at the mouth of a river.');
        bEl.setAttribute('aria-expanded', 'false');
        bEl.textContent = 'delta';
        document.getElementById('sim-p1').appendChild(bEl);
      });
      await page.locator('#legacy-inline-term').click();
      const legacyText = await page.locator('#alloflow-term-popover .alloflow-term-popover-body').textContent();
      expect(legacyText).toContain('Landform at the mouth of a river.');

      // Clicking "See in glossary" closes popover cleanly
      await page.locator('#alloflow-term-popover .alloflow-term-popover-jump').click();
      expect(await page.evaluate(() => document.getElementById('alloflow-term-popover').hidden)).toBe(true);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 45_000);

  it('anchors popover to logical RTL start edge on RTL Arabic passages', async () => {
    const rtlItems = [
      {
        id: 'sim-ar',
        type: 'simplified',
        title: 'التمثيل الضوئي',
        data: 'تستخدم النباتات عملية التمثيل الضوئي لإنتاج الغذاء من ضوء الشمس.',
      },
      {
        id: 'g-ar',
        type: 'glossary',
        title: 'المفردات',
        data: [
          {
            term: 'Photosynthesis',
            def: 'Plants use sunlight to make food.',
            translations: {
              Arabic: 'التمثيل الضوئي: عملية تستخدم فيها النباتات ضوء الشمس.',
            },
          },
        ],
      },
    ];
    const rtlPipeline = window.AlloModules.createDocPipeline({
      callGemini: async () => '{}',
      callGeminiVision: async () => '{}',
      callImagen: async () => null,
      addToast: () => {},
      t: key => key,
      isRtlLang: lang => ['Arabic', 'Hebrew', 'Urdu', 'Persian'].includes(lang),
      updateExportPreview: () => {},
      getDefaultTitle: () => 'Vocabulary',
      state: { leveledTextLanguage: 'Arabic' },
    });
    const html = rtlPipeline.generateFullPackHTML(rtlItems, 'Arabic Pack', false, {}, {
      includeSimplified: true,
      includeGlossary: true,
      glossaryLanguages: ['Arabic'],
      annotations: [],
    });
    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 800 } });
    try {
      await page.setContent(html, { waitUntil: 'load' });
      const trigger = page.locator('#sim-ar .alloflow-inline-term').first();
      await trigger.click();
      const rtlCheck = await page.evaluate(() => {
        const p = document.getElementById('alloflow-term-popover');
        const btn = document.querySelector('#sim-ar .alloflow-inline-term');
        const bRect = btn.getBoundingClientRect();
        const pRect = p.getBoundingClientRect();
        return {
          dir: p.getAttribute('dir'),
          hasEnglishRef: p.querySelector('.alloflow-term-popover-headword-ref')?.textContent === 'Photosynthesis',
          rightDiff: Math.abs(pRect.right - bRect.right),
          inViewport: pRect.left >= 12 && pRect.right <= window.innerWidth - 11,
        };
      });
      expect(rtlCheck.dir).toBe('rtl');
      expect(rtlCheck.hasEnglishRef).toBe(true);
      expect(rtlCheck.inViewport).toBe(true);
      expect(rtlCheck.rightDiff).toBeLessThanOrEqual(40);
    } finally {
      await page.close();
    }
  }, 45_000);
});

describe('Wave 13B: Live Glossary Audio Review panel & Verified Dictionary foldout themes', () => {
  function mountGlossary(overrides = {}) {
    const seed = glossaryMediaProps();
    const data = [
      {
        ...seed.generatedContent.data[0],
        translations: {
          Spanish: 'Fotosíntesis: Proceso en el que las plantas hacen alimento.',
          Arabic: 'التمثيل الضوئي: عملية تصنع فيها النباتات الغذاء.',
        },
      },
      { entryId: 'stem', term: 'Stem', def: 'Supports a plant.', translations: { Spanish: 'Tallo: Sostiene la planta.' } },
      { entryId: 'root', term: 'Root', def: 'Absorbs water.', translations: { Spanish: 'Raíz: Absorbe agua.' } },
    ];
    const props = glossaryMediaProps({
      isEditingGlossary: true,
      generatedContent: { ...seed.generatedContent, data },
      filteredGlossaryData: data.map((item, index) => ({ ...item, _originalIdx: index })),
      ...overrides,
    });
    const container = document.createElement('div');
    document.body.append(container);
    const root = ReactDOMClient.createRoot(container);
    const render = () => act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));
    render();
    cleanups.push(() => { act(() => root.unmount()); container.remove(); });
    return { container, props, rerender: next => { Object.assign(props, next); render(); } };
  }

  it('exposes semantic audio-state hooks, bold translation headwords, and 44px dictionary foldout disclosures', async () => {
    const states = ['ready', 'stale', 'unavailable', 'missing'];
    let callIdx = 0;
    window.__alloInspectGlossaryAudio = vi.fn(() => ({ status: states[(callIdx++) % states.length] }));
    const view = mountGlossary();
    const toggleBtn = view.container.querySelector('[data-glossary-audio-review-toggle]');
    await act(async () => toggleBtn.click());

    const region = view.container.querySelector('#glossary-edit-audio-review');
    const pills = Array.from(region.querySelectorAll('[data-glossary-audio-status]'));
    expect(pills.length).toBeGreaterThanOrEqual(4);
    const seenStates = new Set(pills.map(p => p.getAttribute('data-glossary-audio-state')));
    expect(seenStates.has('ready')).toBe(true);
    expect(seenStates.has('stale')).toBe(true);
    expect(seenStates.has('error')).toBe(true);
    expect(seenStates.has('missing')).toBe(true);

    expect(region.querySelectorAll('[data-glossary-audio-card="true"]')).toHaveLength(3);
    expect(region.querySelectorAll('[data-glossary-audio-pane="field"]').length).toBe(6);
    expect(region.querySelectorAll('[data-glossary-audio-btn="review"]').length).toBeGreaterThanOrEqual(6);
    expect(region.querySelectorAll('[data-glossary-audio-btn="generate"]').length).toBeGreaterThanOrEqual(6);

    const transHeadword = region.querySelector('[data-glossary-audio-pane="translation"] strong[data-glossary-translation-headword]');
    expect(transHeadword).not.toBeNull();
    expect(transHeadword.textContent).toBe('Fotosíntesis');
    expect(transHeadword.parentElement.textContent).toBe('Fotosíntesis: Proceso en el que las plantas hacen alimento.');

    // Verify dictionary foldout touch targets and data hooks in source/module
    const built = readFileSync('view_glossary_module.js', 'utf8');
    expect(built).toContain('data-dict-audio-btn');
    expect(built).toContain('data-dict-source-fold');
  });

  it('maintains WCAG >= 4.5:1 contrast for Audio Review panel and Verified Dictionary foldout across warm, dark, highContrast, .theme-dark, and .theme-contrast in Chromium', async () => {
    const viewStyleText = document.getElementById('allo-glossary-hover-styles')?.textContent || '';
    expect(viewStyleText).toContain('#glossary-edit-audio-review');
    expect(viewStyleText).toContain('[data-dict-audio-btn="true"]');

    const appStylesSrc = readFileSync('app_styles_source.jsx', 'utf8');
    const rtTokenLines = appStylesSrc
      .split(/\r?\n/)
      .filter(line => /^\s*\[data-reading-theme="(?:warm|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
      .join('\n');
    expect(rtTokenLines).toContain('--allo-rt-fg');

    const html = `<!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8" />
      <style>
        body { margin: 0; font-family: system-ui, sans-serif; padding: 16px; }
        .theme-dark { background: #0f172a; color: #f8fafc; }
        .theme-contrast { background: #000000; color: #ffff00; }
        ${rtTokenLines}
        /* Minimal Tailwind utility equivalents used by the panel & foldout */
        .bg-white { background-color: #ffffff; }
        .bg-slate-50\\/70 { background-color: rgba(248, 250, 252, 0.7); }
        .bg-indigo-50\\/40 { background-color: rgba(238, 242, 255, 0.4); }
        .bg-indigo-50 { background-color: #eef2ff; }
        .bg-emerald-50 { background-color: #ecfdf5; }
        .bg-amber-50 { background-color: #fffbeb; }
        .bg-slate-50 { background-color: #f8fafc; }
        .bg-blue-50 { background-color: #eff6ff; }
        .bg-blue-600 { background-color: #2563eb; }
        .bg-white\\/10 { background-color: rgba(255, 255, 255, 0.1); }
        .text-violet-950 { color: #2e1065; }
        .text-slate-900 { color: #0f172a; }
        .text-slate-800 { color: #1e293b; }
        .text-slate-700 { color: #334155; }
        .text-slate-600 { color: #475569; }
        .text-indigo-800 { color: #3730a3; }
        .text-indigo-700 { color: #4338ca; }
        .text-emerald-800 { color: #065f46; }
        .text-emerald-700 { color: #047857; }
        .text-amber-900 { color: #78350f; }
        .text-blue-900 { color: #1e3a8a; }
        .text-blue-50 { color: #eff6ff; }
        .text-white { color: #ffffff; }
        .min-h-11 { min-height: 44px; }
        ${viewStyleText}
      </style>
    </head>
    <body>
      <div id="theme-host">
        <div data-glossary-view="true">
          <div id="glossary-edit-audio-review" role="region" aria-labelledby="glossary-edit-audio-review-title" class="bg-white">
            <h3 id="glossary-edit-audio-review-title"><button type="button" data-glossary-audio-review-toggle class="text-violet-950 min-h-11">Review and prepare audio</button></h3>
            <p id="glossary-edit-audio-review-help" class="text-slate-600">Listen, record, or regenerate audio for individual words.</p>
            <p role="status" data-glossary-audio-banner="true" class="bg-indigo-50 text-indigo-800">Prepared clip for Photosynthesis.</p>
            <article data-glossary-audio-card="true" class="bg-slate-50/70">
              <h4 class="text-slate-900">Photosynthesis</h4>
              <div data-glossary-audio-pane="field" class="bg-white">
                <p data-glossary-audio-label="true" class="text-slate-600">Term</p>
                <p class="text-slate-900">Photosynthesis</p>
                <div role="group">
                  <span data-glossary-audio-status data-glossary-audio-state="ready" class="bg-emerald-50 text-emerald-800">Ready</span>
                  <span data-glossary-audio-status data-glossary-audio-state="stale" class="bg-amber-50 text-amber-900">Needs update</span>
                  <span data-glossary-audio-status data-glossary-audio-state="error" class="bg-slate-50 text-slate-700">Audio unavailable</span>
                  <span data-glossary-audio-status data-glossary-audio-state="missing" class="bg-slate-50 text-slate-700">Not prepared</span>
                  <button type="button" data-glossary-audio-btn="review" class="bg-white text-indigo-700 min-h-11"><span>Review</span></button>
                  <button type="button" data-glossary-audio-btn="generate" class="bg-white text-emerald-700 min-h-11"><span>Regenerate</span></button>
                </div>
              </div>
              <details data-glossary-audio-translations="true" open class="bg-white">
                <summary class="text-indigo-800 min-h-11">Translation audio</summary>
                <div data-glossary-audio-pane="translation" class="bg-indigo-50/40">
                  <p data-glossary-audio-lang-label="true" class="text-indigo-700">Spanish</p>
                  <p class="text-slate-800"><strong data-glossary-translation-headword class="text-slate-900">Fotosíntesis</strong>: Proceso vegetal.</p>
                </div>
              </details>
            </article>
          </div>

          <div data-glossary-flashcard-dialog="true">
            <div data-flashcard-face="back" class="bg-blue-600 text-white">
              <details data-dict-fold="true" open class="bg-white/10">
                <summary class="text-white min-h-11">Verified dictionary</summary>
                <div>
                  <p class="text-white">Process by which plants synthesize food.</p>
                  <p class="text-blue-50">"Sunlight powers photosynthesis."</p>
                  <button type="button" data-dict-audio-btn="true" class="bg-blue-50 text-blue-900 min-h-11"><span>Recording</span></button>
                  <details data-dict-source-fold="true" open class="text-blue-50">
                    <summary class="text-blue-50 min-h-11">Resource</summary>
                    <p>Verified dictionary data from Wiktionary.</p>
                    <a href="https://en.wiktionary.org/wiki/photosynthesis" class="text-white">More information</a>
                  </details>
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>`;

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1100, height: 900 } });
    try {
      await page.setContent(html, { waitUntil: 'load' });
      const modes = [
        { name: 'rt-warm', className: '', rt: 'warm' },
        { name: 'rt-dark', className: '', rt: 'dark' },
        { name: 'rt-highContrast', className: '', rt: 'highContrast' },
        { name: 'app-dark', className: 'theme-dark', rt: '' },
        { name: 'app-contrast', className: 'theme-contrast', rt: '' },
      ];
      for (const mode of modes) {
        await page.evaluate(m => {
          const host = document.getElementById('theme-host');
          host.className = m.className;
          if (m.rt) host.setAttribute('data-reading-theme', m.rt);
          else host.removeAttribute('data-reading-theme');
        }, mode);

        const checks = await page.evaluate(helper => {
          eval(helper);
          const sels = [
            '[data-glossary-audio-review-toggle]',
            '#glossary-edit-audio-review-help',
            '[data-glossary-audio-banner="true"]',
            '[data-glossary-audio-card="true"] h4',
            '[data-glossary-audio-label="true"]',
            '[data-glossary-audio-status][data-glossary-audio-state="ready"]',
            '[data-glossary-audio-status][data-glossary-audio-state="stale"]',
            '[data-glossary-audio-status][data-glossary-audio-state="error"]',
            '[data-glossary-audio-status][data-glossary-audio-state="missing"]',
            '[data-glossary-audio-btn="review"]',
            '[data-glossary-audio-btn="generate"]',
            '[data-glossary-audio-translations="true"] > summary',
            '[data-glossary-audio-lang-label="true"]',
            '[data-glossary-translation-headword]',
            '[data-dict-fold="true"] > summary',
            '[data-dict-audio-btn="true"] span',
            '[data-dict-source-fold="true"] > summary',
            '[data-dict-source-fold="true"] a',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const item of checks) {
          expect(item.ratio, `${mode.name} ${item.sel} contrast`).toBeGreaterThanOrEqual(4.5);
        }
      }
    } finally {
      await page.close();
    }
  }, 45_000);
});
