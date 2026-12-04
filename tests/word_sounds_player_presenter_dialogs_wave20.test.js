import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import {
  loadModal, mount, unmountAll, presentButton, presenter, click, settle, fullscreenGrants, makeHatItem,
} from './helpers/word_sounds_present_harness.js';
import { makePackItem } from './helpers/word_sounds_pack_fixture.js';

let browser;

beforeAll(() => {
  loadModal();
});

beforeEach(() => {
  fullscreenGrants();
  try { window.localStorage.removeItem('allo_ws_present_look'); } catch (_) {}
  document.documentElement.className = '';
  document.documentElement.removeAttribute('data-reading-theme');
  document.body.className = '';
  document.body.removeAttribute('data-reading-theme');
  delete window.__alloReadingSettings;
});

afterEach(() => {
  unmountAll();
  document.documentElement.className = '';
  document.documentElement.removeAttribute('data-reading-theme');
  document.body.className = '';
  document.body.removeAttribute('data-reading-theme');
  delete window.__alloReadingSettings;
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
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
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
  .filter(line => /^\s*\[data-reading-theme="(?:warm|dim|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
  .join('\n');

const UTILITY_SHIM = `
  body{margin:0;padding:18px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffff00;}
  ${RT_TOKENS}
  .fixed{position:static!important;} .hidden{display:none;}
  .space-y-3>*+*{margin-top:.75rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;}
  .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;}
  .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;} .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-s{border-inline-start:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-t-2{border-top:2px solid #cbd5e1;} .border-dashed{border-style:dashed;}
  .flex{display:flex;} .grid{display:grid;} .block{display:block;} .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .justify-between{justify-content:space-between;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1{gap:.25rem;} .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;}
  .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr));}
  .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;}
  .bg-gradient-to-r.from-violet-700{background-image:linear-gradient(to right,#6d28d9,#7e22ce);}
  .bg-white{background-color:#ffffff;} .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;}
  .bg-indigo-700{background-color:#4338ca;} .bg-violet-700{background-color:#6d28d9;} .bg-violet-100{background-color:#ede9fe;}
  .text-white{color:#ffffff;} .text-violet-200{color:#ddd6fe;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#64748b;} .text-gray-400{color:#9ca3af;}
  .text-indigo-800{color:#3730a3;} .text-violet-800{color:#5b21b6;} .text-amber-800{color:#92400e;} .text-red-800{color:#991b1b;}
  .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;}
  button,input,select,textarea{font:inherit;}
`;

describe('Wave 20B: WordSoundsPresenter smart auto theme matching', () => {
  const words = () => [makePackItem(), makeHatItem()];
  const openPresenter = async (setupDom) => {
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-reading-theme');
    document.body.className = '';
    document.body.removeAttribute('data-reading-theme');
    setupDom();
    const mounted = await mount({ isTeacherMode: true, words: words() });
    await click(presentButton(mounted.host));
    await settle(40);
    return presenter(mounted.host);
  };

  it('maps auto theme to contrast for .theme-contrast and highContrast reading theme, paper for warm/sepia/dyslexia, night for dark, and classic by default', async () => {
    const pDefault = await openPresenter(() => {});
    expect(pDefault.getAttribute('data-ws-theme')).toBe('classic');
    unmountAll();

    const pDark = await openPresenter(() => { document.documentElement.className = 'theme-dark'; });
    expect(pDark.getAttribute('data-ws-theme')).toBe('night');
    unmountAll();

    const pContrast = await openPresenter(() => { document.documentElement.className = 'theme-contrast'; });
    expect(pContrast.getAttribute('data-ws-theme')).toBe('contrast');
    expect(pContrast.style.getPropertyValue('--wsp-bg')).toBe('#000000');
    expect(pContrast.style.getPropertyValue('--wsp-accent')).toBe('#ffff00');
    unmountAll();

    const pRtHC = await openPresenter(() => { document.documentElement.setAttribute('data-reading-theme', 'highContrast'); });
    expect(pRtHC.getAttribute('data-ws-theme')).toBe('contrast');
    unmountAll();

    const pWarm = await openPresenter(() => { document.documentElement.setAttribute('data-reading-theme', 'warm'); });
    expect(pWarm.getAttribute('data-ws-theme')).toBe('paper');
    expect(pWarm.style.getPropertyValue('--wsp-bg')).toBe('#fbf3e4');
    unmountAll();

    const pDyslexia = await openPresenter(() => { document.documentElement.setAttribute('data-reading-theme', 'dyslexia'); });
    expect(pDyslexia.getAttribute('data-ws-theme')).toBe('paper');
    unmountAll();

    const pPrecedence = await openPresenter(() => {
      document.documentElement.className = 'theme-contrast';
      document.documentElement.setAttribute('data-reading-theme', 'warm');
    });
    expect(pPrecedence.getAttribute('data-ws-theme')).toBe('contrast');
  });
});

describe('Wave 20A: Word Sounds player chrome, Print Materials, Take-Home, and Presenter Drawer theme parity', () => {
  it('fixes --allo-rt-fg & dark/highContrast muted-text specificity and passes >= 4.5:1 contrast & 0 axe violations across all 5 themes', async () => {
    const words = [makePackItem(), makeHatItem()];
    const mounted = await mount({ isTeacherMode: true, words });
    await settle(30);

    // Capture real Print Materials dialog HTML
    const printBtn = mounted.host.querySelector('[data-ws-print-open="true"]') || [...mounted.host.querySelectorAll('button')].find(b => /Print/i.test(b.textContent || ''));
    let printHtml = '';
    if (printBtn) {
      await click(printBtn);
      await settle(20);
      const printDlg = mounted.host.querySelector('[data-ws-print-dialog="true"]');
      if (printDlg) printHtml = printDlg.outerHTML;
      const closePrint = printDlg?.querySelector('button');
      if (closePrint) { await click(closePrint); await settle(10); }
    }

    // Capture real Take-Home Practice dialog HTML
    const takeHomeBtn = mounted.host.querySelector('[data-ws-take-home-open="true"]');
    expect(takeHomeBtn).toBeTruthy();
    await click(takeHomeBtn);
    await settle(20);
    const takeHomeDlg = mounted.host.querySelector('[data-ws-take-home-dialog="true"]');
    expect(takeHomeDlg).toBeTruthy();
    const takeHomeHtml = takeHomeDlg.outerHTML;
    const closeTH = takeHomeDlg.querySelector('button');
    if (closeTH) { await click(closeTH); await settle(10); }

    // Capture real Teacher Presenter Drawer HTML
    await click(presentButton(mounted.host));
    await settle(40);
    const pres = presenter(mounted.host);
    expect(pres).toBeTruthy();
    const drawerBtn = pres.querySelector('[aria-controls="ws-present-drawer"]');
    await click(drawerBtn);
    await settle(20);
    const drawerEl = pres.querySelector('#ws-present-drawer');
    expect(drawerEl).toBeTruthy();
    const drawerHtml = drawerEl.outerHTML;

    const headerEl = mounted.host.querySelector('[data-ws-teacher-header="true"]');
    expect(headerEl).toBeTruthy();
    const headerHtml = headerEl.outerHTML;

    const wsCss = document.getElementById('ws-a11y-css')?.textContent || '';
    expect(wsCss).toContain('--allo-rt-fg');
    expect(wsCss).not.toContain('--allo-rt-ink');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 1000 } });
    try {
      const combinedHtml = `
        <div class="word-sounds-root">
          <div class="bg-white rounded-2xl border overflow-hidden" style="margin-bottom:16px;">
            ${headerHtml}
            <div class="p-4">
              <p class="text-slate-600" data-ws-test-muted="slate600">Muted helper copy</p>
              <p class="text-gray-400" data-ws-test-muted="gray400">Secondary caption</p>
              <button type="button" data-ws-hear-instructions="true" class="min-h-11 rounded-full bg-violet-100 px-4 py-2 text-sm font-bold text-violet-800">Hear the instructions</button>
            </div>
          </div>
          ${printHtml}
          <div style="margin-top:16px;">${takeHomeHtml}</div>
          <div data-ws-presenter="true" style="margin-top:16px;position:relative;">${drawerHtml}</div>
        </div>
      `;
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${UTILITY_SHIM}\n${wsCss}</style></head><body><main id="host">${combinedHtml}</main></body></html>`, { waitUntil: 'load' });
      await page.addScriptTag({ content: axe.source });

      const modes = [
        { name: 'rt-warm', rt: 'warm', cls: '', bodyBg: '#fff1e6' },
        { name: 'rt-dim', rt: 'dim', cls: '', bodyBg: '#adb3bd' },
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
            '[data-ws-teacher-header="true"] #word-sounds-dialog-title',
            '[data-ws-test-muted="slate600"]',
            '[data-ws-test-muted="gray400"]',
            '[data-ws-hear-instructions="true"]',
            '[data-ws-take-home-dialog="true"] #ws-take-home-title',
            '[data-ws-take-home-dialog="true"] #ws-take-home-intro',
            '[data-ws-take-home-dialog="true"] #ws-take-home-name',
            '[data-ws-take-home-dialog="true"] [data-ws-take-home-download="true"]',
            '#ws-present-drawer #ws-present-think-label',
            '#ws-present-drawer [data-present-activity][aria-pressed="true"]',
            '#ws-present-drawer [data-present-activity][aria-pressed="false"]',
          ];
          if (document.querySelector('[data-ws-print-dialog="true"]')) {
            sels.push(
              '[data-ws-print-dialog="true"] #ws-print-title',
              '[data-ws-print-dialog="true"] #ws-print-intro',
              '[data-ws-print-dialog="true"] [data-ws-print="cards"]',
            );
          }
          return sels.map(sel => {
            const el = document.querySelector(sel);
            return { sel, exists: !!el, ratio: el ? contrastRatio(el) : null, fg: el ? getComputedStyle(el).color : null, bg: el ? effectiveBg(el) : null };
          });
        }, CONTRAST_HELPER_SOURCE);

        for (const c of checks) {
          expect(c.exists, `${mode.name} missing ${c.sel}`).toBe(true);
          expect(c.ratio, `${mode.name} low contrast on ${c.sel} (${c.fg} on ${JSON.stringify(c.bg)})`).toBeGreaterThanOrEqual(4.5);
        }

        const axeRes = await page.evaluate(async () => await window.axe.run('#host', {
          rules: {
            'color-contrast': { enabled: true },
            'heading-order': { enabled: false },
            region: { enabled: false },
            'duplicate-id': { enabled: false },
            'landmark-unique': { enabled: false },
          },
        }));
        const contrastViolations = axeRes.violations.filter(v => v.id === 'color-contrast');
        expect(contrastViolations, `${mode.name} ws player contrast violations: ${JSON.stringify(contrastViolations.map(v => v.nodes.map(n => ({ html: n.html.slice(0, 120), msg: n.failureSummary }))))}`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});
