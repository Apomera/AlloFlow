import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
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
  window.BookOpen = () => null;
  window.Play = () => null;
  window.Volume2 = () => null;
  window.RefreshCw = () => null;
  window.ImageIcon = () => null;
  window.ChevronLeft = () => null;
  window.ChevronDown = () => null;
  window.Sparkles = () => null;
  window.Ban = () => null;
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.WordSoundsReadiness = {
    identity: () => 'test-pack',
    check: async () => ({ complete: true }),
  };
  loadAlloModule('view_word_sounds_preview_module.js');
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

const RT_TOKENS = readFileSync('app_styles_source.jsx', 'utf8')
  .split('\n')
  .filter(line => /^\s*\[data-reading-theme="(?:warm|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
  .join('\n');

const TAILWIND_PREVIEW_SHIM = `
  body{margin:0;padding:18px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffff00;}
  ${RT_TOKENS}
  .space-y-6>*+*{margin-top:1.5rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-1>*+*{margin-top:.25rem;}
  .p-6{padding:1.5rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .px-6{padding-left:1.5rem;padding-right:1.5rem;} .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mt-5{margin-top:1.25rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2\\.5{margin-top:.625rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;}
  .rounded-3xl{border-radius:1.5rem;} .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-dashed{border-style:dashed;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;} .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .justify-center{justify-content:center;} .justify-between{justify-content:space-between;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;} .flex-1{flex:1;} .shrink-0{flex-shrink:0;} .min-w-0{min-width:0;} .min-h-14{min-height:3.5rem;} .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;}
  .grid-cols-1{grid-template-columns:repeat(2,minmax(0,1fr));}
  .text-center{text-align:center;} .text-start{text-align:start;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .text-\\[11px\\]{font-size:11px;} .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;}
  .bg-gradient-to-br{background-image:linear-gradient(to bottom right,#f5f3ff,#eef2ff);}
  .bg-gradient-to-r.from-pink-700{background-image:linear-gradient(to right,#be185d,#6d28d9);}
  .bg-gradient-to-r.from-green-700{background-image:linear-gradient(to right,#15803d,#047857);}
  .bg-white{background-color:#ffffff;} .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-800{background-color:#1e293b;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-700{background-color:#6d28d9;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-600{background-color:#4f46e5;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-green-100{background-color:#dcfce7;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-700{background-color:#b45309;} .bg-yellow-100{background-color:#fef9c3;}
  .bg-orange-50{background-color:#fff7ed;} .bg-pink-50\\/50{background-color:rgba(253,242,248,.5);} .bg-pink-100{background-color:#fce7f3;} .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;}
  .text-white{color:#ffffff;} .text-white\\/95{color:rgba(255,255,255,.95);} .text-white\\/90{color:rgba(255,255,255,.9);}
  .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-400{color:#94a3b8;}
  .text-violet-950{color:#2e1065;} .text-violet-900{color:#4c1d95;} .text-violet-800{color:#5b21b6;} .text-violet-700{color:#6d28d9;} .text-violet-600{color:#7c3aed;}
  .text-indigo-900{color:#312e81;} .text-indigo-700{color:#4338ca;} .text-indigo-100{color:#e0e7ff;}
  .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-yellow-900{color:#713f12;}
  .text-orange-700{color:#c2410c;} .text-pink-800{color:#9d174d;} .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;}
  .border-violet-200{border-color:#ddd6fe;} .border-violet-300{border-color:#c4b5fd;} .border-indigo-300{border-color:#a5b4fc;} .border-emerald-300{border-color:#6ee7b7;} .border-amber-300{border-color:#fcd34d;} .border-amber-400{border-color:#fbbf24;} .border-slate-100{border-color:#f1f5f9;} .border-slate-200{border-color:#e2e8f0;} .border-slate-300{border-color:#cbd5e1;} .border-pink-300{border-color:#f9a8d4;} .border-red-200{border-color:#fecaca;} .border-red-300{border-color:#fca5a5;} .border-orange-200{border-color:#fed7aa;}
  button,input,select,textarea{font:inherit;}
`;

describe('Wave 18A: Word Practice Presenter Dialog Shell theme parity & card isolation', () => {
  it('mirrors app & reading themes onto portaled .awp-overlay, passes contrast >= 4.5:1 & 0 axe violations across all 5 themes, preserves styleCardSurface isolation, and unsubscribes cleanly on close', async () => {
    const bundle = readFileSync('word_practice_module.js', 'utf8');
    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 960 }, reducedMotion: 'reduce' });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${RT_TOKENS}</style></head><body><main><h1>Host Workspace</h1></main></body></html>`, { waitUntil: 'load' });
      await page.addScriptTag({ content: bundle });
      await page.addScriptTag({ content: axe.source });

      const modes = [
        { name: 'rt-warm', appClass: '', readingTheme: 'warm', expectedCardBg: 'rgb(255, 241, 230)' },
        { name: 'rt-dark', appClass: '', readingTheme: 'dark', expectedCardBg: 'rgb(26, 26, 46)' },
        { name: 'rt-highContrast', appClass: '', readingTheme: 'highContrast', expectedCardBg: 'rgb(0, 0, 0)' },
        { name: 'theme-dark', appClass: 'theme-dark', readingTheme: 'default', expectedCardBg: 'rgb(255, 255, 255)' },
        { name: 'theme-contrast', appClass: 'theme-contrast', readingTheme: 'default', expectedCardBg: 'rgb(255, 255, 255)' },
      ];

      for (const mode of modes) {
        const result = await page.evaluate(({ mode, helper }) => {
          eval(helper);
          document.documentElement.className = mode.appClass;
          if (mode.readingTheme && mode.readingTheme !== 'default') {
            document.documentElement.setAttribute('data-reading-theme', mode.readingTheme);
          } else {
            document.documentElement.removeAttribute('data-reading-theme');
          }
          const state = { readingTheme: mode.readingTheme };
          const listeners = new Set();
          window.__alloReadingSettings = {
            get: () => state,
            set(patch) { Object.assign(state, patch); listeners.forEach(fn => fn(state)); },
            subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
          };
          const ctrl = window.AlloModules.WordPractice.open({
            title: 'Photosynthesis Routine',
            words: [
              { word: 'Photosynthesis', definition: 'Plants convert sunlight into energy.', translations: { Spanish: 'Fotosíntesis' } },
              { word: 'Chlorophyll', definition: 'Green pigment in plant cells.' },
            ],
            options: { mode: 'vocabulary', shuffle: false, cardTheme: 'paper' },
          });

          const overlay = document.querySelector('.awp-overlay');
          const dialog = document.querySelector('.awp-dialog');
          const cardPreview = document.querySelector('.awp-card-preview');
          const selectors = [
            '.awp-head h1',
            '.awp-note',
            '.awp-dialog input[type=text], .awp-dialog input:not([type])',
            '.awp-dialog textarea',
            '.awp-dialog select',
            '.awp-head button',
            '.awp-delivery button.awp-primary',
            '.awp-plan-count',
            '.awp-audio-mode',
            '.awp-print-sheets > summary',
            '.awp-picture-manager > summary',
            '.awp-appearance > legend',
          ];
          const contrasts = selectors.map(sel => {
            const el = dialog.querySelector(sel);
            return { sel, exists: !!el, ratio: el ? contrastRatio(el) : null, fg: el ? getComputedStyle(el).color : null, bg: el ? effectiveBg(el) : null };
          });
          const snapshot = {
            appThemeAttr: overlay.dataset.awpAppTheme || '',
            shellThemeAttr: overlay.dataset.awpShellTheme || '',
            dialogBg: getComputedStyle(dialog).backgroundColor,
            cardPreviewBg: getComputedStyle(cardPreview).backgroundColor,
            listenersOpen: listeners.size,
            contrasts,
          };
          // Live switch check on rt-warm -> rt-highContrast
          let switchedShellTheme = '';
          if (mode.name === 'rt-warm') {
            window.__alloReadingSettings.set({ readingTheme: 'highContrast' });
            switchedShellTheme = overlay.dataset.awpShellTheme || '';
            window.__alloReadingSettings.set({ readingTheme: 'warm' });
          }
          // Verify cardTheme="cream" isolation in theme-dark
          let creamCardBg = '';
          if (mode.name === 'theme-dark') {
            const themeSelect = dialog.querySelector('select[id$="cardTheme"]');
            if (themeSelect) {
              themeSelect.value = 'cream';
              themeSelect.dispatchEvent(new Event('change', { bubbles: true }));
              creamCardBg = getComputedStyle(cardPreview).backgroundColor;
            }
          }
          window.__wave18Close = () => { ctrl.close(); return listeners.size; };
          return { ...snapshot, switchedShellTheme, creamCardBg };
        }, { mode, helper: CONTRAST_HELPER_SOURCE });

        expect(result.cardPreviewBg, `${mode.name} card preview isolation`).toBe(mode.expectedCardBg);
        if (mode.name === 'rt-warm') expect(result.switchedShellTheme).toBe('highContrast');
        if (mode.name === 'theme-dark') {
          expect(result.appThemeAttr).toBe('dark');
          expect(result.dialogBg).toBe('rgb(15, 23, 42)');
          expect(result.creamCardBg).toBe('rgb(255, 248, 232)');
        }
        if (mode.name === 'theme-contrast') {
          expect(result.appThemeAttr).toBe('contrast');
          expect(result.dialogBg).toBe('rgb(0, 0, 0)');
        }
        for (const c of result.contrasts) {
          expect(c.exists, `${mode.name} missing ${c.sel}`).toBe(true);
          expect(c.ratio, `${mode.name} low contrast on ${c.sel} (${c.fg} on ${JSON.stringify(c.bg)})`).toBeGreaterThanOrEqual(4.5);
        }

        const axeRes = await page.evaluate(async () => await window.axe.run('.awp-dialog', { rules: { 'color-contrast': { enabled: true }, region: { enabled: false } } }));
        expect(axeRes.violations, `${mode.name} axe violations: ${JSON.stringify(axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.html) })))}`).toEqual([]);

        const listenersAfterClose = await page.evaluate(() => window.__wave18Close());
        expect(listenersAfterClose, `${mode.name} leaked reading listener on close`).toBe(0);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});

describe('Wave 18B: Word Sounds Preview Card & Review Panel theme parity', () => {
  it('mounts WordSoundsPreviewView with Wave 18 semantic hooks and passes contrast >= 4.5:1 & 0 axe violations across all 5 themes', async () => {
    const WordSoundsPreviewView = window.AlloModules.WordSoundsPreviewView;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    cleanups.push(() => { act(() => root.unmount()); host.remove(); });

    window.speechSynthesis = { speak: () => {}, cancel: () => {} };
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };

    act(() => {
      root.render(React.createElement(WordSoundsPreviewView, {
        isTeacherMode: true,
        generatedContent: {
          id: 'ws-1',
          title: 'Short-A CVC Phonics',
          configSummary: 'Grade 1 · Phonemic Awareness · 4 words',
          data: [
            { targetWord: 'cat', phonemes: ['k', 'æ', 't'] },
            { targetWord: 'map', phonemes: ['m', 'æ', 'p'] },
            { targetWord: 'star', phonemes: ['s', 't', 'ɑr'] },
            { targetWord: 'ship', phonemes: ['ʃ', 'ɪ', 'p'] },
          ],
        },
        wsActivitySequence: ['counting', 'rhyming', 'blending'],
        wordSoundsAudioCoverage: {
          complete: false,
          ready: 2,
          total: 4,
          embedded: 2,
          online: 1,
          deviceOnly: 1,
          missingLabels: ['star', 'ship'],
        },
        setWordSoundsActivity: () => {},
        setIsWordSoundsMode: () => {},
        setWordSoundsAutoReview: () => {},
        t: k => k,
      }));
    });

    // Open preview words details and press first word chip to exercise aria-pressed="true"
    const details = host.querySelector('[data-ws-preview-words="true"]');
    expect(details).toBeTruthy();
    details.setAttribute('open', '');
    const firstWordBtn = host.querySelector('button[data-ws-preview-word="0"]');
    if (firstWordBtn) {
      act(() => { firstWordBtn.click(); });
    }
    expect(host.querySelector('[data-ws-preview-hero="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-preview-teacher-btn="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-preview-student-btn="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-preview-actions-card="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-preview-readiness="true"]')?.getAttribute('data-ws-readiness-status')).toBe('warn');

    const previewHtml = host.innerHTML;
    const previewCss = document.getElementById('allo-word-sounds-preview-a11y-css')?.textContent || '';
    expect(previewCss).toContain('[data-ws-preview-hero="true"]');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1100, height: 960 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${TAILWIND_PREVIEW_SHIM}\n${previewCss}</style></head><body><main id="host">${previewHtml}</main></body></html>`, { waitUntil: 'load' });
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
          const el = document.getElementById('host');
          el.className = m.cls;
          if (m.rt) el.setAttribute('data-reading-theme', m.rt);
          else el.removeAttribute('data-reading-theme');
        }, mode);

        const checks = await page.evaluate(helper => {
          eval(helper);
          const sels = [
            '[data-ws-preview-hero="true"] h3',
            '[data-ws-preview-sequence="true"] > span',
            '[data-ws-preview-teacher-btn="true"]',
            '[data-ws-preview-teacher-btn="true"] .text-violet-600',
            '[data-ws-preview-student-btn="true"]',
            '[data-ws-preview-student-btn="true"] .text-indigo-100',
            '[data-ws-preview-words="true"] > summary',
            '[data-ws-preview-word="0"]',
            '[data-ws-preview-word="1"]',
            '[data-ws-preview-present-btn="true"]',
            '[data-ws-worksheet-btn="true"]',
            '[data-testid="word-sounds-send-packet"]',
            '[data-ws-readiness-headline="true"]',
            '[data-ws-readiness-check-btn="true"]',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, exists: !!el, ratio: el ? contrastRatio(el) : null, fg: el ? getComputedStyle(el).color : null, bg: el ? effectiveBg(el) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const c of checks) {
          expect(c.exists, `${mode.name} missing ${c.sel}`).toBe(true);
          expect(c.ratio, `${mode.name} low contrast on ${c.sel} (${c.fg} on ${JSON.stringify(c.bg)})`).toBeGreaterThanOrEqual(4.5);
        }

        const axeRes = await page.evaluate(async () => await window.axe.run('#host', { rules: { 'color-contrast': { enabled: true }, 'heading-order': { enabled: false }, region: { enabled: false } } }));
        expect(axeRes.violations, `${mode.name} preview axe violations: ${JSON.stringify(axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.html) })))}`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);

  it('mounts WordSoundsReviewPanel + ProbeConfirmDialog with Wave 18 hooks and passes contrast >= 4.5:1 & 0 axe violations across all 5 themes', async () => {
    const WordSoundsReviewPanel = window.AlloModules.WordSoundsReviewPanel;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    cleanups.push(() => { act(() => root.unmount()); host.remove(); });

    const sampleWords = [
      { id: 'w1', targetWord: 'star', phonemes: ['s', 't', 'ar'], difficulty: 'easy', ttsReady: true, _ttsAssets: { star: 'data:audio/wav;base64,AA==' } },
      { id: 'w2', targetWord: 'ship', phonemes: ['sh', 'i', 'p'], difficulty: 'medium', _runtimeAudioReady: true },
      { id: 'w3', targetWord: 'frog', phonemes: ['f', 'r', 'o', 'g'], difficulty: 'hard', _ttsFailed: true },
      { id: 'w4', targetWord: 'clap', phonemes: ['c', 'l', 'a', 'p'], difficulty: 'easy' },
      { id: 'w5', targetWord: 'drum', phonemes: ['d', 'r', 'u', 'm'], difficulty: 'medium', ttsReady: true },
      { id: 'w6', targetWord: 'tree', phonemes: ['t', 'r', 'ee'], difficulty: 'easy', ttsReady: true },
    ];

    act(() => {
      root.render(React.createElement(WordSoundsReviewPanel, {
        preloadedWords: sampleWords,
        isLoading: false,
        activityType: 'counting',
        activitiesToReview: ['counting', 'rhyming'],
        isProbeMode: true,
        onPlayAudio: async () => {},
        onUpdateWord: () => {},
        onReorderWords: () => {},
        onRetryFailedTTS: () => {},
        onBackToSetup: () => {},
        onStartActivity: () => {},
        t: k => k,
      }));
    });

    // Type a filter query so Clear button appears, then clear back or keep a match ('s' matches 'star' & 'ship')
    // Also trigger Back to Setup on assessment probe so [data-probe-confirm-dialog="true"] renders simultaneously
    const backBtn = host.querySelector('[data-help-key="word_sounds_review_back"]');
    expect(backBtn).toBeTruthy();
    act(() => { backBtn.click(); });

    expect(host.querySelector('[data-ws-review-dialog="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-review-header="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-review-gaps="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-review-filter-bar="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-review-footer="true"]')).toBeTruthy();
    expect(host.querySelector('[data-probe-confirm-dialog="true"]')).toBeTruthy();

    const reviewHtml = host.innerHTML;
    const reviewCss = document.getElementById('allo-misc-components-a11y-css')?.textContent || '';
    expect(reviewCss).toContain('[data-ws-review-header="true"]');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1180, height: 1000 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${TAILWIND_PREVIEW_SHIM}\n.fixed{position:static;}\n${reviewCss}</style></head><body><main id="host">${reviewHtml}</main></body></html>`, { waitUntil: 'load' });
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
          const el = document.getElementById('host');
          el.className = m.cls;
          if (m.rt) el.setAttribute('data-reading-theme', m.rt);
          else el.removeAttribute('data-reading-theme');
        }, mode);

        const checks = await page.evaluate(helper => {
          eval(helper);
          const sels = [
            '#word-sounds-review-title',
            '#word-sounds-review-description',
            '[data-ws-review-readiness-bar="true"]',
            '[data-ws-review-gaps="true"]',
            '[data-ws-review-filter="true"]',
            '[data-ws-review-card]',
            '[data-ws-audio-state="ready"]',
            '[data-ws-audio-state="device"]',
            '[data-ws-audio-state="failed"]',
            '[data-ws-audio-state="none"]',
            '[data-ws-review-card] select',
            '[data-help-key="word_sounds_review_back"]',
            '[data-help-key="word_sounds_review_start"]',
            '#probe-end-title',
            '#probe-end-message',
            '[data-probe-confirm-cancel="true"]',
            '[data-probe-confirm-end="true"]',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, exists: !!el, ratio: el ? contrastRatio(el) : null, fg: el ? getComputedStyle(el).color : null, bg: el ? effectiveBg(el) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const c of checks) {
          expect(c.exists, `${mode.name} missing ${c.sel}`).toBe(true);
          expect(c.ratio, `${mode.name} low contrast on ${c.sel} (${c.fg} on ${JSON.stringify(c.bg)})`).toBeGreaterThanOrEqual(4.5);
        }

        const axeRes = await page.evaluate(async () => await window.axe.run('#host', { rules: { 'color-contrast': { enabled: true }, 'heading-order': { enabled: false }, region: { enabled: false } } }));
        expect(axeRes.violations, `${mode.name} review axe violations: ${JSON.stringify(axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.html) })))}`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});
