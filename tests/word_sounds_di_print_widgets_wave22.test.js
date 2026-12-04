// @vitest-environment jsdom
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { loadModal } from './helpers/word_sounds_present_harness.js';

let browser;

beforeAll(() => {
  loadModal();
});

afterAll(async () => {
  await browser?.close();
}, 60_000);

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
  .fixed{position:static!important;} .sticky{position:static!important;} .hidden{display:none;}
  .p-8{padding:2rem;} .p-6{padding:1.5rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;}
  .px-6{padding-left:1.5rem;padding-right:1.5rem;} .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2{padding-left:.5rem;padding-right:.5rem;}
  .py-5{padding-top:1.25rem;padding-bottom:1.25rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-4{border:4px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;} .border-t-2{border-top:2px solid #cbd5e1;} .border-l-4{border-left:4px solid #818cf8;} .border-dashed{border-style:dashed;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .justify-between{justify-content:space-between;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1{gap:.25rem;} .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;}
  .text-3xl{font-size:1.875rem;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .underline{text-decoration:underline;}
  .bg-gradient-to-r.from-emerald-50{background-color:#ecfdf5;background-image:linear-gradient(to right,#ecfdf5,#f0fdfa);}
  .bg-gradient-to-r.from-indigo-700{background-color:#4338ca;background-image:linear-gradient(to right,#4338ca,#6d28d9);}
  .bg-gradient-to-br.from-slate-50{background-color:#f8fafc;background-image:linear-gradient(to bottom right,#f8fafc,#f5f3ff);}
  .bg-white{background-color:#ffffff;} .bg-white\\/20{background-color:rgba(255,255,255,.2);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;}
  .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-500{background-color:#8b5cf6;} .bg-violet-600{background-color:#7c3aed;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-700{background-color:#047857;}
  .bg-green-50{background-color:#f0fdf4;} .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-700{background-color:#b45309;}
  .text-white{color:#ffffff;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#64748b;}
  .text-indigo-700{color:#4338ca;} .text-indigo-800{color:#3730a3;} .text-indigo-900{color:#312e81;}
  .text-violet-600{color:#7c3aed;} .text-violet-700{color:#6d28d9;}
  .text-emerald-700{color:#047857;} .text-emerald-800{color:#065f46;} .text-green-700{color:#15803d;}
  .text-rose-700{color:#be123c;} .text-amber-700{color:#b45309;} .text-amber-800{color:#92400e;} .text-amber-900{color:#78350f;}
  button,input,select,textarea{font:inherit;}
`;

describe('Wave 22A: DI Lesson Script Panel screen themes, print-mode black-on-white safety, and Word Sounds print stylesheets', () => {
  it('passes >= 4.5:1 contrast & 0 axe violations across all 6 screen themes, restores black-on-white under @media print, and hardens WS_PRINT_CSS / WS_DI_PRINT_CSS', async () => {
    const wsSrc = readFileSync('word_sounds_module.js', 'utf8');
    const wsCss = document.getElementById('ws-a11y-css')?.textContent || '';

    // Extract WS_DI_PRINT_CSS and WS_PRINT_CSS directly from source
    const diPrintMatch = wsSrc.match(/const WS_DI_PRINT_CSS = \[([\s\S]*?)\]\.join\(""\);/);
    const wsPrintMatch = wsSrc.match(/const WS_PRINT_CSS = \[([\s\S]*?)\]\.join\(""\);/);
    expect(diPrintMatch).toBeTruthy();
    expect(wsPrintMatch).toBeTruthy();
    const diPrintCss = new Function('return [' + diPrintMatch[1] + '].join("")')();
    const wsPrintCss = new Function('const WS_PRINT_MARGIN_CSS = ""; return [' + wsPrintMatch[1] + '].join("")')();

    expect(diPrintCss).toContain('color-scheme:light');
    expect(diPrintCss).toContain('min-height:44px');
    expect(diPrintCss).toContain('print-color-adjust:exact');
    expect(diPrintCss).toContain('.ws-di-sound{');
    expect(wsPrintCss).toContain('color-scheme:light');
    expect(wsPrintCss).toContain('min-height:44px');
    expect(wsPrintCss).toContain('print-color-adjust:exact');

    const diInlinePrintCss = `
      @media print {
        html, body { background: #fff !important; color: #000 !important; color-scheme: light !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        #ws-di-print, #ws-di-print * { visibility: visible !important; color: #000 !important; background-color: transparent !important; border-color: #cbd5e1 !important; }
        #ws-di-print { background: #fff !important; }
        .ws-di-no-print { display: none !important; }
      }
    `;

    const diHtml = `
      <div class="word-sounds-root ws-di-dialog bg-slate-100 p-4" data-ws-di-script="true" role="dialog" aria-labelledby="word-sounds-di-script-title">
        <div data-ws-di-toolbar="true" class="ws-di-no-print bg-white border-b p-3 flex flex-wrap items-center justify-between gap-2 mb-4">
          <span data-test="di-toolbar-title" class="font-bold text-slate-800">Lesson script</span>
          <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">Students work
            <select data-ws-di-delivery="true" class="min-h-11 rounded-lg border bg-white px-3 py-2 text-sm font-semibold text-slate-800"><option value="app">In the app</option></select>
          </label>
          <div class="flex items-center gap-2">
            <button type="button" data-test="di-copy" class="min-h-11 px-4 py-2 rounded-lg border bg-white text-slate-700 font-bold text-sm">Copy text</button>
            <button type="button" data-test="di-print" class="min-h-11 px-4 py-2 rounded-lg bg-indigo-600 text-white font-bold text-sm">Print or save as PDF</button>
            <button type="button" data-test="di-close" class="min-h-11 px-4 py-2 rounded-lg border bg-white text-slate-700 font-bold text-sm">Close</button>
          </div>
        </div>
        <div data-ws-di-sound-popup="a" role="region" aria-label="Sound popup" class="ws-di-no-print rounded-2xl border bg-white p-4 text-slate-900 mb-4">
          <p data-test="di-pop-head" class="text-2xl font-black">/a/</p>
          <div class="mt-2 flex gap-2">
            <button type="button" data-ws-di-sound-play="true" class="min-h-11 rounded-lg bg-indigo-700 px-4 py-2 font-bold text-white">Play the sound</button>
            <button type="button" data-ws-di-sound-edit="true" class="min-h-11 rounded-lg border-2 bg-white px-4 py-2 font-bold text-indigo-900">Edit in voice pack</button>
          </div>
        </div>
        <div id="ws-di-print" class="bg-white p-6 text-slate-900">
          <h1 id="word-sounds-di-script-title" class="text-2xl font-black">Short-A Phonics Lesson</h1>
          <p data-test="di-sub" class="text-sm text-slate-600 mt-1">Grade 1 • 4 words</p>
          <div class="mt-3 p-4 rounded-lg border-2 bg-slate-50">
            <p data-test="di-obj-lbl" class="text-xs font-bold uppercase text-slate-500">Objective</p>
            <p data-test="di-obj-body" class="mt-1 font-semibold">Students will hear and blend short /a/ CVC words.</p>
          </div>
          <section class="mt-4 pt-3 border-t-2">
            <h2 class="text-lg font-black">Model & Guided Practice <span data-test="di-min" class="text-xs font-bold text-slate-500">5 min</span></h2>
            <p data-test="di-strand" class="text-xs font-bold uppercase text-indigo-700 mt-1">Phonemic Awareness</p>
            <div class="mt-2 pl-3 border-l-4">
              <p class="font-semibold">Say the sound <button type="button" data-ws-di-sound="a" class="ws-di-sound font-bold text-indigo-800 underline">/a/</button> in cat.</p>
            </div>
          </section>
        </div>
      </div>
    `;

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1100, height: 1000 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${UTILITY_SHIM}\n${wsCss}\n${diInlinePrintCss}</style></head><body><main id="host">${diHtml}</main></body></html>`, { waitUntil: 'load' });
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
        await page.emulateMedia({ media: 'screen' });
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
            '[data-test="di-toolbar-title"]',
            '[data-ws-di-delivery="true"]',
            '[data-test="di-copy"]',
            '[data-test="di-print"]',
            '[data-test="di-close"]',
            '[data-test="di-pop-head"]',
            '[data-ws-di-sound-play="true"]',
            '[data-ws-di-sound-edit="true"]',
            '#word-sounds-di-script-title',
            '[data-test="di-sub"]',
            '[data-test="di-obj-lbl"]',
            '[data-test="di-obj-body"]',
            '[data-test="di-min"]',
            '[data-test="di-strand"]',
            '[data-ws-di-sound="a"]',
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

        const axeRes = await page.evaluate(async () => await window.axe.run('#host', {
          rules: { 'color-contrast': { enabled: true }, region: { enabled: false }, 'landmark-unique': { enabled: false } },
        }));
        const contrastViolations = axeRes.violations.filter(v => v.id === 'color-contrast');
        expect(contrastViolations, `${mode.name} DI contrast violations`).toEqual([]);
      }

      // Print-safety check: even while in theme-contrast, @media print forces black ink on white paper
      await page.emulateMedia({ media: 'print' });
      const printCheck = await page.evaluate(helper => {
        eval(helper);
        const sheet = document.getElementById('ws-di-print');
        const h1 = document.getElementById('word-sounds-di-script-title');
        return {
          sheetBg: getComputedStyle(sheet).backgroundColor,
          h1Color: getComputedStyle(h1).color,
          ratio: contrastRatio(h1),
        };
      }, CONTRAST_HELPER_SOURCE);
      expect(printCheck.sheetBg).toBe('rgb(255, 255, 255)');
      expect(printCheck.h1Color).toBe('rgb(0, 0, 0)');
      expect(printCheck.ratio).toBeGreaterThanOrEqual(20);

      // Standalone WS_PRINT_CSS document under OS Dark Mode stays crisp light paper with >= 44px print buttons
      await page.emulateMedia({ media: 'screen', colorScheme: 'dark' });
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${wsPrintCss}</style></head><body><div class="print-bar"><button type="button" id="pbtn">Print</button><button type="button" id="ebtn" aria-pressed="true">Done editing</button></div><main><h1>Sound Boxes</h1><p class="ws-print-name">Name <span class="ws-print-line"></span></p></main></body></html>`, { waitUntil: 'load' });
      await page.addScriptTag({ content: axe.source });
      const printMeta = await page.evaluate(() => ({
        bg: getComputedStyle(document.body).backgroundColor,
        cs: getComputedStyle(document.body).colorScheme,
        btnH: document.getElementById('pbtn').getBoundingClientRect().height,
      }));
      expect(printMeta.bg).toBe('rgb(255, 255, 255)');
      expect(printMeta.cs).toContain('light');
      expect(printMeta.btnH).toBeGreaterThanOrEqual(44);
      const printAxe = await page.evaluate(async () => await window.axe.run(document.body, { rules: { 'color-contrast': { enabled: true }, region: { enabled: false } } }));
      expect(printAxe.violations.filter(v => v.id === 'color-contrast')).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60_000);
});

describe('Wave 22B: Activity-specific widgets (SoundMapping, Spelling Bee, Word Scramble, Letter Trace, Read Passage) & inline banners', () => {
  it('passes >= 4.5:1 contrast & 0 axe color-contrast violations across light and all 6 themed modes', async () => {
    const wsCss = document.getElementById('ws-a11y-css')?.textContent || '';
    const widgetsHtml = `
      <div class="word-sounds-root">
        <div class="bg-white rounded-2xl border p-4">
          <div data-ws-garden-banner="true" class="border-b bg-gradient-to-r from-emerald-50 px-4 py-3 mb-3 flex items-center gap-3">
            <div class="flex-1">
              <div data-test="gb-title" class="text-sm font-bold text-emerald-800">Word Garden phonics lesson ready!</div>
              <div data-test="gb-sub" class="text-xs text-emerald-800">4 words from the student's vocabulary: cat, map, hat, dog</div>
            </div>
            <button type="button" data-test="gb-cta" class="px-4 py-2 min-h-11 bg-emerald-700 text-white rounded-lg text-sm font-bold">Use Garden Words</button>
            <button type="button" data-test="gb-dismiss" class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-emerald-800 text-lg" aria-label="Dismiss">×</button>
          </div>

          <div data-ws-probe-strip="true" class="bg-gradient-to-r from-indigo-700 text-white px-4 py-2 flex items-center justify-between text-sm font-bold mb-3">
            <span data-test="ps-badge" class="bg-white/20 px-2 py-1 rounded-full text-xs">PROBE MODE</span>
            <span data-test="ps-count">Word 1 of 10</span>
          </div>

          <div data-ws-task-area="true">
            <div data-ws-phoneme-error="true" class="mb-3 bg-amber-50 border rounded-xl p-3 flex items-center justify-between">
              <div class="text-amber-800 text-sm"><span data-test="pe-title" class="font-bold">AI Generation Failed.</span><span data-test="pe-sub"> Using offline word data.</span></div>
              <button type="button" data-test="pe-retry" class="px-3 py-1.5 bg-white border text-amber-800 text-xs font-bold rounded-lg">Retry</button>
            </div>

            <div data-ws-mapping-board="true" class="flex flex-wrap gap-2 mb-3 items-center">
              <button type="button" data-ws-mapping-slot="filled" class="px-4 py-2 rounded-2xl border-4 border-dashed bg-white text-indigo-700 font-bold text-2xl">sh</button>
              <button type="button" data-ws-mapping-slot="empty" disabled class="px-4 py-2 rounded-2xl border-4 border-dashed bg-slate-50 text-slate-600 font-bold text-2xl">2</button>
              <button type="button" data-ws-mapping-chip="true" class="px-4 py-2 rounded-2xl bg-white border-b text-2xl font-bold text-slate-600">i</button>
              <div data-mapping-notes="" class="text-sm font-semibold text-indigo-800"><p data-test="map-note">s says /z/ here.</p></div>
            </div>

            <div class="flex flex-wrap gap-2 mb-3 items-center">
              <div data-ws-spell-slot="true" data-test="sp-empty" class="px-3 py-2 border-2 rounded-lg bg-slate-50 text-slate-600 font-bold">_</div>
              <div data-ws-spell-slot="true" data-test="sp-ok" class="px-3 py-2 border-2 rounded-lg bg-green-50 text-green-700 font-bold">C</div>
              <div data-ws-spell-slot="true" data-test="sp-bad" class="px-3 py-2 border-2 rounded-lg bg-rose-50 text-rose-700 font-bold">K</div>
              <div data-ws-spell-slot="true" data-test="sp-filled" class="px-3 py-2 border-2 rounded-lg bg-violet-100 text-violet-700 font-bold">A</div>
              <div data-ws-spell-fixed="true" class="font-black text-slate-800">-</div>
              <input type="text" data-test="sp-input" aria-label="Type the word" value="cat" class="px-3 py-2 border-2 rounded-xl font-bold" />
              <div data-ws-letter-keys="true" class="flex gap-1">
                <button type="button" data-test="lk-a" class="min-h-11 min-w-11 rounded-lg border-2 bg-white font-bold text-amber-900">a</button>
              </div>
              <button type="button" data-test="sp-hint" class="text-amber-800 underline text-sm">Hint: first letter</button>
              <button type="button" data-test="sp-check-ok" class="px-4 py-2 rounded-xl font-bold bg-amber-700 text-white">Check Spelling</button>
              <button type="button" data-test="sp-check-dis" disabled class="px-4 py-2 rounded-xl font-bold bg-slate-200 text-slate-600">Check Spelling</button>
            </div>

            <div class="flex flex-wrap gap-2 mb-3 items-center">
              <div data-ws-scramble-tile="ready" role="button" tabindex="0" class="px-3 py-2 border-2 rounded-lg bg-violet-50 text-violet-700 font-bold">T</div>
              <div data-ws-scramble-tile="used" role="button" tabindex="-1" aria-disabled="true" class="px-3 py-2 border-2 rounded-lg bg-slate-100 text-slate-600 font-bold">A</div>
              <button type="button" data-test="scr-clear" class="px-4 py-2 rounded-lg bg-slate-100 text-slate-600 font-bold">Clear</button>
              <button type="button" data-test="scr-hint" class="px-4 py-2 rounded-full bg-violet-100 text-violet-700 font-bold">Hint</button>
              <span data-ws-trace-letter="true" class="px-3 py-2 rounded-2xl bg-violet-50 text-violet-600 font-black text-2xl">a</span>
              <button type="button" data-ws-trace-clear="true" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold">Clear trace</button>
            </div>

            <div class="flex flex-wrap gap-2 mb-3 items-center">
              <span data-ws-word-hint="true" class="px-3 py-1.5 rounded-2xl border-2 bg-violet-50 text-violet-700 font-black">cat</span>
              <div data-ws-story-card="true" class="rounded-2xl border bg-gradient-to-br from-slate-50 px-4 py-3 text-slate-800 font-bold">
                <div class="bg-violet-100 px-2 rounded-lg">The <span data-ws-cloze-blank="empty" class="px-2 rounded-lg border-2 border-dashed text-slate-600">____</span> sat on the <span data-ws-cloze-blank="solved" class="px-2 rounded-lg border-2 border-dashed bg-emerald-50 text-emerald-700">mat</span>.</div>
              </div>
              <button type="button" data-ws-word-chip="true" class="px-4 py-2 bg-white border-2 rounded-2xl font-bold text-slate-800">cat</button>
            </div>

            <section data-ws-count-results="true" aria-label="Syllable counting details" class="rounded-xl border bg-violet-50 text-slate-800 p-3">
              <h3 data-test="cr-head" class="text-sm font-bold">Syllable counting details</h3>
              <ol class="text-sm"><li data-test="cr-row">apple: 2 syllables</li></ol>
            </section>
          </div>
        </div>
      </div>
    `;

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 1100 } });
    try {
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${UTILITY_SHIM}\n${wsCss}</style></head><body><main id="host">${widgetsHtml}</main></body></html>`, { waitUntil: 'load' });
      await page.addScriptTag({ content: axe.source });

      const modes = [
        { name: 'light', rt: '', cls: '', bodyBg: '#ffffff' },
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
            '[data-test="gb-title"]', '[data-test="gb-sub"]', '[data-test="gb-cta"]', '[data-test="gb-dismiss"]',
            '[data-test="ps-badge"]', '[data-test="ps-count"]',
            '[data-test="pe-title"]', '[data-test="pe-sub"]', '[data-test="pe-retry"]',
            '[data-ws-mapping-slot="filled"]', '[data-ws-mapping-slot="empty"]', '[data-ws-mapping-chip="true"]', '[data-test="map-note"]',
            '[data-test="sp-empty"]', '[data-test="sp-ok"]', '[data-test="sp-bad"]', '[data-test="sp-filled"]', '[data-ws-spell-fixed="true"]',
            '[data-test="sp-input"]', '[data-test="lk-a"]', '[data-test="sp-hint"]', '[data-test="sp-check-ok"]', '[data-test="sp-check-dis"]',
            '[data-ws-scramble-tile="ready"]', '[data-ws-scramble-tile="used"]', '[data-test="scr-clear"]', '[data-test="scr-hint"]',
            '[data-ws-trace-letter="true"]', '[data-ws-trace-clear="true"]',
            '[data-ws-word-hint="true"]', '[data-ws-cloze-blank="empty"]', '[data-ws-cloze-blank="solved"]', '[data-ws-word-chip="true"]',
            '[data-test="cr-head"]', '[data-test="cr-row"]',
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

        const axeRes = await page.evaluate(async () => await window.axe.run('#host', {
          rules: { 'color-contrast': { enabled: true }, 'heading-order': { enabled: false }, region: { enabled: false }, 'landmark-unique': { enabled: false } },
        }));
        const contrastViolations = axeRes.violations.filter(v => v.id === 'color-contrast');
        expect(contrastViolations, `${mode.name} widget contrast violations: ${JSON.stringify(contrastViolations.map(v => v.nodes.map(n => ({ html: n.html.slice(0, 120), msg: n.failureSummary }))))}`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});
