// @vitest-environment jsdom
import { afterAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
const TestUtils = require(resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = React.act || TestUtils.act;

window.React = React;
globalThis.React = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const makeIcon = (name) => function IconStub(props = {}) {
  const { size = 14, className = '', ...rest } = props;
  return React.createElement(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, className, 'data-icon': name, 'aria-hidden': 'true', ...rest },
    React.createElement('circle', { cx: 12, cy: 12, r: 9 }),
  );
};
window.AlloIcons = new Proxy({}, { get: (_, k) => makeIcon(String(k)) });

let browser;
afterAll(async () => {
  await browser?.close();
}, 60_000);

async function getBrowser() {
  if (!browser) browser = await chromium.launch({ headless: true });
  return browser;
}

function loadModuleOnce(check, file) {
  if (!check()) {
    const code = readFileSync(resolve(process.cwd(), file), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(code)();
  }
}

function ensureStyleFromMount(Comp, props = {}) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  try {
    act(() => {
      root.render(React.createElement(Comp, props));
    });
  } catch (_) {}
  try { act(() => root.unmount()); } catch (_) {}
  host.remove();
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
  function auditAllVisibleText(root) {
    const issues = [];
    let checked = 0;
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,summary,figcaption,li,strong,em,th,td,input,select,textarea,div');
    for (const el of nodes) {
      if (el.closest('[hidden]') || el.classList.contains('sr-only')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      const isFormControl = el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA';
      let directText = '';
      if (isFormControl) {
        if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'range') continue;
        directText = (el.value || el.options?.[el.selectedIndex]?.text || '').trim();
      } else {
        for (const child of el.childNodes) {
          if (child.nodeType === 3) directText += child.nodeValue;
        }
        directText = directText.trim();
      }
      if (!directText || !/[A-Za-z0-9✓✗◐]/.test(directText)) continue;
      checked++;
      const ratio = contrastRatio(el);
      const fontSize = parseFloat(cs.fontSize) || 14;
      const fontWeight = parseInt(cs.fontWeight, 10) || 400;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const minRatio = isLarge ? 3.0 : 4.5;
      if (ratio < minRatio) {
        issues.push({
          tag: el.tagName.toLowerCase(),
          text: directText.slice(0, 60),
          ratio: Number(ratio.toFixed(2)),
          minRatio,
          color: cs.color,
          bg: effectiveBg(el).map(v => Math.round(v)).join(','),
          cls: String(el.className || '').slice(0, 80),
        });
      }
    }
    return { checked, issues };
  }
`;

const RT_TOKENS = readFileSync('app_styles_source.jsx', 'utf8')
  .split('\n')
  .filter(line => /^\s*\[data-reading-theme="(?:warm|sepia|blue|green|rose|dyslexia|dim|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
  .join('\n');

const UTILITY_SHIM = `
  *{box-sizing:border-box;}
  body{margin:0;padding:18px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;background:#f8fafc;color:#0f172a;}
  button,input,select,textarea{font:inherit;}
  button{background-color:transparent;border:0;color:inherit;cursor:pointer;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffff00;}
  ${RT_TOKENS}
  [data-reading-theme="warm"] body,[data-reading-theme="dim"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dark"] body{background:#0f172a;color:#f8fafc;}
  [data-reading-theme="highContrast"] body{background:#000000;color:#ffff00;}
  .w-full{width:100%;} .w-80{width:20rem;} .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2\\.5{padding:.625rem;} .p-2{padding:.5rem;} .p-1\\.5{padding:.375rem;} .p-1{padding:.25rem;}
  .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;} .px-1\\.5{padding-left:.375rem;padding-right:.375rem;}
  .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mt-4{margin-top:1rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .justify-between{justify-content:space-between;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;}
  .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-md{border-radius:.375rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;}
  .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;} .font-serif{font-family:Georgia,serif;}
  .bg-white{background-color:#ffffff;} .bg-white\\/60{background-color:rgba(255,255,255,.6);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-50\\/80{background-color:rgba(238,242,255,.8);} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-900{background-color:#312e81;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-700{background-color:#047857;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-200\\/60{background-color:rgba(253,230,138,.6);} .bg-amber-200\\/50{background-color:rgba(253,230,138,.5);}
  .bg-yellow-50{background-color:#fefce8;} .bg-yellow-100{background-color:#fef9c3;}
  .bg-orange-50{background-color:#fff7ed;} .bg-orange-100{background-color:#ffedd5;} .bg-orange-700{background-color:#c2410c;}
  .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;} .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-700{background-color:#be123c;}
  .bg-teal-100{background-color:#ccfbf1;} .bg-blue-100{background-color:#dbeafe;} .bg-purple-100{background-color:#f3e8ff;}
  .bg-gradient-to-r.from-indigo-50{background-image:linear-gradient(to right,#eef2ff,#f0f9ff,#f5f3ff);}
  .bg-gradient-to-r.from-amber-50{background-image:linear-gradient(to right,#fffbeb,#fff7ed);}
  .border-slate-100{border-color:#f1f5f9;} .border-slate-200{border-color:#e2e8f0;} .border-slate-300{border-color:#cbd5e1;} .border-slate-400{border-color:#94a3b8;}
  .border-indigo-100{border-color:#e0e7ff;} .border-indigo-200{border-color:#c7d2fe;} .border-indigo-300{border-color:#a5b4fc;}
  .border-emerald-100{border-color:#d1fae5;} .border-emerald-200{border-color:#a7f3d0;} .border-emerald-300{border-color:#6ee7b7;}
  .border-green-200{border-color:#bbf7d0;} .border-green-400{border-color:#4ade80;} .border-green-500{border-color:#22c55e;}
  .border-amber-100{border-color:#fef3c7;} .border-amber-200{border-color:#fde68a;} .border-amber-300{border-color:#fcd34d;}
  .border-yellow-100{border-color:#fef9c3;} .border-orange-200{border-color:#fed7aa;} .border-orange-300{border-color:#fdba74;}
  .border-red-400{border-color:#f87171;} .border-rose-300{border-color:#fda4af;} .border-teal-200{border-color:#99f6e4;}
  .text-white{color:#ffffff;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;} .text-indigo-200{color:#c7d2fe;}
  .text-emerald-950{color:#022c22;} .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;}
  .text-green-900{color:#14532d;} .text-green-800{color:#166534;} .text-green-700{color:#15803d;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;}
  .text-yellow-900{color:#713f12;} .text-yellow-800{color:#854d0e;}
  .text-orange-950{color:#431407;} .text-orange-900{color:#7c2d12;} .text-orange-800{color:#9a3412;}
  .text-red-900{color:#7f1d1d;} .text-red-700{color:#b91c1c;} .text-rose-900{color:#881337;} .text-rose-700{color:#be123c;}
  .text-teal-800{color:#115e59;} .text-teal-700{color:#0f766e;} .text-sky-700{color:#0369a1;} .text-blue-700{color:#1d4ed8;} .text-purple-700{color:#7e22ce;} .text-violet-700{color:#6d28d9;}
`;

const THEMES = [
  { name: 'light', htmlAttrs: '', bodyCls: '' },
  { name: 'rt-warm', htmlAttrs: 'data-reading-theme="warm"', bodyCls: '' },
  { name: 'rt-dim', htmlAttrs: 'data-reading-theme="dim"', bodyCls: '' },
  { name: 'rt-dark', htmlAttrs: 'data-reading-theme="dark"', bodyCls: '' },
  { name: 'rt-highContrast', htmlAttrs: 'data-reading-theme="highContrast"', bodyCls: '' },
  { name: 'theme-dark', htmlAttrs: '', bodyCls: 'theme-dark' },
  { name: 'theme-contrast', htmlAttrs: '', bodyCls: 'theme-contrast' },
];

describe('Wave 27 — Quiz, Outline, Note-Taking & Glossary WCAG/Theme/Export QA', () => {
  it('Wave 27A: Quiz & Assessment Hub passes >=4.5:1 contrast & 0 axe violations across all 7 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.QuizView, 'view_quiz_module.js');
    ensureStyleFromMount(window.AlloModules.QuizView, { generatedContent: { id: 'q1', type: 'quiz', data: { questions: [] } }, t: (k) => k });
    const quizCss = document.getElementById('allo-quiz-view-a11y-css')?.textContent || '';
    expect(quizCss).toContain('[data-quiz-view="true"]');
    expect(quizCss).toContain('data-reading-theme');

    const quizHtml = `
      <main data-quiz-view="true" class="space-y-4">
        <div class="bg-white p-6 rounded-xl border border-slate-400 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h1 class="text-xl font-bold text-slate-900">Photosynthesis Mastery Check</h1>
            <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">Question 1 of 5</span>
          </div>
          <p class="font-bold text-slate-800">Which organelle converts sunlight into chemical energy?</p>
          <div class="space-y-2">
            <button type="button" aria-pressed="true" class="min-h-11 w-full p-3 rounded-xl text-left font-bold bg-green-100 border-2 border-green-500 text-green-900">A. Chloroplast</button>
            <button type="button" aria-pressed="false" class="min-h-11 w-full p-3 rounded-xl text-left font-bold bg-red-100 border-2 border-red-400 text-red-900">B. Ribosome</button>
            <button type="button" aria-pressed="false" class="min-h-11 w-full p-3 rounded-xl text-left font-bold bg-white border border-slate-300 text-slate-800">C. Golgi apparatus</button>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="min-h-11 text-xs font-bold px-3 py-1.5 rounded-lg bg-yellow-100 text-yellow-900">Hide explanation</button>
            <button type="button" class="min-h-11 text-xs font-bold px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700">Reveal answer</button>
            <button type="button" class="min-h-11 text-xs font-bold px-3 py-1.5 rounded-lg bg-indigo-600 text-white">Submit response</button>
          </div>
          <div class="p-4 bg-yellow-50 border border-yellow-100 rounded-xl">
            <p class="text-sm text-slate-700">Chloroplasts contain chlorophyll pigments that absorb light energy.</p>
          </div>
          <div data-quiz-key-check="confirmed" class="p-3 border rounded-lg text-xs bg-yellow-50 border-yellow-100 text-yellow-800">Answer guide verified against the source passage.</div>
          <div data-quiz-key-check="disputed" class="p-3 border rounded-lg text-xs bg-rose-50 border-rose-300 text-rose-900">
            <p class="font-bold">Key disputed</p>
            <button type="button" class="min-h-11 mt-2 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white">Use suggested key</button>
          </div>
          <table class="w-full text-sm">
            <thead><tr class="bg-slate-100"><th scope="col" class="px-2 py-1.5 text-slate-700">Student</th><th scope="col" class="px-2 py-1.5 text-slate-700">Q1</th><th scope="col" class="px-2 py-1.5 text-slate-700">Q2</th><th scope="col" class="px-2 py-1.5 text-slate-700">Q3</th></tr></thead>
            <tbody>
              <tr class="border-t border-slate-200">
                <th scope="row" class="px-2 py-1.5 text-slate-800">Maya Lin</th>
                <td class="px-2 py-1.5"><span class="text-emerald-700 font-bold">✓</span></td>
                <td class="px-2 py-1.5"><span class="text-rose-700 font-bold">✗</span></td>
                <td class="px-2 py-1.5"><span class="text-amber-800 font-bold">◐</span></td>
              </tr>
            </tbody>
          </table>
          <div class="rounded-xl border-2 border-amber-300 bg-amber-50 p-4">
            <p class="text-xs italic text-amber-900">"Chlorophyll"</p>
            <p class="text-sm text-slate-800">Pigment molecule responsible for absorbing red and blue light.</p>
          </div>
        </div>
        <section class="bg-indigo-900 text-white p-6 rounded-2xl">
          <h2 class="text-xl font-bold mb-2">Class Discussion Reflection</h2>
          <p class="text-base text-indigo-200">How does photosynthesis connect to cellular respiration?</p>
        </section>
      </main>
    `;

    const br = await getBrowser();
    const page = await br.newPage({ viewport: { width: 1200, height: 1400 } });
    let totalChecked = 0;
    try {
      for (const theme of THEMES) {
        await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttrs}><head><style>${UTILITY_SHIM}\n${quizCss}</style></head><body class="${theme.bodyCls}">${quizHtml}</body></html>`);
        await page.addScriptTag({ content: axe.source });
        const res = await page.evaluate(async (helper) => {
          // eslint-disable-next-line no-new-func
          const fn = new Function('root', helper + '; return auditAllVisibleText(root);');
          const c = fn(document.body);
          const axeRes = await window.axe.run(document.body);
          return { checked: c.checked, issues: c.issues, axeViolations: axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.length, html: v.nodes[0]?.html?.slice(0, 120) })) };
        }, CONTRAST_HELPER_SOURCE);
        totalChecked += res.checked;
        expect(res.issues, `QuizView contrast issues in ${theme.name}: ${JSON.stringify(res.issues)}`).toEqual([]);
        expect(res.axeViolations, `QuizView axe violations in ${theme.name}: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
      }
      expect(totalChecked).toBeGreaterThan(100);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 27B: Outline & Note-Taking Templates pass >=4.5:1 contrast & 0 axe violations across all 7 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.OutlineView, 'view_outline_module.js');
    loadModuleOnce(() => window.AlloModules?.NoteTakingView, 'note_taking_templates_module.js');
    ensureStyleFromMount(window.AlloModules.NoteTakingView, { data: { templateType: 'cornell-notes' }, onChange: () => {}, t: (k) => k });
    const outlineCss = document.getElementById('allo-outline-a11y-css')?.textContent || '';
    const notesCss = document.getElementById('allo-notetaking-a11y-css')?.textContent || '';
    expect(outlineCss).toContain('[data-outline-view="true"]');
    expect(notesCss).toContain('[data-note-taking-dialog="true"]');

    const combinedHtml = `
      <main class="space-y-4">
        <section data-outline-view="true" class="space-y-3">
          <div class="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
            <h1 class="text-xl font-bold text-slate-900">Ecosystem Energy Outline</h1>
            <div data-organizer-udl-goal="true" class="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-900">UDL Goal: Organize cause-and-effect relationships visually.</div>
            <div class="flex flex-wrap gap-2">
              <button type="button" aria-pressed="true" class="min-h-11 px-3 py-1.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300 text-xs font-bold">Stop</button>
              <button type="button" data-outline-download-study="true" class="min-h-11 px-3 py-1.5 rounded-full bg-white text-orange-900 border border-orange-300 text-xs font-bold">Study Sheet HTML</button>
              <button type="button" class="min-h-11 px-3 py-1.5 rounded-full bg-white text-indigo-700 border border-indigo-200 text-xs font-bold">View in 3D</button>
              <button type="button" class="min-h-11 px-3 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">Regenerate</button>
            </div>
            <p data-outline-edit-banner="true" role="status" class="rounded-xl border border-orange-300 bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-950">Editing organizer wording — change titles below.</p>
            <div class="bg-white p-4 rounded-xl border border-indigo-100 space-y-2">
              <h2 class="text-lg font-bold text-indigo-900">Producers</h2>
              <p class="text-sm text-slate-600">Review and curate concepts before generating the diagram.</p>
              <input aria-label="Add concept" type="text" value="Chlorophyll" class="px-3 py-2 rounded-xl border-2 border-indigo-300 text-sm bg-slate-50 text-slate-900" />
              <button type="button" class="min-h-11 w-full p-3 font-bold bg-indigo-600 text-white rounded-xl">Create Interactive Diagram</button>
            </div>
          </div>
        </section>

        <section data-help-key="cornell_notes_panel" class="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div data-cornell-study-bar="true" class="rounded-xl border border-indigo-200 bg-indigo-50 p-3 flex flex-wrap gap-2 items-center">
            <span class="text-xs font-bold text-indigo-900">Cornell Study Mode</span>
            <button type="button" aria-pressed="true" class="min-h-11 px-3 py-1.5 rounded-full bg-indigo-700 text-white text-xs font-bold">Hide Notes</button>
            <button type="button" aria-pressed="false" class="min-h-11 px-3 py-1.5 rounded-full bg-white text-indigo-800 border border-indigo-300 text-xs font-bold">Reveal All</button>
          </div>
          <table class="w-full text-sm">
            <thead><tr class="bg-slate-100"><th scope="col" class="p-2 text-slate-700">Cue / Question</th><th scope="col" class="p-2 text-slate-700">Notes</th></tr></thead>
            <tbody>
              <tr class="border-t border-slate-200">
                <td class="p-2"><textarea aria-label="Cue column" class="w-full p-2 border border-slate-300 rounded bg-white text-slate-900">Why are leaves green?</textarea></td>
                <td class="p-2"><textarea aria-label="Notes column" class="w-full p-2 border border-slate-300 rounded bg-white text-slate-900">Chlorophyll reflects green wavelengths.</textarea></td>
              </tr>
            </tbody>
          </table>
          <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <strong>Coaching feedback:</strong> Strong inference cue connecting pigment to wavelength.
          </div>
        </section>

        <section data-note-taking-dialog="true" role="dialog" aria-label="My Study Notebook" class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div class="p-4 border-b border-slate-200 bg-gradient-to-r from-indigo-50">
            <div class="text-xs font-bold text-indigo-700 uppercase">My Notebook</div>
            <h2 class="text-xl font-black text-slate-800">Notebook</h2>
            <p class="text-xs text-slate-600">Find your notes, Anchor Charts, and Memory Aids in one place.</p>
          </div>
          <div class="p-4 flex flex-wrap gap-2 bg-white">
            <button type="button" aria-pressed="true" class="min-h-11 px-3 py-1.5 text-xs font-bold rounded-full border bg-indigo-700 text-white">All <span>(4)</span></button>
            <button type="button" aria-pressed="false" class="min-h-11 px-3 py-1.5 text-xs font-bold rounded-full border bg-white text-slate-700 border-slate-300">Cornell Notes <span>(2)</span></button>
            <button type="button" data-notebook-download-html="true" class="min-h-11 px-3 py-1.5 text-xs font-bold rounded-full bg-indigo-600 text-white">Download Study Pack HTML</button>
          </div>
        </section>
      </main>
    `;

    const br = await getBrowser();
    const page = await br.newPage({ viewport: { width: 1200, height: 1500 } });
    let totalChecked = 0;
    try {
      for (const theme of THEMES) {
        await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttrs}><head><style>${UTILITY_SHIM}\n${outlineCss}\n${notesCss}</style></head><body class="${theme.bodyCls}">${combinedHtml}</body></html>`);
        await page.addScriptTag({ content: axe.source });
        const res = await page.evaluate(async (helper) => {
          // eslint-disable-next-line no-new-func
          const fn = new Function('root', helper + '; return auditAllVisibleText(root);');
          const c = fn(document.body);
          const axeRes = await window.axe.run(document.body);
          return { checked: c.checked, issues: c.issues, axeViolations: axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.length, html: v.nodes[0]?.html?.slice(0, 120) })) };
        }, CONTRAST_HELPER_SOURCE);
        totalChecked += res.checked;
        expect(res.issues, `Outline+Notes contrast issues in ${theme.name}: ${JSON.stringify(res.issues)}`).toEqual([]);
        expect(res.axeViolations, `Outline+Notes axe violations in ${theme.name}: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
      }
      expect(totalChecked).toBeGreaterThan(100);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 27C: Glossary Health Check, Self-Test Study Bar, Phonics Popup & Flashcards pass >=4.5:1 & 0 axe violations across all 7 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.GlossaryView, 'view_glossary_module.js');
    const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');
    ensureStyleFromMount(window.AlloModules.GlossaryView, glossaryMediaProps());
    const glossaryCss = Array.from(document.head.querySelectorAll('style'))
      .map(s => s.textContent || '')
      .filter(txt => txt.includes('data-glossary-word-list') || txt.includes('data-glossary-flashcard-dialog'))
      .join('\n');
    expect(glossaryCss).toContain('data-glossary-flashcard-dialog');
    expect(glossaryCss).toContain('glossary_health_check');

    const glossaryHtml = `
      <main data-glossary-view="true" class="space-y-4">
        <h1 class="text-2xl font-bold">Ecosystems Vocabulary Studio</h1>

        <div data-help-key="glossary_health_check" class="rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-bold text-amber-900 text-sm">Glossary Health Check</span>
              <span data-hc-badge="true" class="text-xs text-amber-900 bg-amber-200/60 px-2 py-0.5 rounded-full font-medium">5/5 — Grade 6</span>
            </div>
            <button type="button" data-hc-btn="reanalyze" class="min-h-11 px-3 text-xs font-bold text-amber-900 bg-amber-200/50 rounded-full">Re-analyze</button>
          </div>
          <p class="text-sm text-amber-900 italic">Definitions match sixth-grade science targets with strong context sentences.</p>
          <div class="flex flex-wrap items-center gap-2">
            <span data-hc-label="true" class="text-xs font-bold text-slate-600 uppercase">Grade Level</span>
            <span data-hc-grade="ok" class="text-sm font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Grade 6</span>
            <span class="text-xs font-semibold text-emerald-800">✓ Appropriate</span>
            <span class="text-xs font-semibold text-amber-900">May need adjustment</span>
          </div>
          <div data-hc-card="true" class="bg-white/60 rounded-md px-2.5 py-1.5 border border-amber-100 flex items-center justify-between gap-2">
            <span class="text-sm font-semibold text-slate-800">"Stomata"</span>
            <button type="button" data-hc-btn="add" class="min-h-11 text-xs font-bold bg-indigo-100 text-indigo-800 px-3 py-2 rounded-full">Add</button>
          </div>
        </div>

        <div data-glossary-study-bar="true" class="rounded-xl border border-indigo-200 bg-indigo-50/80 p-3 space-y-2">
          <div class="flex flex-wrap gap-2">
            <button type="button" aria-pressed="true" class="min-h-11 rounded-lg border border-indigo-700 bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white">All (6)</button>
            <button type="button" aria-pressed="false" class="min-h-11 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900">Review again (2)</button>
          </div>
          <div data-glossary-study-complete="true" role="status" class="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-950">All 6 words mastered!</div>
        </div>

        <div data-glossary-phonics-popup="true" role="dialog" aria-labelledby="glossary-phonics-popup-title" class="bg-white p-4 rounded-xl border-2 border-emerald-200 w-80 space-y-2">
          <h2 id="glossary-phonics-popup-title" class="font-black text-emerald-900 text-2xl">Chloroplast</h2>
          <div data-phonics-panel="true" class="bg-emerald-50 p-3 rounded-lg border border-emerald-100">
            <div data-phonics-label="true" class="text-xs font-bold text-emerald-700 uppercase">Phonetic Spelling</div>
            <div class="text-lg font-serif italic text-slate-800">/KLAWR-uh-plast/</div>
          </div>
          <div data-phonics-panel="true" class="bg-slate-50 p-2.5 rounded border border-slate-100 flex gap-1 items-center">
            <span data-phonics-syllable="true" data-phonics-stressed="true" class="bg-emerald-100 px-1.5 rounded border-2 border-emerald-600 text-sm font-black text-emerald-950">chlo</span>
            <span data-phonics-dot="true" class="text-emerald-700 font-bold" aria-hidden="true">•</span>
            <span data-phonics-syllable="true" class="bg-white px-1.5 rounded border border-slate-400 text-sm font-bold text-slate-700">ro</span>
          </div>
        </div>

        <div data-glossary-flashcard-dialog="true" role="dialog" aria-label="Flashcard Study Deck" class="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
          <div data-flashcard-face="front" class="rounded-xl border border-slate-200 bg-white p-5">
            <h2 class="text-2xl font-black text-slate-900">Photosynthesis</h2>
            <p class="text-base text-slate-600">Process plants use to turn sunlight into glucose.</p>
          </div>
          <div data-flashcard-face="back" class="rounded-xl bg-indigo-700 text-white p-5">
            <h3 class="text-xl font-bold text-white">Fotosíntesis</h3>
            <p class="text-base text-indigo-200">Proceso mediante el cual las plantas producen glucosa.</p>
          </div>
          <div data-flashcard-summary="true" class="rounded-xl border border-slate-200 bg-slate-50 p-3 flex gap-3">
            <div data-flashcard-summary-stat="known" class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">Known: 5</div>
            <div data-flashcard-summary-stat="learning" class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">Still learning: 1</div>
          </div>
        </div>
      </main>
    `;

    const br = await getBrowser();
    const page = await br.newPage({ viewport: { width: 1200, height: 1500 } });
    let totalChecked = 0;
    try {
      for (const theme of THEMES) {
        await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttrs}><head><style>${UTILITY_SHIM}\n${glossaryCss}</style></head><body class="${theme.bodyCls}">${glossaryHtml}</body></html>`);
        await page.addScriptTag({ content: axe.source });
        const res = await page.evaluate(async (helper) => {
          // eslint-disable-next-line no-new-func
          const fn = new Function('root', helper + '; return auditAllVisibleText(root);');
          const c = fn(document.body);
          const axeRes = await window.axe.run(document.body);
          return { checked: c.checked, issues: c.issues, axeViolations: axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.length, html: v.nodes[0]?.html?.slice(0, 120) })) };
        }, CONTRAST_HELPER_SOURCE);
        totalChecked += res.checked;
        expect(res.issues, `GlossaryView contrast issues in ${theme.name}: ${JSON.stringify(res.issues)}`).toEqual([]);
        expect(res.axeViolations, `GlossaryView axe violations in ${theme.name}: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
      }
      expect(totalChecked).toBeGreaterThan(100);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 27D: All 4 HTML exporters (Quiz Portfolio, Outline Study Sheet, Study Notebook, Glossary Study/Self-Quiz) pass >=4.5:1 & 0 axe violations across all 10 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.QuizView, 'view_quiz_module.js');
    loadModuleOnce(() => window.AlloModules?.OutlineView, 'view_outline_module.js');
    loadModuleOnce(() => window.AlloModules?.NoteTakingHelpers, 'note_taking_templates_module.js');
    loadModuleOnce(() => window.AlloModules?.GlossaryView, 'view_glossary_module.js');

    const ALL_10_THEMES = ['default', 'warm', 'sepia', 'blue', 'green', 'rose', 'dyslexia', 'dim', 'dark', 'highContrast'];
    const br = await getBrowser();
    const ctx = await br.newContext({ viewport: { width: 920, height: 900 }, bypassCSP: true });
    const page = await ctx.newPage();
    let totalDocs = 0;

    try {
      for (const readingTheme of ALL_10_THEMES) {
        const docs = [
          {
            label: 'quiz-portfolio',
            html: window.AlloModules.QuizView.helpers.quizBuildPortfolioHtml({
              title: 'Photosynthesis Check',
              studentName: 'Maya Lin',
              includeAnswerKey: true,
              readingTheme,
              data: {
                questions: [
                  { type: 'mcq', question: 'Which organelle makes glucose?', options: ['Chloroplast', 'Nucleus'], correctAnswer: 'Chloroplast', explanation: 'Chloroplasts capture light.' },
                  { type: 'mcq', question: 'What gas is released?', options: ['Oxygen', 'Nitrogen'], correctAnswer: 'Oxygen', explanation: 'Oxygen is released during light reactions.' },
                ],
                reflections: [{ text: 'What helped you remember?' }],
              },
              mcqAnswers: { 0: 0, 1: 1 },
              reflectionAnswers: { 0: { submittedText: 'Visual diagrams helped me connect the steps.' } },
            }),
          },
          {
            label: 'outline-study',
            html: window.AlloModules.OutlineView.helpers.outlineBuildStudyHtml({
              title: 'Ecosystem Energy Flow',
              studentName: 'Maya Lin',
              studentNotes: 'Producers start every food web.',
              readingTheme,
              data: {
                main: 'Ecosystem Energy Flow',
                structureType: 'Concept Map',
                branches: [
                  { title: 'Producers', items: ['Capture solar energy', 'Produce glucose'] },
                  { title: 'Consumers', items: ['Obtain energy from food'] },
                ],
              },
            }),
          },
          {
            label: 'notebook-study-packet',
            html: window.AlloModules.NoteTakingHelpers.buildStudyPacketHtml([
              {
                id: 'n1',
                title: 'Photosynthesis Cornell Notes',
                data: {
                  templateType: 'cornell-notes',
                  topic: 'Photosynthesis',
                  rows: [{ cue: 'What is chlorophyll?', notes: 'Green pigment absorbing sunlight.' }],
                  summary: 'Plants convert sunlight into chemical energy.',
                  feedback: { strength: 'Clear cue questions.', growthNudge: 'Add one inference question.', grounding: { hasGroundedEvidence: true, citedParagraphs: [1] } },
                },
              },
            ], { title: 'My Study Notebook', studentName: 'Maya Lin', readingTheme, teacherCommentsById: { n1: [{ text: 'Great synthesis!' }] } }),
          },
          {
            label: 'glossary-study-sheet',
            html: window.AlloModules.GlossaryView.helpers.glossaryBuildStudySheetHtml({
              title: 'Science Vocabulary',
              selfCheck: false,
              readingTheme,
              items: [
                { term: 'Chloroplast', tier: 'Domain-Specific', definition: 'Plant organelle where photosynthesis occurs.', example: 'Leaf cells contain many chloroplasts.', translations: { Spanish: 'Cloroplasto: orgánulo vegetal.' } },
              ],
            }),
          },
          {
            label: 'glossary-self-quiz',
            html: window.AlloModules.GlossaryView.helpers.glossaryBuildStudySheetHtml({
              title: 'Science Self-Quiz',
              selfCheck: true,
              readingTheme,
              items: [
                { term: 'Chloroplast', tier: 'Domain-Specific', definition: 'Plant organelle where photosynthesis occurs.' },
              ],
            }),
          },
        ];

        for (const doc of docs) {
          expect(doc.html, `${doc.label} (${readingTheme}) CSP`).toContain('Content-Security-Policy');
          expect(doc.html, `${doc.label} (${readingTheme}) print-color-adjust`).toContain('print-color-adjust:exact');
          expect(doc.html, `${doc.label} (${readingTheme}) print light reset`).toContain('@media print{:root{color-scheme:light}');
          const expectedScheme = (readingTheme === 'dark' || readingTheme === 'highContrast') ? 'color-scheme:dark' : 'color-scheme:light';
          expect(doc.html, `${doc.label} (${readingTheme}) color-scheme`).toContain(expectedScheme);

          await page.setContent(doc.html);
          await page.addScriptTag({ content: axe.source });
          const res = await page.evaluate(async (helper) => {
            // eslint-disable-next-line no-new-func
            const fn = new Function('root', helper + '; return auditAllVisibleText(root);');
            const c = fn(document.body);
            const axeRes = await window.axe.run(document.body);
            return { checked: c.checked, issues: c.issues, axeViolations: axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.length })) };
          }, CONTRAST_HELPER_SOURCE);
          expect(res.checked).toBeGreaterThan(3);
          expect(res.issues, `${doc.label} contrast issues in ${readingTheme}: ${JSON.stringify(res.issues)}`).toEqual([]);
          expect(res.axeViolations, `${doc.label} axe violations in ${readingTheme}: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
          totalDocs++;
        }
      }
      expect(totalDocs).toBe(50);
    } finally {
      await ctx.close();
    }
  }, 120_000);
});
