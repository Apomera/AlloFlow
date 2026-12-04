import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');

let browser;
const cleanups = [];

beforeAll(() => {
  global.React = window.React = React;
  loadAlloModule('view_glossary_module.js');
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

describe('Wave 16A: Live Glossary Edit Mode, Flashcard Edit Drawer, Undo Toast & Empty State', () => {
  it('exposes semantic edit-mode hooks in rendered GlossaryView', () => {
    const seed = glossaryMediaProps();
    const entry = {
      ...seed.generatedContent.data[0],
      term: 'Photosynthesis',
      def: 'Process plants use to make food.',
      image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      syllables: ['pho', 'to', 'syn', 'the', 'sis'],
      stressedSyllable: 2,
      phoneticSpelling: 'foh-toh-SIN-thuh-sis',
      etymology: 'From Greek photo (light) + synthesis (putting together).',
      roots: [{ root: 'photo', lang: 'Greek', meaning: 'light', related: ['photon'] }],
    };
    const props = glossaryMediaProps({
      activeView: 'glossary',
      isTeacherMode: true,
      isEditingGlossary: true,
      includeEtymology: true,
      handleGenerateTermExampleSentence: () => {},
      handleGenerateTermEtymology: () => {},
      generatedContent: { ...seed.generatedContent, data: [entry] },
      filteredGlossaryData: [{ ...entry, _originalIdx: 0 }],
    });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    cleanups.push(() => { act(() => root.unmount()); host.remove(); });
    act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));

    expect(host.querySelector('[data-glossary-delete-term="true"]')).not.toBeNull();
    expect(host.querySelector('[data-glossary-image-edit-input="true"]')).not.toBeNull();
    expect(host.querySelector('[data-glossary-image-edit-apply="true"]')).not.toBeNull();
    expect(host.querySelector('[data-glossary-image-edit-note="true"]')).not.toBeNull();
    expect(host.querySelector('[data-glossary-custom-badge="true"]')).not.toBeNull();
    expect(host.querySelector('[data-glossary-generate-etymology="true"]')).not.toBeNull();
  });

  it('maintains WCAG >= 4.5:1 contrast and active stress-button distinction across warm, dark, highContrast, .theme-dark, and .theme-contrast in Chromium', async () => {
    const viewMod = readFileSync('view_glossary_module.js', 'utf8');
    const startIdx = viewMod.indexOf('var GLOSSARY_HOVER_CSS = [');
    const endIdx = viewMod.indexOf("].join('\\n');", startIdx);
    const viewCss = new Function('return ' + viewMod.slice(startIdx + 'var GLOSSARY_HOVER_CSS = '.length, endIdx + "].join('\\n')".length))();
    const appStyles = readFileSync('app_styles_source.jsx', 'utf8');
    const rtTokens = appStyles.split(/\r?\n/).filter(l => /^\s*\[data-reading-theme="(?:warm|dark|highContrast)"\]\s*\{.*\}\s*$/.test(l)).join('\n');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 1100 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
        body{margin:0;padding:16px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;}
        .theme-dark{background:#0f172a;color:#f8fafc;}
        .theme-contrast{background:#000000;color:#ffff00;}
        ${rtTokens}
        .bg-white{background:#ffffff;} .bg-slate-50{background:#f8fafc;} .bg-slate-100{background:#f1f5f9;}
        .bg-indigo-50\\/40{background:rgba(238,242,255,0.4);} .bg-indigo-700{background:#4338ca;}
        .bg-blue-700{background:#1d4ed8;} .bg-red-50{background:#fef2f2;} .bg-amber-50{background:#fffbeb;}
        .bg-emerald-100{background:#d1fae5;} .bg-emerald-700{background:#047857;} .bg-yellow-400{background:#facc15;}
        .text-white{color:#ffffff;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;}
        .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-blue-700{color:#1d4ed8;}
        .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-red-800{color:#991b1b;}
        .text-red-700{color:#b91c1c;} .text-amber-900{color:#78350f;} .text-emerald-900{color:#064e3b;}
        .text-yellow-900{color:#713f12;}
        button,input,textarea,select{font:inherit;font-size:13px;padding:6px 10px;border-radius:6px;border:1px solid #cbd5e1;}
        ${viewCss}
      </style></head><body><div id="host"><div data-glossary-view="true">
        <p id="glossary-selection-scope" class="bg-slate-50 text-slate-700">Selection applies to all 3 words.</p>
        <p id="glossary-reorder-help" class="bg-amber-50 text-amber-900">Clear search to reorder words.</p>
        <div data-glossary-word-list>
          <table>
            <thead data-glossary-thead-visible="true"><tr><th data-glossary-selection><span class="text-slate-600">All terms</span></th></tr></thead>
            <tbody>
              <tr data-glossary-editing="true">
                <td data-glossary-term>
                  <select data-help-key="glossary_edit_tier" class="bg-slate-50 text-slate-600"><option>Academic</option></select>
                  <select data-glossary-edit-pos class="bg-white text-slate-700"><option>noun</option></select>
                  <input type="text" data-glossary-edit-emoji value="🌿" class="bg-white" />
                  <textarea class="bg-white">Photosynthesis</textarea>
                  <button type="button" data-glossary-delete-term="true" class="bg-red-50 text-red-800">Delete</button>
                  <button type="button" data-glossary-move="up" class="text-slate-600">↑</button>
                  <button type="button" data-help-key="glossary_remove_words" class="bg-red-50 text-red-800">Remove words</button>
                  <input type="text" data-glossary-image-edit-input="true" value="brighter sky" />
                  <button type="button" data-glossary-image-edit-apply="true" class="bg-yellow-400 text-yellow-900">Apply</button>
                  <span data-glossary-image-edit-note="true" class="text-slate-600">Image editing active</span>
                  <div data-glossary-image-controls="true">
                    <div><button type="button" class="bg-white text-slate-700">Change image</button></div>
                    <p role="status" class="text-slate-700">Image ready.</p>
                    <p role="alert" class="text-red-700">Image upload failed.</p>
                  </div>
                  <details data-glossary-pronunciation-editor open class="bg-slate-50">
                    <summary class="text-slate-700">Pronunciation &amp; syllables <span data-glossary-custom-badge="true" class="bg-emerald-100 text-emerald-900">Edited</span></summary>
                    <input type="text" data-glossary-edit-syllables value="pho·to·syn·the·sis" class="bg-white text-slate-800" />
                    <div data-glossary-stress-picker>
                      <button type="button" data-glossary-stress-btn="0" aria-pressed="false" class="bg-white text-slate-700">pho</button>
                      <button type="button" data-glossary-stress-btn="2" aria-pressed="true" class="bg-emerald-700 text-white">syn</button>
                    </div>
                    <input type="text" data-glossary-edit-phonetic value="foh-toh-SIN-thuh-sis" class="bg-white text-slate-800" />
                    <input type="text" data-glossary-edit-ipa value="/ˌfoʊ.toʊˈsɪn.θə.sɪs/" class="bg-white text-slate-800" />
                    <button type="button" data-glossary-reset-pronunciation class="bg-white text-slate-700">Reset to automatic</button>
                  </details>
                </td>
                <td data-glossary-definition>
                  <label class="text-slate-600">Example sentence</label>
                  <button type="button" data-glossary-generate-example="e1" class="bg-transparent text-indigo-700">Generate</button>
                  <textarea data-glossary-edit-example class="bg-white">Plants perform photosynthesis.</textarea>
                  <textarea data-glossary-edit-context class="bg-white">Leaves absorb light.</textarea>
                  <details data-glossary-etymology-editor open class="bg-indigo-50/40">
                    <summary class="text-indigo-800">Word roots</summary>
                    <button type="button" data-glossary-generate-etymology="true" class="bg-transparent text-indigo-700">Find word roots</button>
                    <textarea data-glossary-edit-etymology class="bg-white text-slate-800">Greek photo + synthesis</textarea>
                    <button type="button" data-glossary-add-root class="bg-white text-indigo-800">+ Add root</button>
                    <div data-glossary-root-row="0" class="bg-white">
                      <input type="text" data-glossary-root-field="root" value="photo" class="text-slate-800" />
                      <button type="button" data-glossary-remove-root="0" class="bg-red-50 text-red-700">✕</button>
                    </div>
                  </details>
                </td>
                <td data-glossary-translation>
                  <textarea class="bg-white">Fotosíntesis: proceso vegetal.</textarea>
                  <div data-glossary-translation-status="outdated">
                    <span class="bg-amber-50 text-amber-900">May be out of date</span>
                    <p class="text-red-700">Translation service busy.</p>
                  </div>
                  <button type="button" data-glossary-retry-translation="Spanish" class="text-indigo-700">↻</button>
                  <label class="text-indigo-800">Word roots (Spanish)</label>
                  <textarea data-glossary-edit-etymology-lang="Spanish" class="bg-white text-slate-800">Del griego photo.</textarea>
                </td>
              </tr>
              <tr><td><div data-glossary-empty-state="true"><span class="text-slate-800">No matching terms.</span><button type="button" class="bg-blue-700 text-white">Show all terms</button></div></td></tr>
            </tbody>
          </table>
        </div>
        <div data-glossary-undo class="bg-white text-slate-900">
          <p>Deleted Photosynthesis</p>
          <button type="button" data-glossary-undo-action class="bg-indigo-700 text-white">Undo</button>
          <button type="button" data-glossary-undo-dismiss="true" class="bg-transparent text-slate-600">✕</button>
        </div>
        <div data-glossary-flashcard-dialog="true">
          <aside id="flashcard-edit-drawer" role="dialog" class="bg-white text-slate-800">
            <p data-drawer-kicker="true" class="text-blue-700">Edit</p>
            <h3 id="flashcard-edit-title" class="text-slate-900">Edit term</h3>
            <button type="button" data-drawer-close="true" class="bg-transparent text-slate-600">✕</button>
            <label><span class="text-slate-600">Term</span><textarea>Photosynthesis</textarea></label>
            <select data-glossary-drawer-pos class="bg-white"><option>noun</option></select>
            <button type="button" data-drawer-done="true" class="bg-blue-700 text-white">Done</button>
            <button type="button" data-drawer-open-glossary="true" class="bg-slate-100 text-slate-800">Show in glossary</button>
          </aside>
        </div>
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
            '#glossary-selection-scope',
            '#glossary-reorder-help',
            'thead th[data-glossary-selection] span',
            '[data-help-key="glossary_edit_tier"]',
            '[data-glossary-edit-pos]',
            '[data-glossary-edit-emoji]',
            'td[data-glossary-term] textarea',
            '[data-glossary-delete-term="true"]',
            '[data-glossary-move="up"]',
            '[data-help-key="glossary_remove_words"]',
            '[data-glossary-image-edit-input="true"]',
            '[data-glossary-image-edit-apply="true"]',
            '[data-glossary-image-edit-note="true"]',
            '[data-glossary-image-controls="true"] > div button',
            '[data-glossary-image-controls="true"] > [role="status"]',
            '[data-glossary-image-controls="true"] > [role="alert"]',
            '[data-glossary-pronunciation-editor] summary',
            '[data-glossary-custom-badge="true"]',
            '[data-glossary-edit-syllables]',
            '[data-glossary-stress-btn="0"]',
            '[data-glossary-stress-btn="2"]',
            '[data-glossary-edit-phonetic]',
            '[data-glossary-edit-ipa]',
            '[data-glossary-reset-pronunciation]',
            'td[data-glossary-definition] label',
            '[data-glossary-generate-example]',
            '[data-glossary-edit-example]',
            '[data-glossary-etymology-editor] summary',
            '[data-glossary-generate-etymology="true"]',
            '[data-glossary-edit-etymology]',
            '[data-glossary-add-root]',
            '[data-glossary-root-field="root"]',
            '[data-glossary-remove-root="0"]',
            '[data-glossary-translation-status] > span',
            '[data-glossary-translation-status] > p',
            '[data-glossary-retry-translation]',
            '[data-glossary-edit-etymology-lang]',
            '[data-glossary-empty-state="true"] span',
            '[data-glossary-empty-state="true"] button',
            '[data-glossary-undo] > p',
            '[data-glossary-undo-action]',
            '[data-glossary-undo-dismiss="true"]',
            '#flashcard-edit-drawer [data-drawer-kicker="true"]',
            '#flashcard-edit-title',
            '#flashcard-edit-drawer [data-drawer-close="true"]',
            '#flashcard-edit-drawer textarea',
            '#flashcard-edit-drawer [data-glossary-drawer-pos]',
            '#flashcard-edit-drawer [data-drawer-done="true"]',
            '#flashcard-edit-drawer [data-drawer-open-glossary="true"]',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const c of checks) {
          expect(c.ratio, `${mode.name} ${c.sel} contrast`).toBeGreaterThanOrEqual(4.5);
        }
        const stressDistinct = await page.evaluate(() => ({
          inactiveBg: getComputedStyle(document.querySelector('[data-glossary-stress-btn="0"]')).backgroundColor,
          activeBg: getComputedStyle(document.querySelector('[data-glossary-stress-btn="2"]')).backgroundColor,
        }));
        expect(stressDistinct.activeBg, `${mode.name} stressed vs unstressed syllable button`).not.toBe(stressDistinct.inactiveBg);
      }
    } finally {
      await page.close();
    }
  }, 45_000);
});

describe('Wave 16B: Portaled Glossary Export Dialogs (.agx-dialog) theme inheritance & bilingual Quizlet preview', () => {
  it('propagates wrapper .theme-dark, .theme-contrast, and descendant [data-reading-theme="warm"] onto body-portaled modals with >= 4.5:1 contrast, 0 axe violations, and bold upright RTL/CJK headwords', async () => {
    const exportMod = readFileSync('export_module.js', 'utf8');
    const appStyles = readFileSync('app_styles_source.jsx', 'utf8');
    const rtTokens = appStyles.split(/\r?\n/).filter(l => /^\s*\[data-reading-theme="(?:warm|dark|highContrast)"\]\s*\{.*\}\s*$/.test(l)).join('\n');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1120, height: 860 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
        body{margin:0;padding:16px;font-family:system-ui,-apple-system,sans-serif;}
        ${rtTokens}
      </style></head><body><div id="app-shell"><div id="rt-shell"><div data-glossary-view="true"><button id="open-btn" type="button">Export word list</button></div></div></div></body></html>`, { waitUntil: 'load' });
      await page.addScriptTag({ content: exportMod });
      await page.evaluate(() => {
        window.__gxApi = window.AlloModules.createExport({
          liveRef: {
            current: {
              generatedContent: {
                type: 'glossary',
                title: 'Plant Biology',
                data: [
                  {
                    term: 'Photosynthesis',
                    def: 'Plants use light energy to make food.',
                    tier: 'Academic',
                    translations: {
                      Arabic: 'التمثيل الضوئي: عملية تستخدم فيها النباتات ضوء الشمس.',
                      Chinese: '光合作用：植物利用阳光制造食物的过程。',
                    },
                  },
                  {
                    term: 'Chlorophyll',
                    def: 'Green pigment in plant leaves.',
                    tier: 'Domain-Specific',
                    translations: {
                      Arabic: 'الكلوروفيل: صبغة خضراء في أوراق النبات.',
                    },
                  },
                ],
              },
              t: k => k,
              addToast: () => {},
            },
          },
          escapeXml: String,
        });
      });

      const wrapperModes = [
        { name: 'wrapper-theme-dark', appCls: 'theme-dark', rt: '', expectedAttr: 'data-agx-app-theme', expectedVal: 'dark' },
        { name: 'wrapper-theme-contrast', appCls: 'theme-contrast', rt: '', expectedAttr: 'data-agx-app-theme', expectedVal: 'contrast' },
        { name: 'wrapper-rt-warm', appCls: '', rt: 'warm', expectedAttr: 'data-reading-theme', expectedVal: 'warm' },
        { name: 'wrapper-dark-plus-rt-warm', appCls: 'theme-dark', rt: 'warm', expectedAttr: 'data-reading-theme', expectedVal: 'warm' },
      ];

      for (const wm of wrapperModes) {
        await page.evaluate(m => {
          document.querySelectorAll('.agx-overlay').forEach(n => n.remove());
          const app = document.getElementById('app-shell');
          const rt = document.getElementById('rt-shell');
          app.className = m.appCls;
          if (m.rt) rt.setAttribute('data-reading-theme', m.rt);
          else rt.removeAttribute('data-reading-theme');
          window.__gxApi.handleExportGlossaryFile('chooser', { opener: document.getElementById('open-btn') });
        }, wm);

        const attrState = await page.evaluate(m => {
          const ov = document.querySelector('.agx-overlay');
          return {
            actual: ov?.getAttribute(m.expectedAttr),
            appTheme: ov?.getAttribute('data-agx-app-theme'),
          };
        }, wm);
        expect(attrState.actual, `${wm.name} overlay attribute`).toBe(wm.expectedVal);
        if (wm.name === 'wrapper-dark-plus-rt-warm') {
          expect(attrState.appTheme).toBeNull();
        }

        // Verify chooser contrast + 0 axe violations
        const chooserChecks = await page.evaluate(helper => {
          eval(helper);
          const sels = [
            '.agx-dialog h2',
            '.agx-format[data-selected="true"]',
            '.agx-format[data-selected="false"]',
            '.agx-label',
            '.agx-dialog select',
            '.agx-note',
            '.agx-preview',
            '.agx-btn-primary',
            '.agx-btn:not(.agx-btn-primary)',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
          });
        }, CONTRAST_HELPER_SOURCE);
        for (const c of chooserChecks) {
          expect(c.ratio, `${wm.name} chooser ${c.sel}`).toBeGreaterThanOrEqual(4.5);
        }

        await page.addScriptTag({ content: axe.source });
        const axeChooser = await page.evaluate(async () => {
          const r = await window.axe.run(document.querySelector('.agx-overlay'), { rules: { region: { enabled: false } } });
          return r.violations.map(v => `${v.id}: ${v.help}`);
        });
        expect(axeChooser, `${wm.name} chooser axe violations`).toEqual([]);

        // Switch to Quizlet with Arabic back to verify bold upright RTL headword + contrast
        await page.locator('.agx-dialog input[value="quizlet"]').check();
        await page.locator('.agx-dialog select[data-agx-back]').selectOption('Arabic');
        await page.locator('.agx-btn-primary').click();

        const quizletInfo = await page.evaluate(helper => {
          eval(helper);
          const dd = document.querySelector('.agx-sample dd');
          const hw = dd?.querySelector('strong.agx-sample-headword');
          const rawDetails = document.querySelector('.agx-raw');
          if (rawDetails) rawDetails.open = true;
          const sels = [
            '.agx-dialog h2',
            '.agx-note',
            '.agx-status',
            '.agx-sample dt',
            '.agx-sample dd',
            '.agx-sample-headword',
            '.agx-raw summary',
            '.agx-raw textarea',
            '.agx-btn-primary',
            '.agx-btn:not(.agx-btn-primary)',
          ];
          return {
            dir: dd?.getAttribute('dir'),
            fullText: dd?.textContent,
            headword: hw?.textContent,
            fontStyle: hw ? getComputedStyle(hw).fontStyle : '',
            ratios: sels.map(sel => {
              const el = document.querySelector(sel);
              return { sel, ratio: el ? Number(contrastRatio(el).toFixed(2)) : null };
            }),
          };
        }, CONTRAST_HELPER_SOURCE);
        expect(quizletInfo.dir).toBe('rtl');
        expect(quizletInfo.headword).toBe('التمثيل الضوئي');
        expect(quizletInfo.fullText).toBe('التمثيل الضوئي: عملية تستخدم فيها النباتات ضوء الشمس.');
        expect(quizletInfo.fontStyle).toBe('normal');
        for (const r of quizletInfo.ratios) {
          expect(r.ratio, `${wm.name} quizlet ${r.sel}`).toBeGreaterThanOrEqual(4.5);
        }
      }

      // Also verify CJK full-width colon headword split in Quizlet preview
      await page.evaluate(() => {
        document.querySelectorAll('.agx-overlay').forEach(n => n.remove());
        window.__gxApi.handleExportGlossaryFile('quizlet', { back: 'Chinese', opener: document.getElementById('open-btn') });
      });
      const cjkInfo = await page.evaluate(() => {
        const dd = document.querySelector('.agx-sample dd');
        return {
          headword: dd?.querySelector('strong.agx-sample-headword')?.textContent,
          fullText: dd?.textContent,
        };
      });
      expect(cjkInfo.headword).toBe('光合作用');
      expect(cjkInfo.fullText).toBe('光合作用：植物利用阳光制造食物的过程。');
    } finally {
      await page.close();
    }
  }, 60_000);
});
