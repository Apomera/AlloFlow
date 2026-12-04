// @vitest-environment jsdom
import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { act, mountGame } from './helpers/games_live_harness.js';

let browser;
const activeMounts = [];

afterAll(async () => {
  cleanup();
  await browser?.close();
}, 60_000);

async function getBrowser() {
  if (!browser) browser = await chromium.launch({ headless: true });
  return browser;
}

function mount(name, props) {
  const m = mountGame(name, props);
  activeMounts.push(m);
  return m;
}

function cleanup() {
  while (activeMounts.length) {
    const m = activeMounts.pop();
    m.unmount();
  }
}

const fireEvent = {
  click(el) {
    act(() => {
      el.click();
    });
  },
};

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
  function contrastColors(fgStr, bgEl) {
    const fgRaw = parseRgba(fgStr) || [0, 0, 0, 1];
    const bg = effectiveBg(bgEl);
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
  button,input,select{font:inherit;}
  button{background-color:transparent;border:0;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffff00;}
  ${RT_TOKENS}
  [data-reading-theme="warm"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dim"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dark"] body{background:#0f172a;color:#f8fafc;}
  [data-reading-theme="highContrast"] body{background:#000000;color:#ffff00;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;} .p-1{padding:.25rem;}
  .px-8{padding-left:2rem;padding-right:2rem;} .px-6{padding-left:1.5rem;padding-right:1.5rem;} .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2{padding-left:.5rem;padding-right:.5rem;} .px-1\\.5{padding-left:.375rem;padding-right:.375rem;}
  .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mt-4{margin-top:1rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;} .ms-1{margin-inline-start:.25rem;}
  .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;} .w-11{width:2.75rem;} .h-11{height:2.75rem;} .w-6{width:1.5rem;} .h-6{height:1.5rem;}
  .rounded-3xl{border-radius:1.5rem;} .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-md{border-radius:.375rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-4{border:4px solid #cbd5e1;} .border-b-4{border-bottom:4px solid #cbd5e1;} .border-b-2{border-bottom:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-t-2{border-top:2px solid #cbd5e1;} .border-dashed{border-style:dashed;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .inline-block{display:inline-block;} .grid{display:grid;} .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr));} .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .justify-between{justify-content:space-between;} .justify-center{justify-content:center;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1{gap:.25rem;} .gap-1\\.5{gap:.375rem;}
  .space-y-4 > * + *{margin-top:1rem;} .space-y-2 > * + *{margin-top:.5rem;} .space-y-1\\.5 > * + *{margin-top:.375rem;}
  .text-4xl{font-size:2.25rem;} .text-3xl{font-size:1.875rem;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .underline{text-decoration:underline;} .uppercase{text-transform:uppercase;}
  .bg-white{background-color:#ffffff;} .bg-white\\/95{background-color:rgba(255,255,255,.95);} .bg-white\\/90{background-color:rgba(255,255,255,.9);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-200\\/50{background-color:rgba(226,232,240,.5);}
  .bg-slate-950\\/35{background-color:rgba(2,6,23,.35);} .bg-slate-950\\/30{background-color:rgba(2,6,23,.3);} .bg-slate-950\\/25{background-color:rgba(2,6,23,.25);}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-200\\/80{background-color:rgba(199,210,254,.8);} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-800{background-color:#3730a3;} .bg-indigo-800\\/70{background-color:rgba(55,48,163,.7);}
  .bg-purple-50{background-color:#faf5ff;} .bg-purple-100{background-color:#f3e8ff;} .bg-purple-700{background-color:#7e22ce;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-400{background-color:#fbbf24;} .bg-amber-700{background-color:#b45309;} .bg-amber-800{background-color:#92400e;}
  .bg-emerald-50\\/70{background-color:rgba(236,253,245,.7);} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-700{background-color:#047857;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;} .bg-green-200{background-color:#bbf7d0;} .bg-green-700{background-color:#15803d;}
  .bg-orange-50\\/80{background-color:rgba(255,247,237,.8);} .bg-orange-100{background-color:#ffedd5;} .bg-orange-200\\/80{background-color:rgba(254,215,170,.8);} .bg-orange-700{background-color:#c2410c;} .bg-orange-800{background-color:#9a3412;}
  .bg-teal-50\\/80{background-color:rgba(240,253,250,.8);} .bg-teal-100{background-color:#ccfbf1;} .bg-teal-200\\/80{background-color:rgba(153,246,228,.8);} .bg-teal-700{background-color:#0f766e;}
  .bg-cyan-50\\/80{background-color:rgba(236,254,255,.8);} .bg-cyan-100{background-color:#cffafe;} .bg-cyan-200\\/80{background-color:rgba(165,243,252,.8);} .bg-cyan-700{background-color:#0e7490;}
  .bg-rose-50\\/70{background-color:rgba(255,241,242,.7);} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-100\\/95{background-color:rgba(255,228,230,.95);} .bg-rose-700{background-color:#be123c;}
  .bg-blue-50{background-color:#eff6ff;} .bg-blue-100{background-color:#dbeafe;} .bg-blue-100\\/95{background-color:rgba(219,234,254,.95);}
  .bg-red-50{background-color:#fef2f2;} .bg-red-700{background-color:#b91c1c;}
  .bg-sky-50\\/70{background-color:rgba(240,249,255,.7);} .bg-sky-700{background-color:#0369a1;}
  .bg-violet-50\\/70{background-color:rgba(245,243,255,.7);} .bg-violet-600{background-color:#7c3aed;} .bg-violet-700{background-color:#6d28d9;}
  .bg-black\\/10{background-color:rgba(0,0,0,.1);}
  .bg-gradient-to-r.from-orange-700{background-color:#c2410c;}
  .bg-gradient-to-r.from-cyan-700{background-color:#0e7490;}
  .bg-gradient-to-r.from-emerald-700{background-color:#047857;}
  .bg-gradient-to-r.from-rose-700{background-color:#be123c;}
  .bg-gradient-to-r.from-violet-700{background-color:#6d28d9;}
  .bg-gradient-to-r.from-amber-800{background-color:#92400e;}
  .bg-gradient-to-r.from-indigo-700{background-color:#4338ca;}
  .bg-gradient-to-r.from-indigo-600{background-color:#4f46e5;}
  .text-white{color:#ffffff;} .text-white\\/95{color:rgba(255,255,255,.95);}
  .text-yellow-100{color:#fef9c3;} .text-yellow-200{color:#fef08a;} .text-yellow-300{color:#fde047;}
  .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;}
  .text-indigo-50{color:#eef2ff;} .text-indigo-100{color:#e0e7ff;} .text-indigo-600{color:#4f46e5;} .text-indigo-700{color:#4338ca;} .text-indigo-800{color:#3730a3;} .text-indigo-900{color:#312e81;}
  .text-green-700{color:#15803d;} .text-green-800{color:#166534;} .text-green-900{color:#14532d;}
  .text-amber-700{color:#b45309;} .text-amber-800{color:#92400e;} .text-amber-900{color:#78350f;} .text-amber-950{color:#451a03;}
  .text-purple-700{color:#7e22ce;} .text-purple-800{color:#6b21a8;}
  .text-rose-700{color:#be123c;} .text-rose-800{color:#9f1239;}
  .text-blue-800{color:#1e40af;} .text-blue-900{color:#1e3a8a;}
  .text-orange-800{color:#9a3412;} .text-orange-900{color:#7c2d12;}
  .text-teal-800{color:#115e59;} .text-teal-900{color:#134e4a;}
  .text-cyan-800{color:#155e75;} .text-cyan-900{color:#164e63;}
  .text-emerald-800{color:#065f46;} .text-emerald-900{color:#064e3b;}
  .text-red-800{color:#991b1b;}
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

async function verifyAcrossThemes(page, css, html, selectors, extraCheck = null) {
  for (const theme of THEMES) {
    await page.setContent(
      `<!doctype html><html lang="en" ${theme.htmlAttr}><head><meta charset="utf-8"><title>Wave 25</title><style>${UTILITY_SHIM}\n${css}</style></head><body class="${theme.bodyClass}"><main>${html}</main></body></html>`,
      { waitUntil: 'load' },
    );
    await page.addScriptTag({ content: axe.source + '\n' + CONTRAST_HELPER_SOURCE });
    const report = await page.evaluate(async ({ sels, extra }) => {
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
      if (extra) {
        const fn = new Function('contrastRatio', 'contrastColors', 'effectiveBg', extra);
        const extraFails = fn(contrastRatio, contrastColors, effectiveBg) || [];
        failures.push(...extraFails);
      }
      const axeRes = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return {
        failures,
        axeViolations: axeRes.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`),
      };
    }, { sels: selectors, extra: extraCheck });
    expect(report.failures, `${theme.name} contrast/style failures`).toEqual([]);
    expect(report.axeViolations, `${theme.name} axe violations`).toEqual([]);
  }
}

describe('Wave 25: All remaining organizer & sort games in games_source.jsx', () => {
  it('Compiled games_module.js renders all 13 remaining organizer/sort games with Wave 25 semantic hooks & Light contrast fixes', () => {
    // 1. TimelineGame
    const tl = mount('TimelineGame', {
      data: { progressionLabel: 'Chronological', items: [{ event: 'Seed germinates', date: 'Day 1' }, { event: 'Sprout emerges', date: 'Day 5' }, { event: 'Flower blooms', date: 'Day 20' }] },
      onClose: () => {},
    });
    expect(tl.container.querySelector('[data-organizer-game="timeline"]')).toBeTruthy();
    expect(tl.container.querySelector('[data-game-header="true"]')).toBeTruthy();
    expect(tl.container.querySelector('[data-org-score="true"]')).toBeTruthy();
    expect(tl.container.querySelector('[data-org-card="true"]')).toBeTruthy();
    expect(tl.container.querySelector('[data-org-primary-btn="true"]')).toBeTruthy();
    expect(tl.container.querySelector('[data-speak-btn="true"]')).toBeTruthy();
    expect(tl.container.innerHTML).not.toContain('opacity-60');
    expect(tl.container.innerHTML).not.toContain('opacity-70');
    cleanup();

    // 2. VennGame (including Move dialog + DiagramSortTip + fixed Shared label opacity)
    const vn = mount('VennGame', {
      data: [{ text: 'Has chloroplasts', zone: 'setA' }, { text: 'Has nucleus', zone: 'shared' }, { text: 'Has centrioles', zone: 'setB' }],
      titles: { setA: { text: 'Plant Cell' }, setB: { text: 'Animal Cell' } },
      onClose: () => {},
    });
    expect(vn.container.querySelector('[data-organizer-game="venn"]')).toBeTruthy();
    expect(vn.container.querySelector('[data-game-header="true"]')).toBeTruthy();
    expect(vn.container.querySelector('[data-diagram-sort-tip]')).toBeTruthy();
    const sharedHeading = vn.container.querySelector('[data-help-key="venn_drop_zone_shared"] h4');
    expect(sharedHeading?.className).not.toContain('opacity-60');
    cleanup();

    // 3. CauseEffectSortGame
    const ce = mount('CauseEffectSortGame', {
      data: { causes: ['Deforestation'], effects: ['Soil erosion'] },
      topicTitle: 'Ecosystems',
      onClose: () => {},
    });
    expect(ce.container.querySelector('[data-organizer-game="cause-effect"]')).toBeTruthy();
    expect(ce.container.querySelector('[data-org-score="true"]')?.className).toContain('bg-slate-950/35');
    expect(ce.container.innerHTML).not.toContain('bg-white/30');
    expect(ce.container.innerHTML).not.toContain('text-white/70');
    cleanup();

    // 4. TChartSortGame
    const tc = mount('TChartSortGame', {
      data: { leftTitle: 'Mitosis', rightTitle: 'Meiosis', leftItems: ['2 daughter cells'], rightItems: ['4 gametes'] },
      topicTitle: 'Cell Division',
      onClose: () => {},
    });
    expect(tc.container.querySelector('[data-organizer-game="tchart"]')).toBeTruthy();
    expect(tc.container.querySelector('[data-org-zone-header="true"]')).toBeTruthy();
    cleanup();

    // 5-8. ConceptMapSortGame, ProblemSolutionSortGame, FishboneSortGame, OutlineSortGame (upgraded gradients!)
    const branches = [{ title: 'Branch A', items: ['Detail 1'] }, { title: 'Branch B', items: ['Detail 2'] }];
    for (const [compName, expectedGrad] of [
      ['ConceptMapSortGame', 'from-emerald-700 to-teal-700'],
      ['ProblemSolutionSortGame', 'from-rose-700 to-pink-700'],
      ['FishboneSortGame', 'from-violet-700 to-fuchsia-700'],
      ['OutlineSortGame', 'from-amber-800 to-orange-800'],
    ]) {
      const mb = mount(compName, { data: { branches }, topicTitle: 'Topic', onClose: () => {} });
      expect(mb.container.querySelector('[data-organizer-game="multi-bucket"]')).toBeTruthy();
      expect(mb.container.querySelector('[data-game-header="true"]')?.className).toContain(expectedGrad);
      cleanup();
    }

    // 9. PipelineBuilderGame
    const pb = mount('PipelineBuilderGame', {
      data: { steps: [{ title: 'Evaporation', items: ['Water warms'] }, { title: 'Condensation', items: ['Clouds form'] }] },
      topicTitle: 'Water Cycle',
      onClose: () => {},
    });
    expect(pb.container.querySelector('[data-organizer-game="pipeline"]')).toBeTruthy();
    expect(pb.container.querySelector('[data-pb-marker="idle"]')?.getAttribute('fill')).toBe('#4338ca');
    expect(pb.container.querySelector('[data-org-primary-btn="true"]')?.className).toContain('min-h-11');
    cleanup();

    // 10-12. FrayerSortGame, SeeThinkWonderSortGame, StoryMapSortGame (MultiZoneSortGame + surface GameThemeToggle!)
    const fr = mount('FrayerSortGame', {
      data: {
        main: 'Osmosis',
        branches: [
          { title: 'Definition', items: ['Diffusion of water across a membrane'] },
          { title: 'Characteristics', items: ['Passive transport'] },
          { title: 'Examples', items: ['Plant roots absorbing water'] },
          { title: 'Non-Examples', items: ['Active sodium pump'] },
        ],
      },
      onClose: () => {},
    });
    expect(fr.container.querySelector('[data-organizer-game="multi-zone"]')).toBeTruthy();
    expect(fr.container.querySelector('[data-org-modal="true"]')).toBeTruthy();
    const themeToggleBtn = fr.container.querySelector('button[aria-label*="Toggle theme"], button[title="Light Mode"]');
    expect(themeToggleBtn, 'MultiZoneSortGame must render surface-variant GameThemeToggle').toBeTruthy();
    expect(themeToggleBtn.className).toContain('bg-slate-100');
    expect(themeToggleBtn.className).not.toContain('text-white');
    cleanup();

    const stw = mount('SeeThinkWonderSortGame', {
      data: { branches: [{ title: 'See', items: ['Leaf turns yellow'] }, { title: 'Think', items: ['Lack of nitrogen'] }, { title: 'Wonder', items: ['What helps recovery?'] }] },
      onClose: () => {},
    });
    expect(stw.container.querySelector('[data-organizer-game="multi-zone"]')).toBeTruthy();
    cleanup();

    const sm = mount('StoryMapSortGame', {
      data: { branches: [{ title: 'Exposition', items: ['Intro'] }, { title: 'Rising Action', items: ['Conflict'] }, { title: 'Climax', items: ['Peak'] }, { title: 'Falling Action', items: ['Aftermath'] }, { title: 'Resolution', items: ['Ending'] }] },
      onClose: () => {},
    });
    expect(sm.container.querySelector('[data-organizer-game="multi-zone"]')).toBeTruthy();
    expect(sm.container.innerHTML).toContain('bg-red-700');
    cleanup();

    // 13. SyntaxScramble
    const sy = mount('SyntaxScramble', {
      text: 'Plants convert sunlight into chemical energy every day.',
      onClose: () => {},
    });
    expect(sy.container.querySelector('[data-organizer-game="syntax"]')).toBeTruthy();
    expect(sy.container.querySelector('[data-org-chip="pool"]')).toBeTruthy();
    fireEvent.click(sy.container.querySelector('[data-org-chip="pool"]'));
    expect(sy.container.querySelector('[data-org-chip="placed"]')).toBeTruthy();
    cleanup();
  });

  it('Wave 25A: TimelineGame + GameReviewScreen + VennGame + CauseEffectSortGame pass >= 4.5:1 & 0 axe across all 7 themes', async () => {
    const css = extractCssFromGames();
    const html = `
      <div class="space-y-4">
        <div role="region" aria-label="Timeline Game Preview" data-organizer-game="timeline" class="bg-slate-50 rounded-2xl border">
          <div data-game-header="true" class="p-4 bg-indigo-600 text-white flex flex-wrap justify-between items-center gap-3">
            <div>
              <h1 data-test="tl-h1" class="font-bold text-lg">Timeline Challenge</h1>
              <p data-test="tl-desc" class="text-xs text-indigo-50">Arrange events from earliest to latest</p>
            </div>
            <div class="flex items-center gap-2">
              <div data-org-score="true" data-test="tl-score" class="bg-indigo-800/70 px-4 py-1.5 rounded-full border text-sm font-bold text-white">120 pts</div>
              <button type="button" data-test="tl-close" class="min-h-11 px-3 py-1.5 rounded-full text-xs font-bold text-white">Close</button>
            </div>
          </div>
          <div data-org-canvas="true" class="p-4 bg-slate-100 space-y-2">
            <div data-org-banner="true" data-test="tl-banner" class="px-4 py-2 bg-slate-100 border rounded-lg text-slate-800 text-sm font-medium">Answer revealed — no points this round.</div>
            <div data-org-pill="true" data-test="tl-pill" class="bg-white/95 px-4 py-2 rounded-full border text-indigo-700 text-xs font-bold uppercase">Drag events into order</div>
            <div data-org-accent-pill="true" data-test="tl-order" class="bg-indigo-700 text-white px-4 py-1.5 rounded-full text-xs font-bold"><span class="text-indigo-100">Order by:</span> Chronological</div>
            <div data-org-status-pill="true" data-test="tl-stat" class="bg-amber-50 text-amber-800 border px-3 py-1 rounded-full text-xs font-bold">2 / 3 in correct position</div>
            <div data-org-card="true" data-org-state="idle" class="p-4 rounded-2xl border-2 bg-blue-50 text-blue-900">
              <span data-org-badge="true" data-test="tl-num" class="inline-flex w-6 h-6 items-center justify-center rounded-full bg-black/10 text-slate-800 text-xs font-black">1</span>
              <button type="button" data-org-card-btn="true" data-test="tl-card-idle" class="min-h-11 px-2 py-2 font-bold text-sm text-blue-900">Seed germinates</button>
              <button type="button" data-speak-btn="true" data-speaking="false" data-test="tl-speak" aria-label="Read aloud" class="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs">S</button>
              <button type="button" data-org-why-btn="true" data-test="tl-why" class="min-h-11 px-3 py-1 rounded bg-white/90 border text-xs font-bold text-indigo-700">Why?</button>
              <div data-org-explain="true" data-test="tl-exp" class="mt-2 p-2 bg-indigo-50 border rounded text-xs text-indigo-900">Germination happens before flowering.</div>
            </div>
            <div data-org-card="true" data-org-state="won" class="p-4 rounded-2xl border-2 bg-green-50 text-green-900">
              <span data-org-date="true" data-test="tl-date" class="inline-block px-2 py-0.5 rounded text-xs font-black bg-green-100 text-green-800">Day 1</span>
              <div data-test="tl-won-txt" class="text-sm font-bold text-green-900">Seed germinates</div>
              <div data-test="tl-won-en" class="text-xs italic text-green-800">La semilla germina</div>
            </div>
            <div data-game-review="true" class="bg-white rounded-2xl border-2">
              <div data-game-header="true" class="bg-gradient-to-r from-indigo-700 p-4 text-white">
                <h2 data-test="rev-h" class="text-xl font-black">Timeline Review</h2>
                <span data-org-score="true" data-test="rev-pts" class="bg-slate-950/35 px-3 py-1 rounded-full text-sm font-bold text-white">120 pts</span>
              </div>
              <div class="p-3 space-y-2">
                <div data-review-row="correct" class="p-3 rounded-xl border-2 bg-green-50 flex items-center gap-2">
                  <span data-review-badge="correct" data-test="rev-ok-b" class="w-6 h-6 rounded-full inline-flex items-center justify-center bg-green-700 text-white text-xs font-black">✓</span>
                  <div data-test="rev-ok-t" class="font-bold text-sm text-slate-800">1. Seed germinates</div>
                </div>
                <div data-review-row="incorrect" class="p-3 rounded-xl border-2 bg-red-50 flex items-center gap-2">
                  <span data-review-badge="incorrect" data-test="rev-err-b" class="w-6 h-6 rounded-full inline-flex items-center justify-center bg-red-700 text-white text-xs font-black">✗</span>
                  <div data-test="rev-err-t" class="font-bold text-sm text-slate-800">2. Flower blooms</div>
                </div>
              </div>
              <div data-game-review-footer="true" class="p-3 border-t flex gap-2">
                <button type="button" data-org-primary-btn="true" data-test="rev-again" class="min-h-11 px-5 py-2 rounded-full text-xs font-bold bg-indigo-600 text-white">Play Again</button>
                <button type="button" data-test="rev-close" class="min-h-11 px-5 py-2 rounded-full text-xs font-bold text-slate-700">Close</button>
              </div>
            </div>
          </div>
          <div data-org-bank="true" class="p-4 bg-white border-t flex flex-wrap gap-2 items-center justify-between">
            <span data-org-complete-status="true" data-test="tl-done" class="text-xs font-bold text-green-700 uppercase">Complete!</span>
            <div class="flex flex-wrap gap-2">
              <button type="button" data-org-hint-btn="true" data-test="tl-hint" class="min-h-11 px-4 py-2 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border">Hint (2 left)</button>
              <button type="button" data-org-danger-btn="true" data-test="tl-confirm" class="min-h-11 px-4 py-2 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border">Confirm show answer</button>
              <button type="button" data-org-primary-btn="true" data-test="tl-check" class="min-h-11 px-6 py-2 rounded-full text-xs font-bold bg-indigo-600 text-white">Check Order</button>
            </div>
          </div>
        </div>

        <div role="region" aria-label="Venn & Cause Effect Preview" data-organizer-game="cause-effect" class="bg-slate-50 rounded-2xl border">
          <div data-game-header="true" class="bg-gradient-to-r from-orange-700 p-4 text-white flex justify-between items-center gap-2">
            <div>
              <h2 data-test="ce-h" class="font-bold text-xl">Cause &amp; Effect Sort</h2>
              <p data-test="ce-sub" class="text-xs text-white/95">Ecosystems</p>
            </div>
            <div class="flex items-center gap-2">
              <div data-org-score="true" data-test="ce-score" class="min-h-11 flex items-center bg-slate-950/35 px-4 py-1 rounded-full font-bold text-yellow-100 border">Score: 30</div>
              <button type="button" data-test="ce-back" class="min-h-11 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-950/30 text-white border">Back</button>
            </div>
          </div>
          <div data-diagram-sort-help="" class="p-2">
            <button type="button" data-diagram-sort-tip="" data-test="tip-btn" class="min-h-11 px-3 py-2 rounded-lg border bg-amber-50 text-amber-900 font-bold text-sm">Hide tip</button>
            <div data-diagram-sort-hint="" data-test="tip-box" class="mt-2 bg-amber-100 border-2 text-amber-900 px-4 py-2 rounded-xl font-bold text-sm">Ask: did this cause another change?</div>
          </div>
          <div data-org-canvas="true" class="p-4 grid grid-cols-2 gap-3">
            <div data-org-zone="true" class="p-4 rounded-xl border bg-orange-50/80 space-y-2">
              <div data-org-zone-header="true" data-test="ce-zh-a" class="bg-orange-200/80 border-2 text-orange-900 font-black uppercase px-4 py-1.5 rounded-2xl text-xs">Causes</div>
              <div data-org-card="true" data-org-state="selected" class="bg-white rounded-xl border-2 p-1 flex items-center gap-1">
                <button type="button" data-org-card-btn="true" data-test="ce-sel" class="min-h-11 px-3 py-2 font-bold text-sm text-orange-800">Deforestation</button>
              </div>
              <div data-test="ce-empty-a" class="text-orange-800 italic text-xs">Drop causes here</div>
            </div>
            <div data-org-zone="venn" data-help-key="venn_drop_zone_a" class="p-4 rounded-xl border-4 bg-rose-100/95 space-y-2">
              <h3 data-org-zone-header="true" data-test="vn-shared" class="font-black text-purple-800 uppercase bg-white/95 px-3 py-1 rounded-full text-xs border inline-block">Both</h3>
              <button type="button" data-org-card="true" data-org-state="idle" data-test="vn-chip" class="min-h-11 bg-white text-rose-800 px-3 py-1.5 rounded-lg text-xs font-bold border">Chloroplasts</button>
            </div>
          </div>
          <div data-org-subdialog="true" class="p-4 bg-white rounded-2xl border-2 space-y-2">
            <h3 data-test="sub-h" class="text-2xl font-black text-indigo-600">Perfect!</h3>
            <p data-test="sub-pts" class="text-lg font-black text-amber-700">30 pts</p>
            <div class="flex flex-wrap gap-2">
              <button type="button" data-org-dest-btn="true" data-test="sub-dest" class="min-h-11 px-4 py-2 bg-orange-100 text-orange-800 rounded-xl font-bold text-xs border">Causes</button>
              <button type="button" data-org-inline-btn="true" data-test="sub-cancel" class="min-h-11 px-3 py-2 text-xs text-slate-700 underline">Cancel</button>
              <button type="button" data-org-danger-btn="true" data-test="ce-rst-confirm" class="min-h-11 px-4 py-1.5 rounded-full text-xs font-bold bg-rose-700 text-white border">Click again to confirm</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const selectors = [
      '[data-test="tl-h1"]', '[data-test="tl-desc"]', '[data-test="tl-score"]', '[data-test="tl-close"]',
      '[data-test="tl-banner"]', '[data-test="tl-pill"]', '[data-test="tl-order"]', '[data-test="tl-stat"]',
      '[data-test="tl-num"]', '[data-test="tl-card-idle"]', '[data-test="tl-speak"]', '[data-test="tl-why"]',
      '[data-test="tl-exp"]', '[data-test="tl-date"]', '[data-test="tl-won-txt"]', '[data-test="tl-won-en"]',
      '[data-test="rev-h"]', '[data-test="rev-pts"]', '[data-test="rev-ok-b"]', '[data-test="rev-ok-t"]',
      '[data-test="rev-err-b"]', '[data-test="rev-err-t"]', '[data-test="rev-again"]', '[data-test="rev-close"]',
      '[data-test="tl-done"]', '[data-test="tl-hint"]', '[data-test="tl-confirm"]', '[data-test="tl-check"]',
      '[data-test="ce-h"]', '[data-test="ce-sub"]', '[data-test="ce-score"]', '[data-test="ce-back"]',
      '[data-test="tip-btn"]', '[data-test="tip-box"]', '[data-test="ce-zh-a"]', '[data-test="ce-sel"]',
      '[data-test="ce-empty-a"]', '[data-test="vn-shared"]', '[data-test="vn-chip"]',
      '[data-test="sub-h"]', '[data-test="sub-pts"]', '[data-test="sub-dest"]', '[data-test="sub-cancel"]', '[data-test="ce-rst-confirm"]',
    ];

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 1400 } });
    try {
      await verifyAcrossThemes(page, css, html, selectors);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 25B: Outline/MultiBucket + PipelineBuilderGame + MultiZone/Frayer + SyntaxScramble pass >= 4.5:1 & 0 axe across all 7 themes', async () => {
    const css = extractCssFromGames();
    const html = `
      <div class="space-y-4">
        <div role="region" aria-label="Outline Sort Preview" data-organizer-game="multi-bucket" class="bg-slate-50 rounded-2xl border">
          <div data-game-header="true" class="bg-gradient-to-r from-amber-800 p-4 text-white flex justify-between items-center gap-2">
            <div>
              <h1 data-test="mb-h" class="font-bold text-xl">Outline Sort</h1>
              <p data-test="mb-sub" class="text-xs text-white/95">Photosynthesis</p>
            </div>
            <div data-org-score="true" data-test="mb-score" class="min-h-11 flex items-center bg-slate-950/35 px-4 py-1 rounded-full font-bold text-yellow-100 border">Score: 40</div>
          </div>
          <div data-org-canvas="true" class="p-4 grid grid-cols-2 gap-3">
            <div data-org-zone="true" class="p-4 rounded-2xl border-2 bg-white space-y-2">
              <div data-org-zone-header="true" data-test="mb-zh" class="flex items-center justify-center gap-2 font-black uppercase text-sm py-1.5 px-2 rounded-md bg-amber-100 text-amber-900 border"><span>Inputs</span></div>
              <div data-org-card="true" data-org-state="idle" class="flex items-center gap-1 rounded-lg bg-white border">
                <button type="button" data-org-card-btn="true" data-test="mb-item" class="min-h-11 px-3 py-2 text-xs font-bold text-amber-800">Sunlight</button>
              </div>
            </div>
          </div>
        </div>

        <div role="region" aria-label="Pipeline Builder Preview" data-organizer-game="pipeline" class="bg-slate-50 rounded-2xl border">
          <div data-game-header="true" class="bg-gradient-to-r from-indigo-700 p-4 text-white flex justify-between items-center gap-2">
            <div>
              <h2 data-test="pb-h" class="font-bold text-xl">Pipeline Builder</h2>
              <p data-test="pb-sub" class="text-xs text-white/95">Water Cycle</p>
            </div>
            <div class="flex items-center gap-2">
              <div data-org-score="true" data-test="pb-score" class="bg-slate-950/35 px-4 py-1 rounded-full font-bold text-yellow-100 border">Score: 50</div>
              <div data-org-score="true" data-test="pb-conn" class="text-xs text-white/95 bg-slate-950/25 px-3 py-1 rounded-full border font-bold">1/2 connections</div>
            </div>
          </div>
          <div data-org-canvas="true" class="p-4 space-y-3">
            <div data-org-accent-pill="true" data-test="pb-float" class="bg-indigo-700 text-white px-4 py-1.5 rounded-full font-bold text-sm inline-block">Click the NEXT step to connect</div>
            <svg width="200" height="24" aria-hidden="true">
              <path data-pb-arrow="idle" d="M 4 12 L 60 12" stroke="#4338ca" stroke-width="3" fill="none"/>
              <path data-pb-arrow="ok" d="M 70 12 L 130 12" stroke="#15803d" stroke-width="3" fill="none"/>
              <path data-pb-arrow="err" d="M 140 12 L 196 12" stroke="#dc2626" stroke-width="3" fill="none"/>
            </svg>
            <div class="grid grid-cols-2 gap-3">
              <div data-org-card="true" data-org-state="correct" class="p-4 rounded-2xl border-2 bg-green-50 space-y-1.5">
                <span data-pb-branch="done" data-test="pb-br-ok" class="inline-flex px-1.5 py-0.5 rounded-full text-xs font-black bg-green-700 text-white">2/2</span>
                <span data-pb-step-num="true" data-test="pb-num" class="inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-black bg-green-700 text-white">1</span>
                <h3 data-test="pb-node-ok" class="font-black text-slate-800 text-sm">Evaporation</h3>
                <p data-test="pb-li-ok" class="text-xs text-slate-700">Sun heats surface water</p>
              </div>
              <div data-org-card="true" data-org-state="incorrect" class="p-4 rounded-2xl border-2 bg-red-50 space-y-1.5">
                <span data-pb-branch="pending" data-test="pb-br-pend" class="inline-flex px-1.5 py-0.5 rounded-full text-xs font-black bg-amber-400 text-amber-950">0/2</span>
                <h3 data-test="pb-node-err" class="font-black text-slate-800 text-sm">Precipitation</h3>
              </div>
            </div>
          </div>
          <div data-org-bank="true" class="bg-white border-t-2 p-4 flex items-center justify-between gap-2">
            <p data-test="pb-inst" class="text-sm text-slate-700 font-bold">Click a step output then click another step</p>
            <div class="flex gap-2">
              <button type="button" data-test="pb-rst" class="min-h-11 px-4 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border">Reset</button>
              <button type="button" data-org-primary-btn="true" data-test="pb-chk" class="min-h-11 bg-gradient-to-r from-indigo-600 text-white px-6 py-2 rounded-full font-bold text-sm">Check (1/2)</button>
            </div>
          </div>
        </div>

        <div role="region" aria-label="MultiZone Frayer Preview" data-organizer-game="multi-zone">
          <div data-org-modal="true" class="bg-white rounded-2xl border p-4 space-y-3">
            <div data-org-modal-header="true" class="flex flex-wrap justify-between items-center gap-2">
              <div>
                <h2 data-test="mz-h" class="text-xl font-black text-slate-800">Frayer Model Sort</h2>
                <p data-test="mz-cap" class="text-xs text-slate-600 italic">Drag each item into the correct quadrant.</p>
              </div>
              <div class="flex items-center gap-2">
                <div data-org-score="true" data-test="mz-score" class="min-h-11 flex items-center bg-slate-100 px-3 py-1.5 rounded-full text-sm font-bold text-slate-800 border">Score: <span class="text-indigo-700 ms-1">20</span></div>
                <button type="button" data-test="mz-theme" class="min-h-11 px-3 py-2 rounded-full text-xs font-bold text-slate-700 bg-slate-100 border">Light</button>
                <button type="button" data-test="mz-rst" class="min-h-11 px-3 py-1.5 text-xs font-bold bg-amber-50 text-amber-800 border rounded-md">Reset</button>
              </div>
            </div>
            <div data-org-bank="true" class="bg-slate-50 border-2 border-dashed rounded-xl p-3">
              <div data-test="mz-bank-h" class="text-xs font-bold uppercase text-slate-700 mb-2">Bank (1 item remaining)</div>
              <div data-org-card="true" data-org-state="idle" class="inline-flex items-center gap-1 rounded-lg bg-white border-2">
                <button type="button" data-org-card-btn="true" data-test="mz-item" class="min-h-11 px-3 py-2 text-xs font-medium text-slate-800">Passive transport</button>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div data-org-zone="true" class="bg-rose-50/70 border-2 rounded-xl p-3">
                <h3 data-org-zone-header="true" data-test="mz-z-rose" class="bg-rose-700 text-white font-black text-sm uppercase py-1.5 px-2 rounded-md">Non-Examples</h3>
              </div>
              <div data-org-zone="true" class="bg-red-50/70 border-2 rounded-xl p-3">
                <h3 data-org-zone-header="true" data-test="mz-z-red" class="bg-red-700 text-white font-black text-sm uppercase py-1.5 px-2 rounded-md">Climax</h3>
              </div>
            </div>
          </div>
        </div>

        <div role="region" aria-label="Syntax Scramble Preview" data-organizer-game="syntax" data-org-modal="true" class="bg-white rounded-2xl border">
          <div data-game-header="true" class="bg-indigo-600 p-4 text-white flex justify-between items-center">
            <h2 data-test="sy-h" class="font-bold text-xl">Syntax Scramble</h2>
            <div data-org-score="true" data-test="sy-score" class="bg-indigo-800 px-3 py-1 rounded-full text-xs font-bold text-yellow-200 border">Score: 10</div>
          </div>
          <div data-org-canvas="true" class="p-4 bg-slate-50 space-y-3">
            <div data-org-zone="true" data-org-state="correct" class="p-3 rounded-xl border-2 border-dashed bg-green-50 flex flex-wrap gap-2">
              <button type="button" data-org-chip="correct" data-test="sy-ok" class="min-h-11 px-3 py-2 rounded-lg font-bold bg-green-100 text-green-800 border">Plants</button>
              <button type="button" data-org-chip="placed" data-test="sy-placed" class="min-h-11 px-3 py-2 rounded-lg font-bold bg-indigo-100 text-indigo-800 border">convert</button>
            </div>
            <button type="button" data-org-primary-btn="true" data-test="sy-next" class="min-h-11 bg-green-700 text-white px-6 py-2 rounded-full font-bold">Next Sentence</button>
            <div data-org-bank="true" class="p-3 bg-slate-200/50 rounded-xl border flex flex-wrap gap-2">
              <button type="button" data-org-chip="pool" data-test="sy-pool" class="min-h-11 bg-white text-slate-800 border border-b-4 px-4 py-2 rounded-lg font-bold">sunlight</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const selectors = [
      '[data-test="mb-h"]', '[data-test="mb-sub"]', '[data-test="mb-score"]', '[data-test="mb-zh"]', '[data-test="mb-item"]',
      '[data-test="pb-h"]', '[data-test="pb-sub"]', '[data-test="pb-score"]', '[data-test="pb-conn"]', '[data-test="pb-float"]',
      '[data-test="pb-br-ok"]', '[data-test="pb-num"]', '[data-test="pb-node-ok"]', '[data-test="pb-li-ok"]', '[data-test="pb-br-pend"]', '[data-test="pb-node-err"]',
      '[data-test="pb-inst"]', '[data-test="pb-rst"]', '[data-test="pb-chk"]',
      '[data-test="mz-h"]', '[data-test="mz-cap"]', '[data-test="mz-score"]', '[data-test="mz-theme"]', '[data-test="mz-rst"]', '[data-test="mz-bank-h"]', '[data-test="mz-item"]', '[data-test="mz-z-rose"]', '[data-test="mz-z-red"]',
      '[data-test="sy-h"]', '[data-test="sy-score"]', '[data-test="sy-ok"]', '[data-test="sy-placed"]', '[data-test="sy-next"]', '[data-test="sy-pool"]',
    ];

    // Also verify SVG non-text UI contrast (>= 3.0:1 per WCAG 1.4.11) on Pipeline arrows across every theme!
    const svgCheck = `
      const fails = [];
      const canvas = document.querySelector('[data-organizer-game="pipeline"] [data-org-canvas="true"]');
      for (const st of ['idle', 'ok', 'err']) {
        const p = document.querySelector('[data-pb-arrow="' + st + '"]');
        const stroke = getComputedStyle(p).stroke;
        const r = contrastColors(stroke, canvas);
        if (r < 3.0) fails.push('pipeline arrow ' + st + ' contrast ' + r.toFixed(2) + ':1 (' + stroke + ')');
      }
      return fails;
    `;

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 1500 } });
    try {
      await verifyAcrossThemes(page, css, html, selectors, svgCheck);
    } finally {
      await page.close();
    }
  }, 60_000);
});
