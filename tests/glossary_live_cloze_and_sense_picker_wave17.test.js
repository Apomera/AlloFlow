import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { loadAlloModule } from './setup.js';

let browser;
const cleanups = [];

beforeAll(() => {
  global.React = window.React = React;
  window.AlloLanguageContext = React.createContext({ t: k => k });
  window.CheckCircle2 = () => null;
  loadAlloModule('view_cloze_interaction_panel_module.js');
  loadAlloModule('misc_components_module.js');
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

describe('Wave 17A: Live Cloze Word Bank Panel & ClozeInput Blanks', () => {
  it('cleans markdown & extracts structured translation objects with RTL dir="auto" and semantic hooks', () => {
    const { ClozeInteractionPanel } = window.AlloModules.ClozeInteractionPanel;
    const ClozeInput = window.AlloModules.ClozeInput;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    cleanups.push(() => { act(() => root.unmount()); host.remove(); });

    function TestHarness() {
      const [solved, setSolved] = React.useState(false);
      return React.createElement('div', null,
        React.createElement(ClozeInteractionPanel, {
          activeView: 'simplified',
          interactionMode: 'cloze',
          leveledTextLanguage: 'Arabic',
          completedBlankCount: 1,
          latestGlossary: [
            { term: '**Photosynthesis**', translations: { Arabic: { text: '**التمثيل الضوئي**: عملية تستخدم ضوء الشمس.' } } },
            { term: '`Chlorophyll`', translations: { Arabic: { translation: 'الكلوروفيل: صبغة خضراء.' } } },
          ],
          t: k => k,
        }),
        React.createElement(ClozeInput, {
          targetWord: 'Photosynthesis',
          passageWord: 'التمثيل الضوئي',
          acceptedAnswers: ['Photosynthesis', 'التمثيل الضوئي'],
          isSolved: solved,
          onCorrect: () => setSolved(true),
        })
      );
    }

    act(() => root.render(React.createElement(TestHarness)));

    const chips = Array.from(host.querySelectorAll('[data-cloze-bank-chip="true"]'));
    expect(chips.map(c => c.textContent)).toEqual(['التمثيل الضوئي', 'الكلوروفيل']);
    expect(chips[0].getAttribute('dir')).toBe('auto');
    expect(host.querySelector('[data-cloze-close="true"]')).not.toBeNull();

    // Open reset confirmation and verify semantic cancel hook
    act(() => { host.querySelector('[data-cloze-reset]').click(); });
    expect(host.querySelector('[data-cloze-reset-cancel="true"]')).not.toBeNull();

    // Tap first chip and verify ClozeInput reflects armed state, then solves cleanly
    act(() => { chips[0].click(); });
    const blank = host.querySelector('[data-cloze-blank="true"]');
    expect(blank.getAttribute('data-cloze-armed')).toBe('true');
    expect(blank.getAttribute('data-cloze-status')).toBe('neutral');
    expect(blank.querySelector('input').getAttribute('dir')).toBe('auto');

    act(() => { blank.click(); });
    expect(blank.getAttribute('data-cloze-status')).toBe('success');
    expect(blank.querySelector('[data-cloze-check-badge="true"]')).not.toBeNull();
  });

  it('maintains WCAG >= 4.5:1 contrast, 0 axe violations, and distinct active/picked states across warm, dark, highContrast, .theme-dark, and .theme-contrast in Chromium', async () => {
    const panelSrc = readFileSync('view_cloze_interaction_panel_module.js', 'utf8');
    const blankSrc = readFileSync('misc_components_module.js', 'utf8');
    const appStyles = readFileSync('app_styles_source.jsx', 'utf8');
    const rtTokens = appStyles.split(/\r?\n/).filter(l => /^\s*\[data-reading-theme="(?:warm|dark|highContrast)"\]\s*\{.*\}\s*$/.test(l)).join('\n');

    // Extract injected CSS arrays directly from compiled modules
    const extractStyleBlock = (src, id) => {
      const idx = src.indexOf(id);
      const start = indexOfOrThrow(src, '[', { from: idx });
      const end = indexOfOrThrow(src, '].join(', { from: start });
      return new Function('return ' + src.slice(start, end + 1))().join('\n');
    };
    const panelCss = extractStyleBlock(panelSrc, 'allo-cloze-panel-a11y-css');
    const blankCss = extractStyleBlock(blankSrc, 'allo-cloze-blank-theme-css');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 960 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
        body{margin:0;padding:18px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;}
        .theme-dark{background:#0f172a;color:#f8fafc;}
        .theme-contrast{background:#000000;color:#ffff00;}
        ${rtTokens}
        .bg-blue-50{background:#eff6ff;} .bg-blue-100{background:#dbeafe;} .bg-blue-600{background:#2563eb;} .bg-blue-700{background:#1d4ed8;}
        .bg-white{background:#ffffff;} .bg-emerald-50{background:#ecfdf5;} .bg-green-50{background:#f0fdf4;} .bg-red-50{background:#fef2f2;} .bg-indigo-50{background:#eef2ff;}
        .text-white{color:#ffffff;} .text-blue-900{color:#1e3a8a;} .text-blue-800{color:#1e40af;} .text-blue-700{color:#1d4ed8;}
        .text-emerald-800{color:#065f46;} .text-green-800{color:#166534;} .text-green-700{color:#15803d;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;}
        button,input{font:inherit;font-size:13px;padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;}
        ${panelCss}
        ${blankCss}
      </style></head><body><div id="host">
        <div id="passage" style="padding:16px;margin-bottom:16px;">
          <span data-cloze-blank="true" data-cloze-solved="false" data-cloze-status="neutral"><input type="text" value="leaf" aria-label="Neutral blank" class="bg-white" /></span>
          <span data-cloze-blank="true" data-cloze-solved="false" data-cloze-status="neutral" data-cloze-armed="true"><input type="text" value="sunlight" aria-label="Armed blank" class="bg-indigo-50" /></span>
          <span data-cloze-blank="true" data-cloze-solved="false" data-cloze-status="error"><input type="text" value="wrong" aria-label="Error blank" class="bg-red-50" /></span>
          <span data-cloze-blank="true" data-cloze-solved="true" data-cloze-status="success"><input type="text" value="photosynthesis" aria-label="Solved blank" class="bg-green-50 text-green-800" /><span data-cloze-check-badge="true" class="bg-white text-green-700">✓</span><span data-cloze-passage-form="true" class="text-green-700">(fotosíntesis)</span></span>
        </div>
        <div data-cloze-interaction-panel="true" role="region" aria-label="Word Bank" class="bg-blue-50" style="padding:16px;border-radius:12px;border:2px solid #93c5fd;">
          <div>
            <h4 class="text-blue-800">Word Bank</h4>
            <span data-cloze-progress-pill class="bg-emerald-50 text-emerald-800">✓ 1 solved</span>
            <button type="button" data-cloze-dock-toggle="true" aria-pressed="false" class="bg-blue-100 text-blue-800">⬆</button>
            <button type="button" data-cloze-minimize-toggle="true" aria-expanded="true" class="bg-blue-100 text-blue-800">−</button>
            <button type="button" data-cloze-reset aria-expanded="true" class="bg-blue-700 text-white">Reset</button>
            <button type="button" data-cloze-close="true" aria-label="Close" class="bg-blue-100 text-blue-700">✕</button>
          </div>
          <div data-cloze-reset-confirmation class="bg-white" style="padding:10px;margin:8px 0;">
            <p class="text-blue-900">Reset completed answers?</p>
            <button type="button" data-cloze-reset-cancel="true" class="bg-white text-blue-800">Cancel</button>
            <button type="button" data-cloze-reset-confirm class="bg-blue-700 text-white">Clear completed answers</button>
          </div>
          <p data-cloze-reset-status class="text-blue-800">Completed answers cleared.</p>
          <div role="group" data-help-key="cloze_word_bank_language" aria-label="Word bank language">
            <button type="button" aria-pressed="true" class="bg-blue-600 text-white">Arabic</button>
            <button type="button" aria-pressed="false" class="bg-white text-blue-700">English</button>
          </div>
          <div>
            <input type="search" data-cloze-bank-filter value="photo" aria-label="Filter word bank" class="bg-white text-slate-800" />
            <button type="button" data-cloze-bank-filter-clear aria-label="Clear filter" class="text-slate-600">✕</button>
          </div>
          <div>
            <span role="button" tabindex="0" dir="auto" aria-pressed="true" data-cloze-bank-chip="true" class="bg-blue-600 text-white">التمثيل الضوئي</span>
            <span role="button" tabindex="0" dir="auto" aria-pressed="false" data-cloze-bank-chip="true" class="bg-white text-blue-700">الكلوروفيل</span>
          </div>
          <div data-cloze-picked-bar dir="auto" class="bg-white text-blue-900" style="padding:8px;margin-top:8px;">
            <span>Selected: التمثيل الضوئي</span>
            <button type="button" data-cloze-speak-picked aria-pressed="false" class="bg-blue-50 text-blue-800">🔊 Listen</button>
            <button type="button" data-cloze-clear-pick class="bg-white text-slate-700">Clear</button>
          </div>
          <p class="text-blue-700">Drag words into the blanks, or tap a word and then a blank.</p>
        </div>
      </div></body></html>`, { waitUntil: 'load' });
      await page.addScriptTag({ content: axe.source });

      const modes = [
        { name: 'rt-warm', rt: 'warm', cls: '', bodyBg: '#fff1e6' },
        { name: 'rt-dark', rt: 'dark', cls: '', bodyBg: '#1a1a2e' },
        { name: 'rt-highContrast', rt: 'highContrast', cls: '', bodyBg: '#000000' },
        { name: 'theme-dark', rt: '', cls: 'theme-dark', bodyBg: '#0f172a' },
        { name: 'theme-contrast', rt: '', cls: 'theme-contrast', bodyBg: '#000000' },
      ];

      for (const mode of modes) {
        await page.evaluate(m => {
          document.body.style.background = m.bodyBg;
          const host = document.getElementById('host');
          host.className = m.cls;
          if (m.rt) host.setAttribute('data-reading-theme', m.rt);
          else host.removeAttribute('data-reading-theme');
        }, mode);

        const checks = await page.evaluate(helper => {
          eval(helper);
          const sels = [
            '[data-cloze-blank="true"][data-cloze-status="neutral"]:not([data-cloze-armed]) input',
            '[data-cloze-blank="true"][data-cloze-armed="true"] input',
            '[data-cloze-blank="true"][data-cloze-status="error"] input',
            '[data-cloze-blank="true"][data-cloze-status="success"] input',
            '[data-cloze-check-badge="true"]',
            '[data-cloze-passage-form="true"]',
            '[data-cloze-interaction-panel="true"] h4',
            '[data-cloze-progress-pill]',
            '[data-cloze-dock-toggle="true"]',
            '[data-cloze-minimize-toggle="true"]',
            '[data-cloze-reset]',
            '[data-cloze-close="true"]',
            '[data-cloze-reset-confirmation] p',
            '[data-cloze-reset-cancel="true"]',
            '[data-cloze-reset-confirm]',
            '[data-cloze-reset-status]',
            '[data-help-key="cloze_word_bank_language"] button[aria-pressed="true"]',
            '[data-help-key="cloze_word_bank_language"] button[aria-pressed="false"]',
            '[data-cloze-bank-filter]',
            '[data-cloze-bank-filter-clear]',
            '[data-cloze-bank-chip="true"][aria-pressed="true"]',
            '[data-cloze-bank-chip="true"][aria-pressed="false"]',
            '[data-cloze-picked-bar] > span',
            '[data-cloze-speak-picked]',
            '[data-cloze-clear-pick]',
            '[data-cloze-interaction-panel="true"] > p',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const c of checks) {
          expect(c.ratio, `${mode.name} ${c.sel} contrast`).toBeGreaterThanOrEqual(4.5);
        }
        const distinct = await page.evaluate(() => ({
          chipOn: getComputedStyle(document.querySelector('[data-cloze-bank-chip="true"][aria-pressed="true"]')).backgroundColor,
          chipOff: getComputedStyle(document.querySelector('[data-cloze-bank-chip="true"][aria-pressed="false"]')).backgroundColor,
          langOn: getComputedStyle(document.querySelector('[data-help-key="cloze_word_bank_language"] button[aria-pressed="true"]')).backgroundColor,
          langOff: getComputedStyle(document.querySelector('[data-help-key="cloze_word_bank_language"] button[aria-pressed="false"]')).backgroundColor,
        }));
        expect(distinct.chipOn, `${mode.name} picked vs unpicked chip`).not.toBe(distinct.chipOff);
        expect(distinct.langOn, `${mode.name} active vs inactive language toggle`).not.toBe(distinct.langOff);

        const axeViolations = await page.evaluate(async () => {
          const r = await window.axe.run(document.getElementById('host'), { rules: { region: { enabled: false } } });
          return r.violations.map(v => `${v.id}: ${v.help}`);
        });
        expect(axeViolations, `${mode.name} cloze axe violations`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 45_000);
});

describe('Wave 17B: Live Glossary Sense Picker, Self-Test Row Controls, Read-Mode Etymology & Language Pill', () => {
  it('maintains WCAG >= 4.5:1 contrast across warm, dark, highContrast, .theme-dark, and .theme-contrast in Chromium', async () => {
    const viewMod = readFileSync('view_glossary_module.js', 'utf8');
    const viewCss = new Function('return ' + sliceBetween(viewMod, 'var GLOSSARY_HOVER_CSS = [', "].join('\\n');", { file: 'view_glossary_module.js', includeEnd: true }).slice('var GLOSSARY_HOVER_CSS = '.length))();
    const appStyles = readFileSync('app_styles_source.jsx', 'utf8');
    const rtTokens = appStyles.split(/\r?\n/).filter(l => /^\s*\[data-reading-theme="(?:warm|dark|highContrast)"\]\s*\{.*\}\s*$/.test(l)).join('\n');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1120, height: 900 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
        body{margin:0;padding:16px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;}
        .theme-dark{background:#0f172a;color:#f8fafc;}
        .theme-contrast{background:#000000;color:#ffff00;}
        ${rtTokens}
        .bg-white{background:#ffffff;} .bg-indigo-50{background:#eef2ff;} .bg-amber-50{background:#fffbeb;}
        .bg-emerald-50{background:#ecfdf5;} .bg-emerald-700{background:#047857;} .bg-amber-700{background:#b45309;}
        .text-white{color:#ffffff;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;}
        .text-amber-900{color:#78350f;} .text-emerald-900{color:#064e3b;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;}
        button{font:inherit;font-size:13px;padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;}
        ${viewCss}
      </style></head><body><div id="host"><div data-glossary-view="true">
        <div data-glossary-add-language>
          <span data-glossary-language-pill="true" class="bg-white text-indigo-800"><span>Spanish</span><button type="button" data-glossary-remove-language="Spanish" class="bg-transparent text-slate-600">✕</button></span>
        </div>
        <div data-glossary-word-list><table><tbody><tr data-glossary-editing="false"><td data-glossary-definition>
          <button type="button" data-glossary-add-definition="e0" class="bg-indigo-50 text-indigo-900">Add a definition</button>
          <div data-glossary-check-meaning-group>
            <button type="button" data-glossary-check-meaning="e1" aria-expanded="true" class="bg-amber-50 text-amber-900">Check meaning</button>
            <div data-glossary-sense-choices class="bg-white" style="padding:10px;margin-top:6px;">
              <p class="text-slate-700">Choose the meaning this lesson uses.</p>
              <button type="button" data-glossary-sense-choice="0" class="bg-white text-slate-800"><span class="text-slate-700">noun</span> The process plants use to turn sunlight into energy.</button>
            </div>
          </div>
          <div style="margin-top:8px;">
            <button type="button" data-glossary-reveal-term="e2" class="bg-indigo-50 text-indigo-900">Reveal meaning</button>
            <button type="button" data-glossary-reveal-translation="e2" class="bg-indigo-50 text-indigo-900">Reveal Spanish</button>
            <button type="button" data-glossary-mark-got-it="e2" aria-pressed="true" class="bg-emerald-700 text-white">✓ Got it</button>
            <button type="button" data-glossary-mark-got-it="e3" aria-pressed="false" class="bg-emerald-50 text-emerald-900">✓ Got it</button>
            <button type="button" data-glossary-mark-review="e2" aria-pressed="true" class="bg-amber-700 text-white">↺ Review again</button>
            <button type="button" data-glossary-mark-review="e3" aria-pressed="false" class="bg-amber-50 text-amber-900">↺ Review again</button>
            <button type="button" data-glossary-hide-term="e2" class="bg-white text-slate-700">Hide</button>
          </div>
          <details data-glossary-etymology-read="true" open data-help-key="glossary_etymology_info">
            <summary class="text-indigo-700">Word roots</summary>
            <div style="padding-left:12px;border-left:2px solid #c7d2fe;">
              <p class="text-slate-700">From Greek photo (light) + synthesis (putting together).</p>
              <button type="button" data-glossary-etymology-speak="true" class="bg-transparent text-slate-600">🔊</button>
              <button type="button" data-glossary-root-chip="true" class="bg-indigo-50 text-indigo-900"><span>photo</span><span class="text-indigo-700">Greek</span><span class="text-slate-600">= light</span></button>
              <div data-glossary-related-words="true" class="text-slate-600"><span class="text-slate-700">Related words:</span> <span class="text-indigo-800">photon</span></div>
            </div>
          </details>
        </td></tr></tbody></table></div>
      </div></div></body></html>`, { waitUntil: 'load' });

      const modes = [
        { name: 'rt-warm', rt: 'warm', cls: '', bodyBg: '#fff1e6' },
        { name: 'rt-dark', rt: 'dark', cls: '', bodyBg: '#1a1a2e' },
        { name: 'rt-highContrast', rt: 'highContrast', cls: '', bodyBg: '#000000' },
        { name: 'theme-dark', rt: '', cls: 'theme-dark', bodyBg: '#0f172a' },
        { name: 'theme-contrast', rt: '', cls: 'theme-contrast', bodyBg: '#000000' },
      ];

      for (const mode of modes) {
        await page.evaluate(m => {
          document.body.style.background = m.bodyBg;
          const host = document.getElementById('host');
          host.className = m.cls;
          if (m.rt) host.setAttribute('data-reading-theme', m.rt);
          else host.removeAttribute('data-reading-theme');
        }, mode);

        const checks = await page.evaluate(helper => {
          eval(helper);
          const sels = [
            '[data-glossary-language-pill="true"] > span',
            '[data-glossary-remove-language]',
            '[data-glossary-add-definition]',
            '[data-glossary-check-meaning]',
            '[data-glossary-sense-choices] p',
            '[data-glossary-sense-choice]',
            '[data-glossary-sense-choice] span',
            '[data-glossary-reveal-term]',
            '[data-glossary-reveal-translation]',
            '[data-glossary-mark-got-it="e2"]',
            '[data-glossary-mark-got-it="e3"]',
            '[data-glossary-mark-review="e2"]',
            '[data-glossary-mark-review="e3"]',
            '[data-glossary-hide-term]',
            '[data-glossary-etymology-read="true"] summary',
            '[data-glossary-etymology-read="true"] p',
            '[data-glossary-etymology-speak="true"]',
            '[data-glossary-root-chip="true"] span:first-child',
            '[data-glossary-root-chip="true"] span:last-child',
            '[data-glossary-related-words="true"] span:last-child',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const c of checks) {
          expect(c.ratio, `${mode.name} ${c.sel} contrast`).toBeGreaterThanOrEqual(4.5);
        }
      }
    } finally {
      await page.close();
    }
  }, 45_000);
});
