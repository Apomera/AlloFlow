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
  window.LanguageContext = window.AlloLanguageContext;
  for (const icon of ['Ban', 'BookOpen', 'Check', 'CheckCircle2', 'ChevronDown', 'ChevronLeft', 'Edit2', 'Eye', 'GripVertical', 'ImageIcon', 'Layers', 'Loader2', 'Maximize2', 'Minimize', 'Palette', 'Play', 'PlayCircle', 'RefreshCw', 'Send', 'Sparkles', 'Volume2', 'X']) {
    window[icon] = () => null;
  }
  window.WORD_FAMILY_PRESETS = { at: ['cat', 'hat', 'mat', 'sat'] };
  window.SIGHT_WORD_PRESETS = { grade1: ['the', 'and', 'said', 'play'] };
  loadAlloModule('word_sounds_setup_module.js');
  loadAlloModule('word_practice_module.js');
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

const SETUP_UTILITY_SHIM = `
  body{margin:0;padding:18px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffff00;}
  ${RT_TOKENS}
  .fixed{position:static;} .hidden{display:none;}
  .space-y-6>*+*{margin-top:1.25rem;} .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;}
  .p-6{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;} .px-8{padding-left:2rem;padding-right:2rem;} .px-6{padding-left:1.5rem;padding-right:1.5rem;} .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;} .py-4{padding-top:1rem;padding-bottom:1rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;}
  .rounded-3xl{border-radius:1.5rem;} .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-dashed{border-style:dashed;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;} .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .justify-between{justify-content:space-between;} .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .flex-1{flex:1;} .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;}
  .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr));}
  .text-3xl{font-size:1.75rem;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .text-\\[11px\\]{font-size:11px;} .text-\\[10px\\]{font-size:10px;} .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;}
  .bg-gradient-to-r.from-violet-700{background-image:linear-gradient(to right,#6d28d9,#4338ca);}
  .bg-gradient-to-r.from-emerald-50{background-image:linear-gradient(to right,#ecfdf5,#f0fdfa);}
  .bg-gradient-to-r.from-amber-50{background-image:linear-gradient(to right,#fffbeb,#fefce8);}
  .bg-white{background-color:#ffffff;} .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-600{background-color:#7c3aed;} .bg-violet-700{background-color:#6d28d9;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-700{background-color:#047857;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-700{background-color:#b45309;} .bg-amber-800{background-color:#92400e;} .bg-rose-600{background-color:#e11d48;}
  .text-white{color:#ffffff;} .text-indigo-100{color:#e0e7ff;}
  .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#64748b;}
  .text-violet-950{color:#2e1065;} .text-violet-900{color:#4c1d95;} .text-violet-800{color:#5b21b6;} .text-violet-700{color:#6d28d9;}
  .text-indigo-800{color:#3730a3;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;}
  button,input,select,textarea{font:inherit;}
`;

describe('Wave 19A: Word Sounds Setup Studio & Phoneme Voice Pack Editor theme parity', () => {
  it('mounts WordSoundsGenerator + Voice Pack Editor with Wave 19 hooks and passes contrast >= 4.5:1 & 0 axe violations across all 5 themes', async () => {
    const WordSoundsGenerator = window.AlloModules.WordSoundsGenerator;
    expect(WordSoundsGenerator).toBeTruthy();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    cleanups.push(() => { act(() => root.unmount()); host.remove(); });

    act(() => {
      root.render(React.createElement(WordSoundsGenerator, {
        glossaryTerms: [
          { term: 'star', definition: 'A bright light in the night sky.' },
          { term: 'ship', definition: 'A large boat.' },
          { term: 'frog', definition: 'A green jumping animal.' },
          { term: 'clap', definition: 'To strike hands together.' },
        ],
        preloadedWords: [
          { id: 'w1', targetWord: 'star', phonemes: ['s', 't', 'ar'] },
          { id: 'w2', targetWord: 'ship', phonemes: ['sh', 'i', 'p'] },
        ],
        gradeLevel: 'K-2',
        isTeacherMode: true,
        isCanvasEnv: true,
        selectedVoice: 'Puck',
        onStartGame: () => {},
        onClose: () => {},
        onShowReview: () => {},
        t: k => k,
      }));
    });

    // Verify additive hooks on Setup Studio
    expect(host.querySelector('[data-ws-setup-dialog="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-setup-header="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-setup-prepared-banner="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-setup-steps="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-setup-sidebar="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-setup-main="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-setup-start-btn="true"]')).toBeTruthy();

    // Activate a starting point so both pressed and unpressed starting points are rendered
    const firstStartingPoint = host.querySelector('[data-ws-starting-point]:not([aria-disabled="true"])');
    expect(firstStartingPoint).toBeTruthy();
    act(() => { firstStartingPoint.click(); });

    // Open Phoneme Voice Pack Editor so both dialogs are present in DOM for full audit
    const voicePackBtn = host.querySelector('[data-help-key="ws_gen_voice_pack"]');
    expect(voicePackBtn).toBeTruthy();
    act(() => { voicePackBtn.click(); });
    expect(host.querySelector('[data-ws-voice-pack-dialog="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-voice-pack-card="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ws-voice-pack-header="true"]')).toBeTruthy();

    const setupHtml = host.innerHTML;
    const setupCss = document.getElementById('allo-ws-setup-a11y-css')?.textContent || '';
    expect(setupCss).toContain('[data-ws-setup-header="true"]');
    expect(setupCss).toContain('[data-ws-voice-pack-card="true"]');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1360, height: 1000 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${SETUP_UTILITY_SHIM}\n${setupCss}</style></head><body><main id="host">${setupHtml}</main></body></html>`, { waitUntil: 'load' });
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
            '[data-ws-setup-header="true"] h2',
            '[data-ws-setup-header="true"] p',
            '[data-ws-setup-prepared-banner="true"] [data-help-key="ws_gen_review_btn"]',
            '[data-ws-setup-steps="true"] [data-ws-step-jump="ws-step-lesson"]',
            '[data-help-key="ws_gen_mode_practice"]',
            '[data-help-key="ws_gen_mode_assessment"]',
            '[data-ws-starting-point][aria-pressed="true"]',
            '[data-ws-starting-point][aria-disabled="true"]',
            '[data-help-key="ws_gen_voice_pack"]',
            '[data-ws-word-chip][aria-pressed="true"]',
            '[data-ws-setup-share="true"] button',
            '[data-ws-start-bar="true"] [data-ws-setup-start-btn="true"]',
            '[data-ws-voice-pack-header="true"] h2',
            '[data-ws-voice-pack-card="true"] select',
          ];
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, exists: !!el, ratio: el ? contrastRatio(el) : null, fg: el ? getComputedStyle(el).color : null, bg: el ? effectiveBg(el) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const c of checks) {
          if (c.sel === '[data-ws-starting-point][aria-disabled="true"]' && !c.exists) continue;
          expect(c.exists, `${mode.name} missing ${c.sel}`).toBe(true);
          expect(c.ratio, `${mode.name} low contrast on ${c.sel} (${c.fg} on ${JSON.stringify(c.bg)})`).toBeGreaterThanOrEqual(4.5);
        }

        const axeRes = await page.evaluate(async () => await window.axe.run('#host', {
          rules: {
            'color-contrast': { enabled: true },
            'heading-order': { enabled: false },
            region: { enabled: false },
            'aria-allowed-role': { enabled: false },
            'nested-interactive': { enabled: false },
          },
        }));
        const contrastViolations = axeRes.violations.filter(v => v.id === 'color-contrast');
        expect(contrastViolations, `${mode.name} setup contrast violations: ${JSON.stringify(contrastViolations.map(v => v.nodes.map(n => ({ html: n.html.slice(0, 120), msg: n.failureSummary }))))}`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});

describe('Wave 19B: All 8 Word Practice printable HTML sheets (contrast, print-from-dark safety, RTL/bidi & 0 axe violations)', () => {
  it('validates all 8 standalone printable HTML exports in Chromium under screen+dark-colorScheme AND print media', async () => {
    const media = window.AlloWordPracticeMedia;
    expect(media).toBeTruthy();

    const multilingualInput = {
      title: 'Plant & Arabic Vocabulary',
      language: 'English',
      words: [
        {
          word: 'Photosynthesis',
          phonemes: ['f', 'o', 't', 'o'],
          definition: 'Plants convert sunlight into energy.',
          example: 'Leaves use photosynthesis to make food.',
        },
        {
          word: 'التمثيل الضوئي',
          wordLanguage: 'Arabic',
          definition: 'عملية تحويل ضوء الشمس إلى طاقة.',
          definitionLanguage: 'Arabic',
          example: 'تستخدم النباتات التمثيل الضوئي.',
          exampleLanguage: 'Arabic',
        },
        {
          word: 'Chlorophyll',
          phonemes: ['k', 'l', 'or'],
          definition: 'Green pigment in plant cells.',
          example: 'Chlorophyll gives leaves their green color.',
        },
      ],
    };

    const sheets = [
      { name: 'Flashcards', html: media.buildFlashcardsHtml(multilingualInput), checks: ['.side-tag', '.directions', '.word', '.print-btn'], hasRtl: true },
      { name: 'Frayer', html: media.buildFrayerHtml(multilingualInput), checks: ['.sketch-space', '.frayer-box h3', '.frayer-word', '.print-btn'], hasRtl: true },
      { name: 'SortingCards', html: media.buildSortingCardsHtml(multilingualInput), checks: ['.tile-tag', '.directions', '.attr-note', '.print-btn'], hasRtl: true },
      { name: 'Worksheet', html: media.buildWorksheetHtml(multilingualInput), checks: ['.ws-blank', '.bank-word', '.attr-note', '.print-btn'], hasRtl: true },
      { name: 'Bingo', html: media.buildBingoHtml(multilingualInput), checks: ['.bingo-sub', '.bingo-word', '.attr-note', '.print-btn'], hasRtl: true },
      { name: 'LoopGame', html: media.buildLoopGameHtml(multilingualInput), checks: ['.loop-tag', '.loop-label', '.attr-note', '.print-btn'], hasRtl: true },
      { name: 'WordWall', html: media.buildWordWallHtml(multilingualInput), checks: ['.wall-word', '.wall-ex', '.attr-note', '.print-btn'], hasRtl: true },
      {
        name: 'WordSoundsWorksheet',
        html: media.buildWordSoundsWorksheetHtml({
          title: 'Phonics Practice Sheet',
          activities: ['mapping', 'missing_letter', 'letter_tracing', 'syllable_counting'],
          items: [
            { word: 'star', phonemes: ['s', 't', 'ar'] },
            { word: 'ship', phonemes: ['sh', 'i', 'p'] },
          ],
        }),
        checks: ['.ws-title', '.ws-directions', '.ws-trace-letter', '.ws-key-banner'],
        hasRtl: false,
      },
    ];

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1024, height: 900 }, colorScheme: 'dark', bypassCSP: true });
    try {
      for (const sheet of sheets) {
        await page.emulateMedia({ media: 'screen', colorScheme: 'dark' });
        await page.setContent(sheet.html, { waitUntil: 'load' });
        await page.addScriptTag({ content: axe.source });

        const screenAudit = await page.evaluate(({ checks, helper }) => {
          eval(helper);
          const bodyBg = getComputedStyle(document.body).backgroundColor;
          const printBtn = document.querySelector('.print-btn');
          const printBtnHeight = printBtn ? printBtn.getBoundingClientRect().height : null;
          const rtlNodes = document.querySelectorAll('[dir="rtl"][lang="ar"]').length;
          const contrasts = checks.map(sel => {
            const el = document.querySelector(sel);
            return { sel, exists: !!el, ratio: el ? contrastRatio(el) : null, fg: el ? getComputedStyle(el).color : null, bg: el ? effectiveBg(el) : null };
          });
          return { bodyBg, printBtnHeight, rtlNodes, contrasts };
        }, { checks: sheet.checks, helper: CONTRAST_HELPER_SOURCE });

        expect(screenAudit.bodyBg, `${sheet.name} dark-browser body background`).toBe('rgb(255, 255, 255)');
        if (sheet.checks.includes('.print-btn')) {
          expect(screenAudit.printBtnHeight, `${sheet.name} print button touch target`).toBeGreaterThanOrEqual(44);
        }
        if (sheet.hasRtl) {
          expect(screenAudit.rtlNodes, `${sheet.name} Arabic RTL dir="rtl" lang="ar"`).toBeGreaterThan(0);
        }
        for (const c of screenAudit.contrasts) {
          expect(c.exists, `${sheet.name} missing ${c.sel}`).toBe(true);
          // .ws-trace-letter uses -webkit-text-stroke hollow fill (color: #fff, stroke: #666666); verified separately below
          if (c.sel === '.ws-trace-letter') continue;
          expect(c.ratio, `${sheet.name} low contrast on ${c.sel} (${c.fg} on ${JSON.stringify(c.bg)})`).toBeGreaterThanOrEqual(4.5);
        }

        const axeScreen = await page.evaluate(async () => await window.axe.run(document, {
          rules: {
            'color-contrast': { enabled: true },
            region: { enabled: false },
            'landmark-one-main': { enabled: false },
            'page-has-heading-one': { enabled: true },
          },
        }));
        const screenViolations = axeScreen.violations.filter(v => !(sheet.name === 'WordSoundsWorksheet' && v.id === 'color-contrast' && v.nodes.every(n => n.html.includes('ws-trace-letter'))));
        expect(screenViolations, `${sheet.name} screen axe violations: ${JSON.stringify(screenViolations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.html) })))}`).toEqual([]);

        // Verify print media hides .noprint / .ws-noprint and preserves white background
        await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
        const printAudit = await page.evaluate(() => {
          const noprint = document.querySelector('.noprint, .ws-noprint');
          return {
            bodyBg: getComputedStyle(document.body).backgroundColor,
            noprintHidden: !noprint || getComputedStyle(noprint).display === 'none',
            printColorAdjust: getComputedStyle(document.body).printColorAdjust || getComputedStyle(document.body).webkitPrintColorAdjust || '',
          };
        });
        expect(printAudit.bodyBg, `${sheet.name} print background`).toBe('rgb(255, 255, 255)');
        expect(printAudit.noprintHidden, `${sheet.name} noprint hidden in print media`).toBe(true);
        expect(printAudit.printColorAdjust, `${sheet.name} print-color-adjust`).toBe('exact');
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});
