// @vitest-environment jsdom
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { loadModal } from './helpers/word_sounds_present_harness.js';

let browser;
const core = new Function(readFileSync('word_sounds_core.js', 'utf8') + ';return createWordSoundsCore();')();
const loadTakeHome = () => {
  delete window.AlloWordSoundsTakeHome;
  new Function(readFileSync('word_sounds_take_home_loader.js', 'utf8'))();
  return window.AlloWordSoundsTakeHome;
};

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
  .fixed{position:static!important;} .hidden{display:none;}
  .p-6{padding:1.5rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;}
  .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-4{padding-top:1rem;padding-bottom:1rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;}
  .rounded-3xl{border-radius:1.5rem;} .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-4{border:4px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;} .border-dashed{border-style:dashed;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .justify-center{justify-content:center;} .justify-between{justify-content:space-between;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;}
  .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr));} .grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr));}
  .text-3xl{font-size:1.875rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;}
  .bg-gradient-to-br.from-violet-700{background-image:linear-gradient(to bottom right,#6d28d9,#7e22ce);}
  .bg-gradient-to-br.from-amber-50{background-image:linear-gradient(to bottom right,#fffbeb,#fff7ed);}
  .bg-white{background-color:#ffffff;} .bg-white\\/10{background-color:rgba(255,255,255,.1);} .bg-white\\/20{background-color:rgba(255,255,255,.2);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-600{background-color:#7c3aed;} .bg-violet-700{background-color:#6d28d9;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-teal-700{background-color:#0f766e;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-green-100{background-color:#dcfce7;}
  .bg-rose-50{background-color:#fff1f2;} .bg-red-100{background-color:#fee2e2;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-200{background-color:#fde68a;} .bg-amber-700{background-color:#b45309;}
  .text-white{color:#ffffff;} .text-white\\/80{color:rgba(255,255,255,.8);} .text-violet-100{color:#ede9fe;}
  .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;}
  .text-violet-600{color:#7c3aed;} .text-violet-700{color:#6d28d9;} .text-indigo-700{color:#4338ca;}
  .text-emerald-700{color:#047857;} .text-emerald-800{color:#065f46;} .text-emerald-900{color:#064e3b;}
  .text-green-700{color:#15803d;} .text-red-700{color:#b91c1c;} .text-rose-900{color:#881337;}
  .text-amber-700{color:#b45309;} .text-amber-800{color:#92400e;} .text-amber-900{color:#78350f;}
  .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;}
  button,input,select,textarea{font:inherit;}
`;

describe('Wave 21A: Word Sounds student task cards, activity tabs, share menu, banners, AnchorStrip, end-of-session, probe results & Offline Present HTML', () => {
  it('passes >= 4.5:1 contrast and 0 axe color-contrast violations across all 6 themes (warm, dim, dark, highContrast, theme-dark, theme-contrast)', async () => {
    const wsCss = document.getElementById('ws-a11y-css')?.textContent || '';
    expect(wsCss).toContain('[data-ws-session-complete="true"]');
    expect(wsCss).toContain('[data-ws-probe-results="true"]');
    expect(wsCss).toContain('[data-ws-audio-status-dialog="true"]');
    expect(wsCss).toContain('#ws-share-menu');
    expect(wsCss).toContain('[data-ws-activity-tabs="true"]');

    // Verify Offline Present HTML source improvements
    const wsSrc = readFileSync('word_sounds_module.js', 'utf8');
    expect(wsSrc).toContain('color-scheme:" + (darkScheme ? "dark;" : "light;")');
    expect(wsSrc).toContain('touch-action:manipulation');
    expect(wsSrc).toContain('@media (forced-colors:active){.choice.picked,.choice.right');

    const combinedHtml = `
      <div class="word-sounds-root">
        <div class="bg-white rounded-2xl border p-4 mb-4">
          <div data-ws-activity-tabs="true" class="border-b px-4 py-2 mb-3">
            <div class="flex flex-wrap gap-2 items-center">
              <span data-ws-strand="pa" class="text-xs font-bold uppercase text-slate-700">Sounds</span>
              <button type="button" data-test="tab-active" class="px-4 py-2 rounded-full text-sm font-semibold bg-violet-700 text-white"><span>Find Sounds</span></button>
              <button type="button" data-test="tab-inactive" class="px-4 py-2 rounded-full text-sm font-semibold bg-slate-100 text-slate-600"><span>Rhyme Time</span></button>
              <button type="button" data-test="tab-unprepared" data-ws-unprepared-activity="trace" class="px-4 py-2 rounded-full text-sm font-semibold border border-dashed bg-white text-slate-600"><span>Letter Trace</span></button>
              <button type="button" data-test="tab-aac" aria-pressed="true" class="px-4 py-2 rounded-full text-sm font-semibold bg-teal-700 text-white"><span>AAC</span></button>
            </div>
          </div>

          <div id="ws-share-menu" role="menu" aria-label="Print and share" class="rounded-2xl border bg-white p-2 mb-3">
            <button type="button" role="menuitem" data-test="share-item" class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-slate-800">
              <span class="flex flex-col"><span class="font-bold">Print materials</span><span data-test="share-hint" class="text-xs text-slate-600">Word cards and sound boxes</span></span>
            </button>
          </div>

          <div data-ws-feedback-region="true" class="flex flex-col gap-2 mb-3">
            <div data-ws-feedback="correct" class="p-3 rounded-xl font-bold bg-green-100 text-green-700 border-2">Great job!</div>
            <div data-ws-feedback="retry" class="p-3 rounded-xl font-bold bg-red-100 text-red-700 border-2">Listen again and try once more.</div>
            <div data-ws-audio-notice="true" class="p-3 rounded-xl text-sm font-semibold bg-amber-50 text-amber-800 border-2 flex items-center gap-3">
              <span>This sound could not play.</span>
              <button type="button" data-test="audio-retry" class="px-3 py-1 rounded-lg bg-amber-700 text-white font-bold">Try again</button>
            </div>
          </div>

          <div data-ws-anchor-strip="full" role="region" aria-label="Anchor card" class="mb-4 rounded-2xl bg-gradient-to-br from-amber-50 border-2 p-3">
            <div class="flex items-center justify-between px-3 py-1 bg-amber-100 mb-2">
              <span data-test="anchor-badge" class="text-xs font-bold text-amber-800">ANCHOR</span>
              <button type="button" data-test="anchor-compact" class="px-2 py-1 rounded text-xs font-bold text-amber-900">Compact</button>
            </div>
            <div class="flex items-center gap-3">
              <div class="px-3 py-2 rounded-xl bg-white border-2"><div data-test="anchor-letter" class="font-black text-3xl text-amber-700">A</div></div>
              <div>
                <p data-test="anchor-sample" class="text-sm text-slate-700">An <strong data-test="anchor-hi" class="px-1 rounded bg-amber-200 text-amber-900 font-black">a</strong>pple is red.</p>
              </div>
            </div>
          </div>

          <div data-ws-task-area="true">
            <div data-ws-cards="true" class="grid grid-cols-2 gap-3 mb-3">
              <button type="button" data-ws-card="true" data-ws-card-state="idle" class="ws-card p-4 rounded-2xl border-2 bg-white text-slate-800 font-bold">cat</button>
              <button type="button" data-ws-card="true" data-ws-card-state="selected" aria-pressed="true" class="ws-card p-4 rounded-2xl border-2 bg-violet-50 text-violet-700 font-bold">hat</button>
              <button type="button" data-ws-card="true" data-ws-card-state="correct" class="ws-card p-4 rounded-2xl border-2 bg-emerald-100 text-emerald-700 font-bold">mat</button>
              <button type="button" data-ws-card="true" data-ws-card-state="wrong" aria-disabled="true" class="ws-card p-4 rounded-2xl border-2 bg-slate-100 text-slate-600 font-bold">dog</button>
            </div>
            <div class="flex gap-3">
              <button type="button" data-ws-card-check="true" data-test="check-ready" class="ws-card-check px-4 py-3 rounded-2xl font-bold bg-violet-600 text-white">Check</button>
              <button type="button" data-ws-card-check="true" data-test="check-disabled" disabled class="ws-card-check px-4 py-3 rounded-2xl font-bold bg-slate-200 text-slate-600">Check</button>
            </div>
          </div>
        </div>
      </div>

      <div class="word-sounds-root mb-4" data-ws-session-complete="true">
        <div class="bg-gradient-to-br from-violet-700 rounded-3xl p-6 text-white">
          <h2 id="sc-title" class="text-3xl font-black mb-2">Session Complete!</h2>
          <p data-test="sc-sub" class="text-violet-100 mb-3">Great job with this activity!</p>
          <div class="grid grid-cols-3 gap-2 mb-3">
            <div class="bg-white/10 rounded-2xl p-3"><div class="text-xl font-black">5</div><div data-test="sc-stat-lbl" class="text-xs text-white/80">Correct</div></div>
          </div>
          <div data-ws-word-recap="true" class="flex flex-wrap gap-2 mb-3">
            <span data-ws-recap-word="cat" data-ws-recap-missed="false" class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold border bg-emerald-50 text-emerald-900">✓ cat</span>
            <span data-ws-recap-word="map" data-ws-recap-missed="true" class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold border bg-rose-50 text-rose-900">✗ map <span data-test="recap-attempts" class="text-slate-600 font-semibold">(2×)</span></span>
          </div>
          <div class="flex flex-col gap-2">
            <button type="button" data-test="sc-missed-btn" class="py-3 bg-amber-100 text-amber-900 rounded-full font-bold">Practice Missed Words (1)</button>
            <button type="button" data-test="sc-again-btn" class="py-3 bg-white text-violet-600 rounded-full font-bold">Play Again</button>
            <button type="button" data-test="sc-close-btn" class="py-2 text-white/80 font-bold">Close</button>
          </div>
        </div>
      </div>

      <div class="word-sounds-root mb-4" data-ws-probe-results="true">
        <div class="bg-white rounded-2xl p-6 border-4">
          <h2 data-test="pr-title" class="text-xl font-black text-slate-800 mb-2">Word Sounds Check Results</h2>
          <div class="grid grid-cols-2 gap-3 mb-3">
            <div class="bg-violet-50 border rounded-xl p-3"><div data-test="pr-v" class="text-3xl font-black text-violet-700">10</div><div class="text-xs font-bold text-slate-600">Attempted</div></div>
            <div class="bg-emerald-50 border rounded-xl p-3"><div data-test="pr-e" class="text-3xl font-black text-emerald-700">8</div><div class="text-xs font-bold text-slate-600">Correct</div></div>
            <div class="bg-amber-50 border rounded-xl p-3"><div data-test="pr-a" class="text-3xl font-black text-amber-800">12</div><div class="text-xs font-bold text-slate-600">Items / Min</div></div>
            <div class="bg-indigo-50 border rounded-xl p-3"><div data-test="pr-r" class="text-3xl font-black text-red-700">50%</div><div class="text-xs font-bold text-slate-600">Accuracy</div></div>
          </div>
          <div class="flex gap-2">
            <button type="button" data-test="pr-csv" class="px-4 py-2 rounded-lg font-bold text-sm bg-emerald-50 text-emerald-800 border">Download CSV</button>
            <button type="button" data-test="pr-done" class="px-4 py-2 rounded-lg font-bold text-sm bg-violet-600 text-white">Done</button>
          </div>
        </div>
      </div>

      <div class="word-sounds-root" data-ws-audio-status-dialog="true">
        <div class="bg-white rounded-2xl p-6 border">
          <div data-test="as-eyebrow" class="text-sm font-black uppercase text-indigo-700 mb-2">Audio Check</div>
          <h2 data-test="as-title" class="text-xl font-black text-slate-900 mb-2">Tap to enable sound</h2>
          <p data-test="as-msg" class="text-sm text-slate-700 mb-3">Your browser paused audio playback.</p>
          <div class="flex gap-2">
            <button type="button" data-test="as-close" class="px-4 py-2 rounded-xl border-2 bg-white font-bold text-slate-700">Close</button>
            <button type="button" data-test="as-retry" class="px-4 py-2 rounded-xl bg-indigo-600 font-bold text-white">Try again</button>
          </div>
        </div>
      </div>
    `;

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 1400 } });
    try {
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
            '[data-test="tab-active"]',
            '[data-test="tab-inactive"]',
            '[data-test="tab-unprepared"]',
            '[data-test="tab-aac"]',
            '[data-test="share-item"]',
            '[data-test="share-hint"]',
            '[data-ws-feedback="correct"]',
            '[data-ws-feedback="retry"]',
            '[data-ws-audio-notice="true"] span',
            '[data-test="audio-retry"]',
            '[data-test="anchor-badge"]',
            '[data-test="anchor-letter"]',
            '[data-test="anchor-sample"]',
            '[data-test="anchor-hi"]',
            '[data-ws-card-state="idle"]',
            '[data-ws-card-state="selected"]',
            '[data-ws-card-state="correct"]',
            '[data-ws-card-state="wrong"]',
            '[data-test="check-ready"]',
            '[data-test="check-disabled"]',
            '#sc-title',
            '[data-test="sc-sub"]',
            '[data-test="sc-stat-lbl"]',
            '[data-ws-recap-word="cat"]',
            '[data-ws-recap-word="map"]',
            '[data-test="recap-attempts"]',
            '[data-test="sc-missed-btn"]',
            '[data-test="sc-again-btn"]',
            '[data-test="sc-close-btn"]',
            '[data-test="pr-title"]',
            '[data-test="pr-v"]',
            '[data-test="pr-e"]',
            '[data-test="pr-a"]',
            '[data-test="pr-r"]',
            '[data-test="pr-csv"]',
            '[data-test="pr-done"]',
            '[data-test="as-eyebrow"]',
            '[data-test="as-title"]',
            '[data-test="as-msg"]',
            '[data-test="as-close"]',
            '[data-test="as-retry"]',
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
          rules: {
            'color-contrast': { enabled: true },
            'heading-order': { enabled: false },
            region: { enabled: false },
            'landmark-unique': { enabled: false },
          },
        }));
        const contrastViolations = axeRes.violations.filter(v => v.id === 'color-contrast');
        expect(contrastViolations, `${mode.name} contrast violations: ${JSON.stringify(contrastViolations.map(v => v.nodes.map(n => ({ html: n.html.slice(0, 120), msg: n.failureSummary }))))}`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});

describe('Wave 21B: Offline Take-Home HTML player contrast, dark-mode POS tokens, touch targets & axe-core', () => {
  it('emits color-scheme: dark, >= 44px controls, >= 4.5:1 OS dark-mode POS colors, and 0 axe violations across themes', async () => {
    const TH = loadTakeHome();
    const wav = (tag) => {
      const bytes = Buffer.alloc(64);
      bytes.write('RIFF'); bytes.write('WAVE', 8); bytes.write(String(tag).slice(0, 8), 44);
      return bytes.toString('base64');
    };
    const asset = (tag) => ({ mime: 'audio/wav', base64: wav(tag) });
    const uri = (tag) => 'data:audio/wav;base64,' + wav(tag);
    const banks = {
      isolation: { '1st': uri('q1'), '2nd': uri('q2'), '3rd': uri('q3') },
      phonemes: { k: uri('k'), a: uri('a'), t: uri('t'), m: uri('m') },
      instructions: { fb_great_job: uri('gj'), fb_try_again_listen: uri('ta') },
    };
    const pack = [{
      word: 'cat', targetWord: 'cat', term: 'cat',
      _ttsAssets: { cat: asset('cat') },
      activityItems: { isolation: { position: 0, correctSound: 'k', options: ['k', 'a', 't', 'm'] } },
    }];
    const { lesson } = TH.lessonFromPack(pack, { core, banks, title: 'Wave 21 Take-Home QA' });
    const html = TH.buildHtml(lesson, { core });

    expect(html).toContain('@media (prefers-color-scheme:dark){:root{color-scheme:dark;');
    expect(html).toContain('[data-lt-colors="1"]{color-scheme:dark;');
    expect(html).toContain('.lt-tabs button{min-height:44px;');
    expect(html).toContain('.go-deeper-link:focus-visible{outline:3px solid var(--focus);');
    expect(html).toContain('[data-ws-box]:empty::before{content:attr(data-box-n);opacity:.72;');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1000, height: 900 }, bypassCSP: true });
    try {
      await page.setContent(html, { waitUntil: 'load' });
      await page.addScriptTag({ content: axe.source });

      // Open Reading Tools panel so tabs and controls are visible & audited
      const toolsBtn = await page.$('button[aria-expanded]');
      if (toolsBtn) await toolsBtn.click();

      // Test across Usual (light), High Contrast (1), Soft (2), Dark (3), and OS Dark Mode
      const cases = [
        { name: 'usual-light', scheme: 'light', ltColor: null },
        { name: 'high-contrast', scheme: 'light', ltColor: '1' },
        { name: 'soft', scheme: 'light', ltColor: '2' },
        { name: 'dark', scheme: 'light', ltColor: '3' },
        { name: 'os-dark', scheme: 'dark', ltColor: null },
      ];

      for (const c of cases) {
        await page.emulateMedia({ colorScheme: c.scheme });
        await page.evaluate(val => {
          if (val == null) document.documentElement.removeAttribute('data-lt-colors');
          else document.documentElement.setAttribute('data-lt-colors', val);
        }, c.ltColor);

        if (c.name === 'high-contrast' || c.name === 'dark' || c.name === 'os-dark') {
          const cs = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
          expect(cs, `${c.name} color-scheme`).toContain('dark');
        }

        const tabHeights = await page.evaluate(() =>
          [...document.querySelectorAll('.lt-tabs button')].map(el => el.getBoundingClientRect().height)
        );
        for (const h of tabHeights) expect(h, `${c.name} .lt-tabs button height`).toBeGreaterThanOrEqual(44);

        const axeRes = await page.evaluate(async () => await window.axe.run(document.body, {
          rules: {
            'color-contrast': { enabled: true },
            'aria-prohibited-attr': { enabled: true },
            'aria-valid-attr': { enabled: true },
            region: { enabled: false },
          },
        }));
        const bad = axeRes.violations.filter(v => v.id === 'color-contrast' || v.id.startsWith('aria-'));
        expect(bad, `${c.name} take-home axe violations: ${JSON.stringify(bad.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ html: n.html.slice(0, 120), msg: n.failureSummary })) })))}`).toEqual([]);
      }

      // Explicitly verify OS Dark Mode POS highlight tokens pass >= 4.5:1 across all 4 color schemes
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.evaluate(() => {
        document.documentElement.removeAttribute('data-lt-colors');
        const loaderSrc = '';
      });
      const loaderSrc = readFileSync('word_sounds_take_home_loader.js', 'utf8');
      const posCssMatch = loaderSrc.match(/var RA_POS_CSS = \[([\s\S]*?)\]\.join\('\\n'\);/);
      expect(posCssMatch).toBeTruthy();
      const posCss = new Function('return [' + posCssMatch[1] + '].join("\\n")')();
      const posRatios = await page.evaluate(({ css, helper }) => {
        eval(helper);
        const st = document.createElement('style');
        st.textContent = css;
        document.head.appendChild(st);
        const box = document.createElement('div');
        box.className = 'card';
        const schemes = ['', 'fitzgerald', 'montessori', 'okabe'];
        const roles = ['n', 'v', 'j', 'a', 'p', 'r', 'c'];
        const results = [];
        for (const sc of schemes) {
          const wrap = document.createElement('div');
          if (sc) wrap.setAttribute('data-pos-scheme', sc);
          for (const r of roles) {
            const sp = document.createElement('span');
            sp.className = 'ra-pos ra-pos-' + r;
            sp.textContent = 'word';
            wrap.appendChild(sp);
            box.appendChild(wrap);
          }
        }
        document.querySelector('main').appendChild(box);
        for (const sc of schemes) {
          const selPrefix = sc ? `[data-pos-scheme="${sc}"] ` : ':not([data-pos-scheme]) ';
          for (const r of roles) {
            const el = box.querySelector((sc ? `[data-pos-scheme="${sc}"] ` : 'div:not([data-pos-scheme]) ') + '.ra-pos-' + r);
            results.push({ scheme: sc || 'default', role: r, ratio: contrastRatio(el), fg: getComputedStyle(el).color, bg: effectiveBg(el) });
          }
        }
        box.remove();
        st.remove();
        return results;
      }, { css: posCss, helper: CONTRAST_HELPER_SOURCE });

      for (const p of posRatios) {
        expect(p.ratio, `OS dark POS ${p.scheme}.${p.role} (${p.fg} on ${JSON.stringify(p.bg)})`).toBeGreaterThanOrEqual(4.5);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});
