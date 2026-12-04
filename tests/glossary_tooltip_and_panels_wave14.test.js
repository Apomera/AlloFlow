import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ReactDOM = require(resolve('desktop/web-app/node_modules/react-dom'));
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');

let browser;
const cleanups = [];

beforeAll(() => {
  global.React = window.React = React;
  global.ReactDOM = window.ReactDOM = ReactDOM;
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('text_utility_helpers_module.js');
  loadAlloModule('view_glossary_module.js');
});

afterEach(() => {
  cleanups.splice(0).reverse().forEach(fn => { try { fn(); } catch (_) {} });
  document.body.querySelectorAll('[data-glossary-tooltip="true"]').forEach(el => el.remove());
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

function makeTooltipDeps(leveledTextLanguage = 'Japanese') {
  return {
    leveledTextLanguage,
    isLineFocusMode: false,
    clozeInstanceSet: new Set(),
    setClozeInstanceSet: () => {},
    handleScoreUpdate: () => {},
    playSound: () => {},
    addToast: () => {},
    t: (k, fb) => fb || k,
    warnLog: () => {},
    debugLog: () => {},
    ClozeInput: () => null,
  };
}

describe('Wave 14A: Live reading passage glossary tooltip', () => {
  it('splits CJK full-width colons, strips markdown, renders POS/example/bold upright headword, and avoids [object Object]', () => {
    const glossary = [
      {
        term: 'Photosynthesis',
        pos: 'noun',
        def: 'Process using **sunlight** and *water* to make `glucose`.',
        example: 'Photosynthesis happens in **green leaves**.',
        translations: {
          Japanese: '光合成：植物が**日光**を使って栄養を作る過程。',
          Arabic: { term: 'التمثيل الضوئي', def: 'عملية تصنع فيها النباتات الغذاء.' },
          EmptyLang: {},
        },
      },
    ];
    const host = document.createElement('div');
    host.className = 'theme-dark';
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    cleanups.push(() => { act(() => root.unmount()); host.remove(); });

    const children = window.AlloModules.TextUtilityHelpers.highlightGlossaryTerms(
      'Plants rely on photosynthesis every day.',
      glossary,
      false,
      false,
      makeTooltipDeps('Japanese')
    );
    act(() => root.render(React.createElement('p', null, children)));

    const term = host.querySelector('.allo-glossary-term');
    expect(term).not.toBeNull();
    term.getBoundingClientRect = () => ({ left: 180, right: 310, top: 100, bottom: 126, width: 130, height: 26 });
    act(() => term.dispatchEvent(new MouseEvent('click', { bubbles: true })));

    const tip = document.querySelector('[role="tooltip"][data-glossary-tooltip="true"]');
    expect(tip).not.toBeNull();
    expect(tip.getAttribute('data-glossary-app-theme')).toBe('dark');
    expect(tip.querySelector('svg')).toBeNull();
    expect(tip.querySelector('[data-glossary-tooltip-pos="true"]')?.textContent).toBe('noun');
    const bodyText = tip.querySelector('[data-glossary-tooltip-body="true"]')?.textContent || '';
    expect(bodyText).toBe('Process using sunlight and water to make glucose.');
    expect(bodyText).not.toContain('**');
    expect(bodyText).not.toContain('`');
    expect(tip.querySelector('[data-glossary-tooltip-example="true"]')?.textContent).toContain('Photosynthesis happens in green leaves.');

    const transEl = tip.querySelector('[data-glossary-tooltip-translation="true"]');
    expect(transEl).not.toBeNull();
    expect(transEl.className).toContain('not-italic');
    const hw = transEl.querySelector('strong[data-glossary-tooltip-headword="true"]');
    expect(hw?.textContent).toBe('光合成');
    expect(transEl.textContent).toBe('光合成: 植物が日光を使って栄養を作る過程。');

    // Empty object translation never renders [object Object]
    const hostEmpty = document.createElement('div');
    document.body.appendChild(hostEmpty);
    const root2 = ReactDOMClient.createRoot(hostEmpty);
    cleanups.push(() => { act(() => root2.unmount()); hostEmpty.remove(); });
    const c2 = window.AlloModules.TextUtilityHelpers.highlightGlossaryTerms(
      'Plants rely on photosynthesis.',
      glossary,
      false,
      false,
      makeTooltipDeps('EmptyLang')
    );
    act(() => root2.render(React.createElement('p', null, c2)));
    const term2 = hostEmpty.querySelector('.allo-glossary-term');
    term2.getBoundingClientRect = () => ({ left: 180, right: 310, top: 100, bottom: 126, width: 130, height: 26 });
    act(() => term2.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    const allTips = Array.from(document.querySelectorAll('[data-glossary-tooltip="true"]'));
    expect(allTips[allTips.length - 1].textContent).not.toContain('[object Object]');
    expect(allTips[allTips.length - 1].querySelector('[data-glossary-tooltip-translation="true"]')).toBeNull();
  });

  it('maintains WCAG >= 4.5:1 contrast and 0 axe violations for portaled tooltip across default, warm, dark, highContrast, app-dark, and app-contrast in Chromium', async () => {
    const tipCss = document.getElementById('allo-text-utility-a11y-css')?.textContent || '';
    expect(tipCss).toContain('[data-glossary-tooltip-headword]');

    const appStylesSrc = readFileSync('app_styles_source.jsx', 'utf8');
    const rtTokenLines = appStylesSrc
      .split(/\r?\n/)
      .filter(line => /^\s*\[data-reading-theme="(?:warm|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
      .join('\n');
    const tipStart = appStylesSrc.indexOf('/* Portaled glossary tooltips follow');
    const tipEnd = appStylesSrc.indexOf('/* Word-help and lookup popups', tipStart);
    const appTooltipCss = appStylesSrc.slice(tipStart, tipEnd);

    const html = `<!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8" />
      <style>
        body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; }
        .bg-white { background-color: #ffffff; }
        .bg-indigo-50 { background-color: #eef2ff; }
        .text-slate-800 { color: #1e293b; }
        .text-slate-700 { color: #334155; }
        .text-indigo-900 { color: #312e81; }
        .text-indigo-800 { color: #3730a3; }
        .border { border: 1px solid #c7d2fe; }
        .border-b { border-bottom: 1px solid #e0e7ff; }
        .border-t { border-top: 1px solid #e0e7ff; }
        .border-s-2 { border-inline-start: 2px solid #c7d2fe; }
        .p-4 { padding: 16px; }
        .block { display: block; }
        .not-italic { font-style: normal; }
        .font-bold { font-weight: 700; }
        ${rtTokenLines}
        ${tipCss}
        ${appTooltipCss}
      </style>
    </head>
    <body>
      <span id="tip" role="tooltip" data-glossary-tooltip="true" class="block p-4 bg-white text-slate-800 border">
        <strong data-glossary-tooltip-title="true" class="block text-indigo-900 border-b">
          Photosynthesis
          <span data-glossary-tooltip-pos="true" class="bg-indigo-50 text-indigo-800 border not-italic">noun</span>
        </strong>
        <span data-glossary-tooltip-body="true" class="block">Process using sunlight and water to make glucose.</span>
        <span data-glossary-tooltip-example="true" class="block border-s-2 text-slate-700">“Photosynthesis happens in green leaves.”</span>
        <span data-glossary-tooltip-translation="true" dir="rtl" class="block border-t not-italic text-indigo-800">
          <strong data-glossary-tooltip-headword="true" class="font-bold not-italic">التمثيل الضوئي</strong>: عملية تستخدم فيها النباتات ضوء الشمس.
        </span>
      </span>
    </body>
    </html>`;

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 900, height: 600 } });
    try {
      await page.setContent(html, { waitUntil: 'load' });
      await page.addScriptTag({ content: axe.source });
      const axeViolations = await page.evaluate(async () => (await window.axe.run(document.getElementById('tip'))).violations);
      expect(axeViolations).toEqual([]);

      const modes = [
        { name: 'default-light', rt: '', app: '' },
        { name: 'rt-warm', rt: 'warm', app: '' },
        { name: 'rt-dark', rt: 'dark', app: '' },
        { name: 'rt-highContrast', rt: 'highContrast', app: '' },
        { name: 'portaled-app-dark', rt: '', app: 'dark' },
        { name: 'portaled-app-contrast', rt: '', app: 'contrast' },
      ];
      for (const mode of modes) {
        await page.evaluate(m => {
          const tip = document.getElementById('tip');
          if (m.rt) tip.setAttribute('data-reading-theme', m.rt);
          else tip.removeAttribute('data-reading-theme');
          if (m.app) tip.setAttribute('data-glossary-app-theme', m.app);
          else tip.removeAttribute('data-glossary-app-theme');
        }, mode);

        const checks = await page.evaluate(helper => {
          eval(helper);
          const sels = [
            '[data-glossary-tooltip-title="true"]',
            '[data-glossary-tooltip-pos="true"]',
            '[data-glossary-tooltip-body="true"]',
            '[data-glossary-tooltip-example="true"]',
            '[data-glossary-tooltip-translation="true"]',
            '[data-glossary-tooltip-headword="true"]',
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

describe('Wave 14B: Live Glossary teacher panels, self-test bar, and image picker themes', () => {
  it('exposes semantic health-check and add-term hooks in rendered GlossaryView', () => {
    const seed = glossaryMediaProps();
    const props = glossaryMediaProps({
      activeView: 'glossary',
      isTeacherMode: true,
      isEditingGlossary: true,
      showHealthCheckPanel: true,
      glossaryHealthCheck: {
        overallScore: 4,
        definitionGradeLevel: 'Grade 5',
        gradeAppropriate: true,
        summary: 'Definitions are clear and grade-appropriate.',
        tierAudit: { tier2: ['analyze'], tier3: ['chlorophyll'], notes: 'Good balance.' },
        coverageGaps: [{ term: 'Stomata', reason: 'Key leaf structure.' }],
        conceptConnections: [{ concept: 'Energy', connectedTerms: ['Photosynthesis', 'Chlorophyll'], note: 'Solar conversion.' }],
      },
      generatedContent: seed.generatedContent,
      filteredGlossaryData: seed.generatedContent.data.map((item, index) => ({ ...item, _originalIdx: index })),
    });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    cleanups.push(() => { act(() => root.unmount()); host.remove(); });
    act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));

    expect(host.querySelector('[data-help-key="glossary_health_check"] [data-hc-toggle="true"]')).not.toBeNull();
    expect(host.querySelector('[data-help-key="glossary_health_check"] [data-hc-badge="true"]')).not.toBeNull();
    expect(host.querySelector('[data-help-key="glossary_health_check"] [data-hc-grade="ok"]')).not.toBeNull();
    expect(host.querySelector('[data-help-key="glossary_health_check"] [data-hc-tier="2"]')).not.toBeNull();
    expect(host.querySelector('[data-help-key="glossary_health_check"] [data-hc-tier="3"]')).not.toBeNull();
    expect(host.querySelectorAll('[data-help-key="glossary_health_check"] [data-hc-card="true"]')).toHaveLength(2);
    expect(host.querySelector('[data-help-key="glossary_add_term"] [data-add-term-style-box="true"]')).not.toBeNull();
    expect(host.querySelector('[data-help-key="glossary_add_term"] [data-add-term-btn="primary"]')).not.toBeNull();
  });

  it('maintains WCAG >= 4.5:1 contrast for Health Check, Add Term, Batch Images, Image Picker, and Self-Test bar across warm, dark, highContrast, .theme-dark, and .theme-contrast in Chromium', async () => {
    const viewStyleText = document.getElementById('allo-glossary-hover-styles')?.textContent || '';
    expect(viewStyleText).toContain('[data-hc-toggle="true"]');
    expect(viewStyleText).toContain('dialog[data-glossary-image-dialog="true"][open] button[aria-pressed="true"]');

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
        .bg-white\\/60 { background-color: rgba(255,255,255,0.6); }
        .bg-white\\/70 { background-color: rgba(255,255,255,0.7); }
        .bg-amber-50 { background-color: #fffbeb; }
        .bg-amber-100 { background-color: #fef3c7; }
        .bg-amber-200\\/60 { background-color: rgba(253,230,138,0.6); }
        .bg-amber-200\\/50 { background-color: rgba(253,230,138,0.5); }
        .bg-emerald-50 { background-color: #ecfdf5; }
        .bg-emerald-100 { background-color: #d1fae5; }
        .bg-blue-100 { background-color: #dbeafe; }
        .bg-purple-100 { background-color: #f3e8ff; }
        .bg-indigo-50\\/60 { background-color: rgba(238,242,255,0.6); }
        .bg-indigo-50\\/80 { background-color: rgba(238,242,255,0.8); }
        .bg-indigo-100 { background-color: #e0e7ff; }
        .bg-indigo-600 { background-color: #4f46e5; }
        .bg-indigo-700 { background-color: #4338ca; }
        .bg-slate-50 { background-color: #f8fafc; }
        .bg-transparent { background-color: transparent; }
        .text-white { color: #ffffff; }
        .text-amber-900 { color: #78350f; }
        .text-amber-800 { color: #92400e; }
        .text-amber-700 { color: #b45309; }
        .text-emerald-950 { color: #022c22; }
        .text-emerald-700 { color: #047857; }
        .text-blue-700 { color: #1d4ed8; }
        .text-purple-700 { color: #7e22ce; }
        .text-indigo-950 { color: #1e1b4b; }
        .text-indigo-900 { color: #312e81; }
        .text-indigo-800 { color: #3730a3; }
        .text-indigo-700 { color: #4338ca; }
        .text-slate-800 { color: #1e293b; }
        .text-slate-700 { color: #334155; }
        .text-slate-600 { color: #475569; }
        .text-red-700 { color: #b91c1c; }
        .min-h-11 { min-height: 44px; }
        dialog[open] { display: block; position: static; border: 1px solid #cbd5e1; padding: 16px; }
        ${viewStyleText}
      </style>
    </head>
    <body>
      <div id="theme-host">
        <div data-glossary-view="true">
          <div data-help-key="glossary_health_check" class="bg-amber-50">
            <button type="button" data-hc-toggle="true" class="bg-transparent min-h-11">
              <span id="glossary-health-check-title" class="text-amber-900">Glossary Health Check</span>
              <span data-hc-badge="true" class="bg-amber-200/60 text-amber-700">4/5 — Grade 5</span>
            </button>
            <button type="button" data-hc-btn="reanalyze" class="bg-amber-200/50 text-amber-700 min-h-11">Re-analyze</button>
            <button type="button" data-hc-btn="dismiss" class="bg-transparent text-amber-700 min-h-11">X</button>
            <div id="glossary-health-check-details">
              <p class="text-amber-800">Definitions match grade level.</p>
              <span data-hc-label="true" class="text-slate-600">Grade Level</span>
              <span data-hc-grade="ok" class="bg-emerald-100 text-emerald-700">Grade 5</span>
              <span data-hc-grade="warn" class="bg-amber-100 text-amber-700">Grade 9</span>
              <span data-hc-tier="2" class="bg-blue-100 text-blue-700">Tier 2: analyze</span>
              <span data-hc-tier="3" class="bg-purple-100 text-purple-700">Tier 3: chlorophyll</span>
              <div data-hc-card="true" class="bg-white/60">
                <span data-hc-concept="true" class="text-indigo-700">Energy</span>
                <span class="text-slate-600">Photosynthesis, Chlorophyll</span>
                <button type="button" data-hc-btn="add" class="bg-indigo-100 text-indigo-800 min-h-11">Add</button>
              </div>
            </div>
          </div>

          <div data-help-key="glossary_add_term" class="bg-white">
            <div data-add-term-style-box="true" class="bg-indigo-50/60">
              <label class="text-indigo-900">Image style</label>
              <select class="bg-white"><option>Use Universal style</option></select>
              <p class="text-slate-600">Applies to new term images.</p>
            </div>
            <input type="text" value="Stomata" class="bg-transparent" />
            <button type="button" data-add-term-btn="primary" class="bg-indigo-600 text-white min-h-11">Add term</button>
            <button type="button" data-add-term-btn="secondary" class="bg-white text-indigo-800 min-h-11">Add as typed</button>
          </div>

          <section data-glossary-batch-images class="bg-indigo-50/60 text-slate-800">
            <button type="button" class="bg-white text-indigo-900 min-h-11">Images for all words</button>
            <p data-glossary-batch-status class="text-slate-800">Working on images: 1 of 3</p>
            <fieldset class="bg-white/70">
              <legend>Edit all images (3)</legend>
              <input type="text" data-glossary-batch-instruction value="Watercolor" class="bg-white text-slate-800" />
              <button type="button" data-glossary-batch-action="edit" class="bg-white text-indigo-900 min-h-11">Apply to all</button>
            </fieldset>
            <div data-glossary-batch-confirm class="bg-amber-50 text-amber-900">
              <p>Replace 3 images?</p>
              <button type="button" data-glossary-batch-confirm-yes class="bg-white text-indigo-900 min-h-11">Replace images</button>
            </div>
          </section>

          <div data-glossary-study-bar class="bg-indigo-50/80">
            <button type="button" data-glossary-study-filter="all" aria-pressed="true" class="bg-indigo-700 text-white min-h-11">All (3)</button>
            <button type="button" data-glossary-study-filter="review" aria-pressed="false" class="bg-white text-indigo-900 min-h-11">Review again (1)</button>
            <span class="text-indigo-950">3 of 3 mastered</span>
            <div data-glossary-study-complete="true" class="bg-emerald-50 text-emerald-950">All 3 words mastered!</div>
          </div>
          <p id="glossary-selection-scope" class="bg-slate-50 text-slate-700">Selection applies to all 3 words.</p>

          <dialog data-glossary-image-dialog="true" open class="bg-white text-slate-800">
            <h2>Change image: Photosynthesis</h2>
            <p class="text-slate-600">Process where plants make food.</p>
            <button type="button" aria-pressed="true" class="bg-white text-slate-700 min-h-11">Offline symbols</button>
            <button type="button" aria-pressed="false" class="bg-white text-slate-700 min-h-11">Find photo</button>
            <input type="search" value="leaf" class="bg-white text-slate-800" />
            <textarea class="bg-white text-slate-800">Green leaf in sunlight</textarea>
            <p role="alert" class="text-red-700">The image could not be loaded.</p>
            <a href="https://globalsymbols.com/symbolsets/mulberry">Mulberry Symbols</a>
          </dialog>
        </div>
      </div>
    </body>
    </html>`;

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1100, height: 1100 } });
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
            '#glossary-health-check-title',
            '[data-hc-badge="true"]',
            '[data-hc-btn="reanalyze"]',
            '[data-hc-btn="dismiss"]',
            '#glossary-health-check-details > p',
            '[data-hc-label="true"]',
            '[data-hc-grade="ok"]',
            '[data-hc-grade="warn"]',
            '[data-hc-tier="2"]',
            '[data-hc-tier="3"]',
            '[data-hc-concept="true"]',
            '[data-hc-btn="add"]',
            '[data-add-term-style-box="true"] label',
            '[data-add-term-style-box="true"] select',
            '[data-help-key="glossary_add_term"] > input',
            '[data-add-term-btn="primary"]',
            '[data-add-term-btn="secondary"]',
            '[data-glossary-batch-images] > button',
            '[data-glossary-batch-status]',
            '[data-glossary-batch-images] legend',
            '[data-glossary-batch-instruction]',
            '[data-glossary-batch-confirm] p',
            '[data-glossary-batch-confirm-yes]',
            '[data-glossary-study-filter="all"]',
            '[data-glossary-study-filter="review"]',
            '[data-glossary-study-bar] > span',
            '[data-glossary-study-complete="true"]',
            '#glossary-selection-scope',
            'dialog[data-glossary-image-dialog="true"] h2',
            'dialog[data-glossary-image-dialog="true"] > p',
            'dialog[data-glossary-image-dialog="true"] button[aria-pressed="true"]',
            'dialog[data-glossary-image-dialog="true"] button[aria-pressed="false"]',
            'dialog[data-glossary-image-dialog="true"] input[type="search"]',
            'dialog[data-glossary-image-dialog="true"] textarea',
            'dialog[data-glossary-image-dialog="true"] [role="alert"]',
            'dialog[data-glossary-image-dialog="true"] a',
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
