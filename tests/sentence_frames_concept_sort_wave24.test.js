// @vitest-environment jsdom
import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';

let browser;

afterAll(async () => {
  await browser?.close();
}, 60_000);

async function getBrowser() {
  if (!browser) browser = await chromium.launch({ headless: true });
  return browser;
}

function extractCssFromSentenceFrames() {
  const src = readFileSync('view_sentence_frames_source.jsx', 'utf8');
  const m = src.match(/var cssText = \[([\s\S]*?)\]\.join\('\\n'\);/);
  if (!m) throw new Error('Could not extract SentenceFrames CSS');
  return new Function('return [' + m[1] + '].join("\\n")')();
}

function extractCssFromConceptSort() {
  const src = readFileSync('view_concept_sort_source.jsx', 'utf8');
  const m = src.match(/<style id="allo-concept-sort-a11y-css">\{("[\s\S]*?")\}<\/style>/);
  if (!m) throw new Error('Could not extract ConceptSort CSS');
  return JSON.parse(m[1]);
}

function extractCssFromGames() {
  const src = readFileSync('games_source.jsx', 'utf8');
  const m = src.match(/var GAME_HOVER_CSS = \[([\s\S]*?)\]\.join\('\\n'\);/);
  if (!m) throw new Error('Could not extract GAME_HOVER_CSS');
  return new Function('return [' + m[1] + '].join("\\n")')();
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
  function effectiveOpacity(el) {
    let op = 1;
    let cur = el;
    while (cur && cur.nodeType === 1) {
      op *= Number(getComputedStyle(cur).opacity || 1);
      cur = cur.parentElement;
    }
    return op;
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
    const op = effectiveOpacity(el);
    const bg = effectiveBg(el);
    const fg = blendOver([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * op], bg);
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
  [data-reading-theme="warm"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dim"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dark"] body{background:#0f172a;color:#f8fafc;}
  [data-reading-theme="highContrast"] body{background:#000000;color:#ffff00;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;} .p-1\\.5{padding:.375rem;}
  .px-8{padding-left:2rem;padding-right:2rem;} .px-6{padding-left:1.5rem;padding-right:1.5rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;}
  .py-4{padding-top:1rem;padding-bottom:1rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;}
  .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-b-2{border-bottom:2px solid #64748b;} .border-t{border-top:1px solid #cbd5e1;} .border-dashed{border-style:dashed;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .inline-block{display:inline-block;} .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .justify-between{justify-content:space-between;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1{gap:.25rem;}
  .space-y-4 > * + *{margin-top:1rem;} .space-y-2 > * + *{margin-top:.5rem;}
  .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .underline{text-decoration:underline;}
  .bg-white{background-color:#ffffff;} .bg-white\\/80{background-color:rgba(255,255,255,.8);} .bg-white\\/70{background-color:rgba(255,255,255,.7);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-50\\/50{background-color:rgba(248,250,252,.5);} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-800{background-color:#1e293b;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-50\\/70{background-color:rgba(255,241,242,.7);} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-700{background-color:#be123c;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-700{background-color:#b45309;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-700{background-color:#047857;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-700{background-color:#15803d;}
  .bg-orange-50{background-color:#fff7ed;} .bg-red-50{background-color:#fef2f2;} .bg-red-700{background-color:#b91c1c;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-violet-50{background-color:#f5f3ff;} .bg-blue-50{background-color:#eff6ff;} .bg-blue-100{background-color:#dbeafe;} .bg-yellow-50{background-color:#fefce8;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-800\\/50{background-color:rgba(55,48,163,.5);}
  .bg-transparent{background-color:transparent;}
  .\\!bg-slate-50\\/70{background-color:rgba(248,250,252,.7)!important;}
  .\\!text-slate-600{color:#475569!important;}
  .text-white{color:#ffffff;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;}
  .text-rose-950{color:#4c0519;} .text-rose-900{color:#881337;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;}
  .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;}
  .text-green-800{color:#166534;} .text-green-700{color:#15803d;}
  .text-orange-800{color:#9a3412;} .text-orange-700{color:#c2410c;} .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;}
  .text-sky-800{color:#075985;} .text-violet-800{color:#5b21b6;} .text-blue-900{color:#1e3a8a;} .text-purple-700{color:#7e22ce;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-100{color:#e0e7ff;}
  button,input,select,textarea{font:inherit;}
`;

const THEMES = [
  { name: 'light', htmlAttr: '', bodyClass: '' },
  { name: 'rt-warm', htmlAttr: 'data-reading-theme="warm"', bodyClass: '' },
  { name: 'rt-dim', htmlAttr: 'data-reading-theme="dim"', bodyClass: '' },
  { name: 'rt-dark', htmlAttr: 'data-reading-theme="dark"', bodyClass: '' },
  { name: 'rt-highContrast', htmlAttr: 'data-reading-theme="highContrast"', bodyClass: '' },
  { name: 'theme-dark', htmlAttr: '', bodyClass: 'theme-dark' },
  { name: 'theme-contrast', htmlAttr: '', bodyClass: 'theme-contrast' },
];

async function verifyAcrossThemes(page, css, html, selectors) {
  for (const theme of THEMES) {
    await page.setContent(
      `<!doctype html><html lang="en" ${theme.htmlAttr}><head><meta charset="utf-8"><title>Wave 24</title><style>${UTILITY_SHIM}\n${css}</style></head><body class="${theme.bodyClass}"><main>${html}</main></body></html>`,
      { waitUntil: 'load' },
    );
    await page.addScriptTag({ content: axe.source + '\n' + CONTRAST_HELPER_SOURCE });
    const report = await page.evaluate(async (sels) => {
      const failures = [];
      for (const sel of sels) {
        const el = document.querySelector(sel);
        if (!el) { failures.push(`missing ${sel}`); continue; }
        const ratio = contrastRatio(el);
        if (ratio < 4.5) {
          const cs = getComputedStyle(el);
          failures.push(`${sel} contrast ${ratio.toFixed(2)}:1 (fg=${cs.color}, bg=${cs.backgroundColor}, effBg=${JSON.stringify(effectiveBg(el))})`);
        }
      }
      const axeRes = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return {
        failures,
        axeViolations: axeRes.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`),
      };
    }, selectors);
    expect(report.failures, `${theme.name} contrast failures`).toEqual([]);
    expect(report.axeViolations, `${theme.name} axe violations`).toEqual([]);
  }
}

describe('Wave 24: Sentence Frames, Concept Sort Panel & ConceptSortGame full theme + WCAG AA/AAA parity', () => {
  it('Wave 24A: Sentence Frames passes >= 4.5:1 contrast & 0 axe violations across all 7 themes + portfolio HTML hardening', async () => {
    const sfSrc = readFileSync('view_sentence_frames_source.jsx', 'utf8');
    // The portfolio is now theme-aware: color-scheme and the footer color come
    // from the active palette (light palette keeps the AA-safe #475569 muted).
    expect(sfSrc).toContain('color-scheme:${p.scheme};-webkit-print-color-adjust:exact;print-color-adjust:exact');
    expect(sfSrc).toContain('color:${p.muted};text-align:center');
    expect(sfSrc).toContain("muted: '#475569'");
    expect(sfSrc).toContain('@media print{:root{color-scheme:light}');
    expect(sfSrc).toContain('bg-rose-700 hover:bg-rose-800');
    expect(sfSrc).not.toContain('bg-rose-600 text-white');

    const sfCss = extractCssFromSentenceFrames();
    const html = `
      <div class="space-y-4" data-sentence-frames-view="true">
        <h1>Writing Scaffolds</h1>
        <div data-help-key="scaffolds_goal_panel" class="bg-rose-50 p-4 rounded-lg border flex flex-wrap justify-between items-center gap-3">
          <div data-scaffolds-progress class="flex items-center gap-2">
            <span data-test="sf-prog-open" class="rounded-full border px-3 py-1 text-xs font-bold bg-white text-rose-900">1 / 3 prompts started</span>
            <span data-test="sf-prog-done" class="rounded-full border px-3 py-1 text-xs font-bold bg-emerald-50 text-emerald-800">✓ All 3 prompts started</span>
            <span data-test="sf-words" class="text-xs font-semibold text-rose-800">24 words</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span data-test="sf-saved" class="text-xs font-bold text-green-700">Saved</span>
            <button type="button" data-scaffolds-retry-btn="true" data-test="sf-retry" class="min-h-11 rounded border px-2 py-1 text-xs font-bold text-red-700 underline">Try again</button>
            <button type="button" data-help-key="scaffolds_reset" data-test="sf-reset" class="min-h-11 text-xs font-bold text-rose-700 bg-white border px-3 py-1.5 rounded-full">Reset</button>
            <button type="button" data-scaffolds-listen-draft aria-pressed="true" data-test="sf-listen" class="min-h-11 text-xs font-bold border px-3 py-1.5 rounded-full bg-rose-100 text-rose-900">Stop</button>
            <button type="button" data-scaffolds-copy-draft data-test="sf-copy" class="min-h-11 text-xs font-bold text-slate-800 bg-white border px-3 py-1.5 rounded-full">Copy my draft</button>
            <button type="button" data-help-key="scaffolds_grading" data-test="sf-grade-cta" class="min-h-11 text-xs font-bold text-white bg-rose-700 px-3 py-1.5 rounded-full">Get feedback on my draft</button>
          </div>
        </div>
        <div role="alert" data-scaffolds-crisis-notice data-test="sf-crisis" class="rounded-xl border-2 bg-rose-50 p-3 text-sm font-semibold text-rose-900">Support resources are available.</div>
        <div data-scaffolds-evidence-chip class="flex flex-wrap items-center gap-2 rounded-lg border bg-rose-50/70 px-3 py-2 text-xs text-rose-950">
          <span data-test="sf-ev-count" class="font-bold">✓ 2/3 completed (24 words)</span>
          <span data-test="sf-ev-ok" class="rounded-full bg-emerald-100 border px-2 py-0.5 font-bold text-emerald-900">✓ Evidence included</span>
          <span data-test="sf-ev-udl" class="text-slate-600">UDL: ideas &amp; reasoning only</span>
        </div>
        <section data-scaffold-word-bank aria-labelledby="wb-h" class="bg-amber-50 border rounded-xl p-4">
          <div class="flex items-center gap-2 mb-2">
            <h2 id="wb-h" data-test="sf-wb-h" class="text-xs font-bold text-amber-900">Word bank</h2>
            <span data-scaffold-word-bank-count data-test="sf-wb-cnt" class="text-xs font-bold px-2 py-0.5 rounded-full border bg-white text-amber-900">1/2 used</span>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-word-bank-used="false" data-test="sf-wb-idle" class="min-h-11 px-3 py-1.5 rounded-full border text-sm font-semibold bg-white text-amber-950">evidence</button>
            <button type="button" data-word-bank-used="true" data-test="sf-wb-used" class="min-h-11 px-3 py-1.5 rounded-full border text-sm font-semibold bg-emerald-50 text-emerald-900"><span aria-hidden="true">✓</span> ecosystem</button>
          </div>
        </section>
        <div data-scaffolds-tier-filter role="group" aria-label="Filter level" class="flex flex-wrap items-center gap-2">
          <button type="button" data-tier-filter="all" aria-pressed="true" data-test="sf-tier-all" class="min-h-11 px-3 py-1 rounded-full text-xs font-bold border bg-slate-800 text-white">All (3)</button>
          <button type="button" data-tier-filter="emerging" aria-pressed="false" data-test="sf-tier-em" class="min-h-11 px-3 py-1 rounded-full text-xs font-bold border bg-sky-50 text-sky-800">Emerging (1)</button>
        </div>
        <div data-help-key="scaffolds_item" class="bg-white p-4 rounded-xl border space-y-2">
          <div class="flex items-center gap-2">
            <span data-test="sf-num" class="bg-rose-100 text-rose-800 font-bold px-2 py-1 rounded text-xs">1</span>
            <span data-scaffold-tier="emerging" data-test="sf-badge" class="px-2 py-0.5 rounded-full border text-xs font-bold bg-sky-50 text-sky-800">Emerging</span>
            <div data-scaffolds-dictate-wrap="true"><button type="button" data-test="sf-dictate" class="min-h-11 px-3 rounded !bg-slate-50/70 !text-slate-600 border text-xs font-bold">Dictate</button></div>
          </div>
          <p data-test="sf-stem" class="text-lg font-medium text-slate-800">One reason the author claims this is because ___.</p>
          <textarea data-test="sf-ta" aria-label="Student response 1" class="p-3 border rounded-lg text-sm bg-slate-50 text-slate-800">Plants use sunlight.</textarea>
        </div>
        <div data-help-key="scaffolds_paragraph_frame" class="bg-white p-4 rounded-xl border">
          <p class="text-lg text-slate-800">In summary, <input data-scaffolds-para-blank="true" data-test="sf-blank" aria-label="Blank 1" type="text" value="photosynthesis" class="min-h-11 border-b-2 text-indigo-700 font-bold bg-transparent px-2" /> powers the food web.</p>
        </div>
        <div data-scaffolds-rubric-box="true" class="bg-white p-4 rounded-xl border">
          <div class="rubric-container text-slate-700" data-test="sf-rubric">Claim is supported with two clear details.</div>
        </div>
        <div data-scaffolds-grader="true" class="bg-indigo-50 border rounded-xl p-4 space-y-2">
          <div data-scaffolds-grader-card="true" class="bg-white rounded-lg border p-4 space-y-2">
            <span data-test="sf-score" class="bg-indigo-100 text-indigo-800 font-black px-3 py-1 rounded-full">92/100</span>
            <div data-scaffolds-glow="true" class="bg-green-50 p-3 rounded border"><strong data-test="sf-glow" class="text-green-800">Strong textual evidence</strong></div>
            <div data-scaffolds-grow="true" class="bg-orange-50 p-3 rounded border"><strong data-test="sf-grow" class="text-orange-800">Add a concluding link</strong></div>
          </div>
          <button type="button" data-scaffolds-grade-another="true" data-test="sf-another" class="min-h-11 text-xs font-semibold text-indigo-700 underline">Grade Another Draft</button>
        </div>
      </div>
      <div role="status" data-sentence-frames-view="true" data-test="sf-empty" class="rounded-xl border bg-slate-50 p-4 text-slate-700 mt-2">No writing prompts are available.</div>
    `;

    const selectors = [
      '[data-test="sf-prog-open"]', '[data-test="sf-prog-done"]', '[data-test="sf-words"]', '[data-test="sf-saved"]',
      '[data-test="sf-retry"]', '[data-test="sf-reset"]', '[data-test="sf-listen"]', '[data-test="sf-copy"]',
      '[data-test="sf-grade-cta"]', '[data-test="sf-crisis"]', '[data-test="sf-ev-count"]', '[data-test="sf-ev-ok"]',
      '[data-test="sf-ev-udl"]', '[data-test="sf-wb-h"]', '[data-test="sf-wb-cnt"]', '[data-test="sf-wb-idle"]',
      '[data-test="sf-wb-used"]', '[data-test="sf-tier-all"]', '[data-test="sf-tier-em"]', '[data-test="sf-num"]',
      '[data-test="sf-badge"]', '[data-test="sf-dictate"]', '[data-test="sf-stem"]', '[data-test="sf-ta"]',
      '[data-test="sf-blank"]', '[data-test="sf-rubric"]', '[data-test="sf-score"]', '[data-test="sf-glow"]',
      '[data-test="sf-grow"]', '[data-test="sf-another"]', '[data-test="sf-empty"]',
    ];

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 1100 } });
    try {
      await verifyAcrossThemes(page, sfCss, html, selectors);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 24B: Concept Sort Panel passes >= 4.5:1 contrast & 0 axe violations across all 7 themes + portfolio HTML hardening', async () => {
    const csSrc = readFileSync('view_concept_sort_source.jsx', 'utf8');
    // Concept Sort portfolio is now 10-theme aware (Wave 30): color-scheme and footer muted
    // come from the active palette (light palette keeps AA-safe #475569 muted) with light print reset.
    expect(csSrc).toContain("color-scheme:' + p.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact");
    expect(csSrc).toContain("color:' + p.muted + ';text-align:center");
    expect(csSrc).toContain("muted: '#475569'");
    expect(csSrc).toContain('@media print{:root{color-scheme:light}');
    expect(csSrc).toContain('hover:bg-emerald-50 text-emerald-700');
    expect(csSrc).not.toContain('hover:bg-emerald-50 text-emerald-600');

    const csCss = extractCssFromConceptSort();
    const html = `
      <div class="space-y-4" data-help-key="concept_sort_panel">
        <h1>Concept Sort</h1>
        <div data-concept-sort-teacher-bar class="bg-indigo-50 p-4 rounded-lg border flex justify-between items-center gap-3">
          <div data-test="cs-goal" class="text-sm text-indigo-800"><strong>UDL Goal:</strong> Sort concepts by shared traits.</div>
          <button type="button" data-help-key="concept_sort_start_button" data-test="cs-preview" class="min-h-11 px-4 py-2 rounded-full text-xs font-bold bg-indigo-600 text-white">Preview Activity</button>
        </div>
        <div data-concept-sort-launch="true" class="p-6 bg-slate-50 rounded-xl border-2 border-dashed space-y-3">
          <h2 data-test="cs-ready-h" class="text-xl font-black text-slate-700">Ready to Sort Concepts?</h2>
          <p data-test="cs-ready-p" class="text-slate-600">Sort each card into the category where it fits best.</p>
          <div data-concept-sort-snapshot class="flex flex-wrap gap-2">
            <span data-test="cs-snap-cnt" class="text-xs font-bold text-indigo-800 bg-indigo-50 border rounded-full px-3 py-1">2 categories · 6 cards</span>
            <span data-test="cs-snap-cat" class="rounded-full bg-white border px-2.5 py-0.5 text-xs font-semibold text-slate-700">Producers</span>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-concept-sort-listen aria-pressed="false" data-test="cs-listen" class="min-h-11 px-4 py-2 rounded-xl border text-sm font-bold bg-white text-slate-800">Listen</button>
            <button type="button" data-concept-sort-reasoning-toggle aria-expanded="true" data-test="cs-reason-btn" class="min-h-11 px-4 py-2 rounded-xl border text-sm font-bold bg-indigo-100 text-indigo-950">Hide reasoning notes</button>
          </div>
          <div id="concept-sort-reasoning-panel" data-concept-sort-reasoning class="bg-white rounded-xl border p-4 space-y-2">
            <label for="cs-r-in" data-test="cs-r-lbl" class="text-xs font-bold text-indigo-900">Why did you group the cards this way?</label>
            <span data-concept-sort-reasoning-saved="true" data-test="cs-r-saved" class="text-xs font-semibold text-emerald-700">✓ Saved on this device</span>
            <textarea id="cs-r-in" data-test="cs-r-ta" class="text-sm border rounded-lg p-2 bg-white text-slate-800">Plants make food because of photosynthesis.</textarea>
            <div data-concept-sort-reasoning-audit class="flex flex-wrap gap-2 text-xs">
              <span data-test="cs-aud-cat" class="rounded-full bg-indigo-50 border px-2.5 py-0.5 font-bold text-indigo-900">1/2 categories named</span>
              <span data-test="cs-aud-rule" class="rounded-full bg-emerald-50 border px-2.5 py-0.5 font-bold text-emerald-900">✓ Sorting rule explained</span>
            </div>
            <button type="button" data-concept-sort-download-portfolio data-test="cs-dl" class="min-h-11 rounded-lg border bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-900">Download Sort Portfolio</button>
          </div>
        </div>
        <div data-concept-sort-review-bar="true" class="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border rounded-xl p-3">
          <div data-test="cs-rev-h" class="text-sm font-black text-amber-800">Pre-Activity Review</div>
          <div data-help-key="concept_sort_image_scale" class="flex items-center gap-2 bg-white/80 border rounded-full px-2 py-1 min-h-11">
            <span data-test="cs-scale-v" class="text-xs text-amber-800">2.00×</span>
            <button type="button" data-concept-sort-reset-scale="true" data-test="cs-scale-rst" class="min-h-11 px-2 text-xs text-amber-800 underline">Reset</button>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <input type="search" data-concept-sort-filter data-test="cs-filter" aria-label="Filter cards" value="oak" class="min-h-11 rounded-full border bg-white px-3 text-xs text-slate-800" />
          <button type="button" data-concept-sort-filter-clear data-test="cs-fclear" aria-label="Clear filter" class="min-h-11 min-w-11 rounded-full text-slate-700 text-xs font-bold">✕</button>
        </div>
        <div data-help-key="concept_sort_category" class="bg-white rounded-xl border-2">
          <div data-concept-sort-cat-header="true" class="flex items-center gap-2 px-3 py-2 text-indigo-800 bg-indigo-50">
            <button type="button" data-concept-sort-edit="category" data-test="cs-cat-edit" class="min-h-11 font-bold text-sm">Producers</button>
            <button type="button" data-test="cs-cat-add" class="min-h-11 px-3 py-1 rounded-full bg-white/70 text-xs font-bold border">＋ Add</button>
          </div>
          <div data-concept-sort-cat-body="true" class="p-2 space-y-2 bg-slate-50/50">
            <div data-help-key="concept_sort_item" class="bg-white p-2 rounded-lg border flex flex-wrap items-center gap-2">
              <button type="button" data-concept-sort-edit="item" data-test="cs-item-edit" class="min-h-11 text-sm text-slate-700">Oak tree</button>
              <select data-concept-sort-action data-test="cs-item-sel" aria-label="Move category" class="min-h-11 text-sm bg-white border rounded px-2 text-slate-700"><option>Producers</option></select>
              <button type="button" data-concept-sort-action data-test="cs-act-regen" class="min-h-11 px-2 rounded text-sm text-indigo-700">Regen</button>
              <button type="button" data-concept-sort-action data-test="cs-act-img" class="min-h-11 px-2 rounded text-sm text-purple-700">Image</button>
              <button type="button" data-concept-sort-action data-test="cs-act-up" class="min-h-11 px-2 rounded text-sm text-emerald-700">Upload</button>
              <button type="button" data-concept-sort-action data-test="cs-act-del" class="min-h-11 px-2 rounded text-sm text-rose-700">Delete</button>
            </div>
            <div data-concept-sort-editor class="p-2 flex flex-wrap gap-2">
              <input type="text" data-test="cs-ed-in" aria-label="Edit item" value="Oak tree" class="min-h-11 rounded border bg-white px-3 text-sm text-slate-900" />
              <button type="button" data-test="cs-ed-save" class="min-h-11 rounded bg-indigo-700 px-3 text-sm font-bold text-white">Save</button>
              <button type="button" data-test="cs-ed-cancel" class="min-h-11 rounded border bg-white px-3 text-sm font-bold text-slate-800">Cancel</button>
            </div>
            <div data-concept-sort-add-item-row="true" class="flex items-center gap-2 bg-emerald-50 border rounded-lg p-2">
              <input type="text" data-test="cs-add-in" aria-label="New item" value="Fern" class="min-h-11 text-xs bg-white border rounded px-2 text-slate-800" />
              <button type="button" data-test="cs-add-ok" class="min-h-11 px-3 bg-emerald-700 text-white rounded text-xs font-bold">Add</button>
            </div>
          </div>
        </div>
        <button type="button" data-help-key="concept_sort_add_category" data-test="cs-add-cat" class="min-h-11 rounded-xl border-2 border-dashed bg-white text-sm font-bold text-slate-700 px-4">＋ Add category</button>
      </div>
    `;

    const selectors = [
      '[data-test="cs-goal"]', '[data-test="cs-preview"]', '[data-test="cs-ready-h"]', '[data-test="cs-ready-p"]',
      '[data-test="cs-snap-cnt"]', '[data-test="cs-snap-cat"]', '[data-test="cs-listen"]', '[data-test="cs-reason-btn"]',
      '[data-test="cs-r-lbl"]', '[data-test="cs-r-saved"]', '[data-test="cs-r-ta"]', '[data-test="cs-aud-cat"]',
      '[data-test="cs-aud-rule"]', '[data-test="cs-dl"]', '[data-test="cs-rev-h"]', '[data-test="cs-scale-v"]',
      '[data-test="cs-scale-rst"]', '[data-test="cs-filter"]', '[data-test="cs-fclear"]', '[data-test="cs-cat-edit"]',
      '[data-test="cs-cat-add"]', '[data-test="cs-item-edit"]', '[data-test="cs-item-sel"]', '[data-test="cs-act-regen"]',
      '[data-test="cs-act-img"]', '[data-test="cs-act-up"]', '[data-test="cs-act-del"]', '[data-test="cs-ed-in"]',
      '[data-test="cs-ed-save"]', '[data-test="cs-ed-cancel"]', '[data-test="cs-add-in"]', '[data-test="cs-add-ok"]',
      '[data-test="cs-add-cat"]',
    ];

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 1100 } });
    try {
      await verifyAcrossThemes(page, csCss, html, selectors);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 24C: ConceptSortGame interactive modal passes >= 4.5:1 contrast & 0 axe violations across all 7 themes', async () => {
    const gamesSrc = readFileSync('games_source.jsx', 'utf8');
    expect(gamesSrc).toContain('text-xs text-indigo-100');
    expect(gamesSrc).toContain('text-xs font-bold text-red-800 text-center leading-tight');
    expect(gamesSrc).toContain('text-xs font-bold text-green-800 text-center');
    expect(gamesSrc).toContain('text-center text-indigo-700 text-xs font-bold');

    const gamesCss = extractCssFromGames();
    const html = `
      <div role="dialog" aria-labelledby="csg-title" data-help-key="concept_sort_game" class="bg-slate-50 flex flex-col gap-3 p-4 rounded-xl">
        <div data-game-header="true" class="p-4 bg-indigo-600 text-white flex justify-between items-center rounded-xl">
          <div>
            <h1 id="csg-title" data-test="csg-title" class="font-bold text-lg">Concept Sort</h1>
            <p data-test="csg-sub" class="text-xs text-indigo-100">Drag or move each card into its matching group.</p>
          </div>
          <div class="flex items-center gap-2">
            <div data-cs-score-pill="true" data-test="csg-score" class="bg-indigo-800/50 px-4 py-1.5 rounded-full border text-sm font-bold">100 pts</div>
            <button type="button" data-test="csg-close" aria-label="Close" class="min-w-11 min-h-11 rounded-full bg-indigo-700 text-white font-bold">✕</button>
          </div>
        </div>
        <div role="alert" data-concept-sort-unplayable="true" data-test="csg-unplay" class="p-4 bg-amber-50 border-2 rounded-xl text-amber-900 text-sm font-bold">Needs at least one category and card.</div>
        <div data-help-key="concept_sort_bucket" class="bg-slate-100 rounded-xl border-2 border-dashed p-4 space-y-2">
          <div data-cs-bucket-header="true" data-test="csg-bhead" class="p-3 rounded-lg font-bold border bg-blue-100 text-blue-900">Producers</div>
          <div data-cs-card-state="idle" class="p-3 rounded-lg border-2 bg-blue-50"><p data-test="csg-card-idle" class="text-sm font-bold text-slate-800">Oak tree</p></div>
          <div data-cs-card-state="selected" class="p-3 rounded-lg border-2 bg-yellow-50"><p data-test="csg-card-sel" class="text-sm font-bold text-slate-800">Moss</p></div>
          <div data-cs-card-state="correct" class="p-3 rounded-lg border-2 bg-green-50">
            <p data-test="csg-card-ok" class="text-sm font-bold text-slate-800">Sunflower</p>
            <div data-test="csg-card-ok-mark" class="mt-1 text-xs font-bold text-green-800">✓</div>
          </div>
          <div data-cs-card-state="wrong" class="p-3 rounded-lg border-2 border-dashed bg-red-50 space-y-1">
            <p data-test="csg-card-err" class="text-sm font-bold text-slate-800">Mushroom</p>
            <div data-test="csg-card-err-lbl" class="text-xs font-bold text-red-800">✗ → Decomposers</div>
            <div data-test="csg-card-ai" class="p-1.5 bg-indigo-50 border rounded text-xs text-indigo-900">Fungi break down dead matter.</div>
            <details open data-help-key="concept_sort_authored_explanation" class="rounded border bg-white text-sm text-indigo-900 p-2">
              <summary data-test="csg-why-sum" class="font-bold">Why?</summary>
              <p data-test="csg-why-body">Decomposers recycle nutrients back to soil.</p>
            </details>
          </div>
          <button type="button" data-move-here="true" data-test="csg-move" class="min-h-11 px-4 py-2 bg-indigo-100 text-indigo-800 font-bold text-xs rounded-lg border-2">Move here</button>
        </div>
        <div data-help-key="concept_sort_deck" class="bg-white border-t p-4 rounded-xl space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <h2 data-test="csg-deck-h" class="text-sm font-bold text-slate-600">Unsorted Cards (2)</h2>
            <button type="button" data-test="csg-toggle" class="min-h-11 rounded-full border bg-white px-3 text-xs font-bold text-slate-600">Hide cards</button>
            <span data-test="csg-try" class="text-xs font-bold text-amber-800 bg-amber-50 border px-2 py-0.5 rounded-full">Try 2</span>
            <div data-cs-scale-pill="true" class="flex items-center gap-2 px-2 py-1 bg-slate-50 border rounded-full"><span data-test="csg-scale" class="text-xs text-indigo-700">2.00×</span></div>
            <button type="button" data-help-key="concept_sort_reset" data-test="csg-reset" class="min-h-11 px-4 rounded-full text-xs font-bold bg-white text-slate-600 border">Reset Board</button>
            <button type="button" data-help-key="concept_sort_check_answers" data-test="csg-check" class="min-h-11 px-6 rounded-full text-xs font-bold bg-indigo-600 text-white">Check Answers</button>
            <button type="button" data-help-key="concept_sort_retry_incorrect" data-test="csg-retry" class="min-h-11 px-4 rounded-full text-xs font-bold bg-amber-700 text-white">Fix the 1 incorrect</button>
          </div>
          <div data-cs-add-card="true" class="bg-slate-50 border-2 border-dashed rounded-lg p-3 flex flex-wrap items-center gap-2">
            <input data-help-key="concept_sort_add_item" data-test="csg-add-in" aria-label="Add card" value="Algae" class="min-h-11 text-xs bg-white border rounded px-2 text-slate-800" />
            <div data-test="csg-gen" class="text-indigo-700 text-xs font-bold">Generating card...</div>
          </div>
        </div>
      </div>
    `;

    const selectors = [
      '[data-test="csg-title"]', '[data-test="csg-sub"]', '[data-test="csg-score"]', '[data-test="csg-close"]',
      '[data-test="csg-unplay"]', '[data-test="csg-bhead"]', '[data-test="csg-card-idle"]', '[data-test="csg-card-sel"]',
      '[data-test="csg-card-ok"]', '[data-test="csg-card-ok-mark"]', '[data-test="csg-card-err"]', '[data-test="csg-card-err-lbl"]',
      '[data-test="csg-card-ai"]', '[data-test="csg-why-sum"]', '[data-test="csg-why-body"]', '[data-test="csg-move"]',
      '[data-test="csg-deck-h"]', '[data-test="csg-toggle"]', '[data-test="csg-try"]', '[data-test="csg-scale"]',
      '[data-test="csg-reset"]', '[data-test="csg-check"]', '[data-test="csg-retry"]', '[data-test="csg-add-in"]',
      '[data-test="csg-gen"]',
    ];

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 1100 } });
    try {
      await verifyAcrossThemes(page, gamesCss, html, selectors);
    } finally {
      await page.close();
    }
  }, 60_000);
});
