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
const ReactDOM = require(resolve(MODULES_DIR, 'react-dom'));
const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
const TestUtils = require(resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = React.act || TestUtils.act;

window.React = React;
window.ReactDOM = ReactDOM;
globalThis.React = React;
globalThis.ReactDOM = ReactDOM;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
if (!global.requestAnimationFrame) global.requestAnimationFrame = () => 0;
if (!global.cancelAnimationFrame) global.cancelAnimationFrame = () => {};
if (!window.requestAnimationFrame) window.requestAnimationFrame = () => 0;
if (!window.cancelAnimationFrame) window.cancelAnimationFrame = () => {};
window.useState = React.useState;
window.useEffect = React.useEffect;
window.useRef = React.useRef;
window.useMemo = React.useMemo;
window.useCallback = React.useCallback;

const makeIcon = (name) => function IconStub(props = {}) {
  const { size = 14, className = '', ...rest } = props;
  return React.createElement(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, className, 'data-icon': name, 'aria-hidden': 'true', ...rest },
    React.createElement('circle', { cx: 12, cy: 12, r: 9 }),
  );
};
window.AlloIcons = new Proxy({}, { get: (_, k) => makeIcon(String(k)) });
for (const iconName of ['Copy', 'Terminal', 'Languages', 'X', 'Check', 'Play', 'Pause', 'Volume2', 'Sparkles', 'Users', 'Send', 'ShieldCheck', 'AlertTriangle']) {
  window[iconName] = makeIcon(iconName);
  globalThis[iconName] = window[iconName];
}
window.sanitizeHtml = (s) => String(s || '');
if (!window.matchMedia) {
  window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} });
}

const UI_STRINGS = JSON.parse(readFileSync(resolve(process.cwd(), 'ui_strings.js'), 'utf8'));
const realT = (key, params) => {
  let value = String(key || '').split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), UI_STRINGS);
  if (typeof value !== 'string' || !value) return undefined;
  for (const name of Object.keys(params || {})) value = value.replace('{' + name + '}', String(params[name]));
  return value;
};
window.__alloT = realT;

let browser;
afterAll(async () => {
  await browser?.close();
}, 90_000);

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

function renderToMarkup(Comp, props = {}, afterRender = null) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  let html = '';
  try {
    act(() => {
      root.render(React.createElement(Comp, props));
    });
    if (typeof afterRender === 'function') {
      act(() => {
        afterRender(host);
      });
    }
    html = host.innerHTML;
  } finally {
    try { act(() => root.unmount()); } catch (_) {}
    host.remove();
  }
  return html;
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
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,b,th,td,input,select,textarea,div,code,kbd,dt,dd,output,small,pre');
    for (const el of nodes) {
      if (el.closest('[hidden]') || el.classList.contains('sr-only') || el.closest('[aria-hidden="true"]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[disabled],[aria-disabled="true"]')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      const isFormControl = el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA';
      let directText = '';
      if (isFormControl) {
        if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'range' || el.type === 'file' || el.type === 'color') continue;
        directText = (el.value || el.options?.[el.selectedIndex]?.text || '').trim();
      } else {
        for (const child of el.childNodes) {
          if (child.nodeType === 3) directText += child.nodeValue;
        }
        directText = directText.trim();
      }
      if (!directText || !/[A-Za-z0-9✓✗◐●]/.test(directText)) continue;
      checked++;
      const ratio = contrastRatio(el);
      const fontSize = parseFloat(cs.fontSize) || 14;
      const fontWeight = parseInt(cs.fontWeight, 10) || 400;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const min = isLarge ? 3.0 : 4.5;
      if (ratio < min - 0.05) {
        issues.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className || '').slice(0, 100),
          text: directText.slice(0, 70),
          fg: cs.color,
          bg: effectiveBg(el).map(Math.round).join(','),
          ratio: Number(ratio.toFixed(2)),
          min,
        });
      }
    }
    return { checked, issues };
  }
`;

const RT_TOKENS = readFileSync(resolve(process.cwd(), 'app_styles_source.jsx'), 'utf8')
  .split('\n')
  .filter((line) => /^\s*\[data-reading-theme="(?:warm|sepia|blue|green|rose|dyslexia|dim|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
  .join('\n');

const UTILITY_SHIM = `
  *{box-sizing:border-box;}
  body{margin:0;padding:18px;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;background:#f8fafc;color:#0f172a;}
  button,input,select,textarea{font:inherit;}
  button{background-color:transparent;border:0;color:inherit;cursor:pointer;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffffff;}
  ${RT_TOKENS}
  [data-reading-theme="warm"] body,[data-reading-theme="sepia"] body,[data-reading-theme="dim"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dark"] body{background:#0f172a;color:#f8fafc;}
  [data-reading-theme="highContrast"] body{background:#000000;color:#ffffff;}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
  .hidden{display:none;}
  .relative{position:relative;} .fixed{position:static;}
  .w-full{width:100%;} .max-w-md{max-width:28rem;} .max-w-2xl{max-width:42rem;} .max-w-4xl{max-width:56rem;} .max-w-5xl{max-width:64rem;} .max-w-6xl{max-width:72rem;}
  .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;} .min-h-10{min-height:2.5rem;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;}
  .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3\\.5{padding-left:.875rem;padding-right:.875rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;}
  .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-5{margin-bottom:1.25rem;} .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .justify-between{justify-content:space-between;} .justify-center{justify-content:center;}
  .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;}
  .space-y-6>*+*{margin-top:1.5rem;} .space-y-5>*+*{margin-top:1.25rem;} .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;}
  .rounded-3xl{border-radius:1.5rem;} .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;}
  .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .text-\\[11px\\]{font-size:11px;} .text-\\[10px\\]{font-size:10px;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;}
  .bg-white{background-color:#ffffff;} .bg-white\\/80{background-color:rgba(255,255,255,.8);} .bg-gradient-to-br{background-color:#f0fdfa;}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-50\\/70{background-color:rgba(248,250,252,.7);} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-700{background-color:#334155;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;} .bg-slate-900\\/90{background-color:rgba(15,23,42,.9);}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-50\\/60{background-color:rgba(238,242,255,.6);} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-800{background-color:#3730a3;} .bg-indigo-900{background-color:#312e81;} .bg-indigo-950{background-color:#1e1b4b;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-50\\/60{background-color:rgba(236,253,245,.6);} .bg-emerald-50\\/70{background-color:rgba(236,253,245,.7);} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-600{background-color:#059669;} .bg-emerald-700{background-color:#047857;} .bg-emerald-800{background-color:#065f46;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-50\\/70{background-color:rgba(255,251,235,.7);} .bg-amber-100{background-color:#fef3c7;} .bg-amber-300{background-color:#fcd34d;} .bg-amber-400{background-color:#fbbf24;}
  .bg-orange-50\\/70{background-color:rgba(255,247,237,.7);} .bg-green-700{background-color:#15803d;}
  .bg-cyan-50{background-color:#ecfeff;} .bg-cyan-50\\/70{background-color:rgba(236,254,255,.7);} .bg-cyan-100{background-color:#cffafe;} .bg-cyan-800{background-color:#155e75;} .bg-cyan-900{background-color:#164e63;}
  .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;} .bg-red-700{background-color:#b91c1c;} .bg-red-800{background-color:#991b1b;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-sky-50\\/60{background-color:rgba(240,249,255,.6);} .bg-sky-100{background-color:#e0f2fe;} .bg-sky-500\\/20{background-color:rgba(14,165,233,.2);} .bg-sky-800{background-color:#075985;} .bg-sky-900{background-color:#0c4a6e;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-200{background-color:#fecdd3;} .bg-rose-600{background-color:#e11d48;} .bg-rose-700{background-color:#be123c;}
  .bg-teal-50{background-color:#f0fdfa;} .bg-teal-50\\/30{background-color:rgba(240,253,250,.3);} .bg-teal-50\\/50{background-color:rgba(240,253,250,.5);} .bg-teal-100{background-color:#ccfbf1;} .bg-teal-700{background-color:#0f766e;} .bg-teal-800{background-color:#115e59;}
  .bg-fuchsia-50\\/50{background-color:rgba(253,244,255,.5);} .bg-fuchsia-100{background-color:#fae8ff;} .bg-fuchsia-700{background-color:#a21caf;} .bg-fuchsia-800{background-color:#86198f;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-800{background-color:#5b21b6;} .bg-violet-900{background-color:#4c1d95;}
  .text-white{color:#ffffff;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-300{color:#cbd5e1;} .text-slate-100{color:#f1f5f9;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-100{color:#e0e7ff;}
  .text-emerald-950{color:#022c22;} .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;} .text-emerald-100{color:#d1fae5;} .text-emerald-200{color:#a7f3d0;}
  .text-green-300{color:#86efac;} .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;} .text-amber-200{color:#fde68a;}
  .text-red-900{color:#7f1d1d;} .text-red-800{color:#991b1b;} .text-rose-900{color:#881337;} .text-rose-700{color:#be123c;} .text-rose-600{color:#e11d48;}
  .text-teal-950{color:#042f2e;} .text-teal-900{color:#134e4a;} .text-teal-800{color:#115e59;}
  .text-cyan-950{color:#083344;} .text-cyan-900{color:#164e63;} .text-cyan-800{color:#155e75;}
  .text-sky-950{color:#082f49;} .text-sky-900{color:#0c4a6e;} .text-sky-800{color:#075985;} .text-sky-700{color:#0369a1;} .text-sky-100{color:#e0f2fe;}
  .text-fuchsia-950{color:#4a044e;} .text-fuchsia-900{color:#701a75;} .text-fuchsia-800{color:#86198f;}
  .text-violet-950{color:#2e1065;} .text-violet-900{color:#4c1d95;} .text-orange-950{color:#431407;} .text-orange-900{color:#7c2d12;}
`;

const THEMES = [
  { name: 'light', htmlClass: '', bodyClass: '', attr: { 'data-theme': 'light' } },
  { name: 'warm', htmlClass: '', bodyClass: '', attr: { 'data-theme': 'warm', 'data-reading-theme': 'warm' } },
  { name: 'sepia', htmlClass: '', bodyClass: '', attr: { 'data-theme': 'sepia', 'data-reading-theme': 'sepia' } },
  { name: 'dim', htmlClass: '', bodyClass: '', attr: { 'data-theme': 'dim', 'data-reading-theme': 'dim' } },
  { name: 'dark', htmlClass: 'dark theme-dark', bodyClass: 'theme-dark', attr: { 'data-theme': 'dark' } },
  { name: 'rtDark', htmlClass: 'dark theme-dark', bodyClass: 'theme-dark', attr: { 'data-theme': 'dark', 'data-reading-theme': 'dark' } },
  { name: 'highContrast', htmlClass: 'theme-contrast', bodyClass: 'theme-contrast', attr: { 'data-theme': 'contrast', 'data-reading-theme': 'highContrast' } },
];

function getAppStylesHtml() {
  loadModuleOnce(() => Boolean(window.AlloModules?.AppStyles?.AppStyles), 'app_styles_module.js');
  return renderToMarkup(window.AlloModules.AppStyles.AppStyles, {
    baseFontSize: 16,
    lineHeight: 1.6,
    letterSpacing: 0,
    disableAnimations: false,
  });
}

function collectInjectedCss(ids) {
  return ids
    .map((id) => {
      const el = document.getElementById(id);
      return el ? el.textContent || '' : '';
    })
    .filter(Boolean)
    .join('\n');
}

async function auditViewsAcrossThemes(views, extraCss) {
  const b = await getBrowser();
  const page = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const appStylesHtml = getAppStylesHtml();

  try {
    await page.setContent(`<!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <title>Wave 50 Core React Views Live Chromium Audit</title>
          <style>${UTILITY_SHIM}</style>
          ${appStylesHtml}
          <style>
            ${extraCss}
            #stage > * { position: static !important; inset: auto !important; height: auto !important; max-height: none !important; }
            #stage [class*="fixed"][class*="inset-0"] { position: static !important; inset: auto !important; max-height: none !important; }
          </style>
        </head>
        <body><main id="stage" style="padding:16px"></main></body>
      </html>`);
    await page.addScriptTag({ content: axe.source });
    await page.addScriptTag({ content: CONTRAST_HELPER_SOURCE });

    const failures = [];
    let totalAudits = 0;

    for (const view of views) {
      for (const theme of THEMES) {
        totalAudits++;
        const result = await page.evaluate(async ({ html, theme }) => {
          const rootEl = document.documentElement;
          rootEl.className = theme.htmlClass;
          document.body.className = theme.bodyClass;
          rootEl.removeAttribute('data-theme');
          rootEl.removeAttribute('data-reading-theme');
          for (const [k, v] of Object.entries(theme.attr || {})) rootEl.setAttribute(k, v);

          const stage = document.getElementById('stage');
          stage.innerHTML = html;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

          const contrast = window.auditAllVisibleText(stage);
          const axeRes = await window.axe.run(stage, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
            rules: {
              'color-contrast': { enabled: false },
              region: { enabled: false },
              'page-has-heading-one': { enabled: false },
              'heading-order': { enabled: false },
              'landmark-one-main': { enabled: false },
              'landmark-unique': { enabled: false },
              'nested-interactive': { enabled: false },
            },
          });

          return {
            checked: contrast.checked,
            contrastIssues: contrast.issues,
            axeViolations: (axeRes.violations || []).map((v) => ({
              id: v.id,
              impact: v.impact,
              nodes: (v.nodes || []).slice(0, 3).map((n) => (n.target || []).join(' ')),
            })),
          };
        }, { html: view.html, theme });

        if (result.checked < 1) {
          failures.push(`${view.name} [${theme.name}]: checked 0 visible text nodes`);
        }
        if (result.contrastIssues.length > 0) {
          const sample = result.contrastIssues.slice(0, 5).map((i) => `${i.tag}(${i.text}) ${i.ratio}:1<${i.min} fg=${i.fg} bg=${i.bg}`).join(' | ');
          failures.push(`${view.name} [${theme.name}] contrast(${result.contrastIssues.length}): ${sample}`);
        }
        if (result.axeViolations.length > 0) {
          const sample = result.axeViolations.map((v) => `${v.id}(${v.impact})[${v.nodes.join(',')}]`).join(' | ');
          failures.push(`${view.name} [${theme.name}] axe: ${sample}`);
        }
      }
    }

    return { totalAudits, failures };
  } finally {
    await page.close();
  }
}

function makeLiveLessonProps() {
  const history = [
    { id: 'res-1', type: 'leveled-text', title: 'Photosynthesis Overview', studentSafe: true, content: 'Plants turn light energy into chemical energy.' },
    { id: 'res-2', type: 'quiz', title: 'Chloroplast Quick Check', studentSafe: true, questions: [{ prompt: 'Where does photosynthesis occur?' }] },
    { id: 'res-3', type: 'teacher-notes', title: 'Teacher Pacing Script', studentSafe: false, content: 'Pause after question 2.' },
  ];
  return {
    history,
    getStudentSafeResources: (list) => list.filter((i) => i.studentSafe !== false),
    currentItemId: 'res-1',
    currentResourceId: 'res-1',
    sessionMode: 'sync',
    activeUnitLabel: 'Unit 3 · Cellular Energy',
    groups: { g1: { id: 'g1', name: 'Support Group', color: '#4f46e5', memberUids: ['u1'] } },
    roster: {
      u1: { uid: 'u1', name: 'Ada', codename: 'Blue Otter', status: 'active', lastSeenAt: Date.now() - 5000 },
      u2: { uid: 'u2', name: 'Ben', codename: 'Green Fox', status: 'needs_help', lastSeenAt: Date.now() - 8000 },
    },
    presenterCuesByResourceId: {
      'res-1': { sayAsk: 'Ask pairs to underline the two inputs.', nextMove: 'Launch Quick Check', checkpoint: 'Check leaf diagram understanding' },
    },
    activitySnapshots: [
      { id: 'act-1', kind: 'quiz', title: 'Chloroplast Quick Check', phase: 'collecting', resourceId: 'res-2', respondedUids: ['u1'], pendingUids: ['u2'], updatedAt: Date.now() },
    ],
    onOpenResource: () => {},
    onSendToGroup: () => {},
    onSendToStudent: () => {},
    onSendToStudents: () => {},
    onOpenActivity: () => {},
    onChangePresenterCue: () => {},
    onStartWalkthrough: () => {},
    t: realT,
  };
}

function makeMemoryAidData() {
  return {
    id: 'ma-1',
    type: 'memory-aid',
    title: 'Photosynthesis Memory Aids',
    instructions: 'Review each cue and practice recalling the key science fact.',
    data: {
      title: 'Photosynthesis Memory Aids',
      instructions: 'Review each cue and practice recalling the key science fact.',
      selectionMode: 'auto-mix',
      authorshipMode: 'progressive',
      reflectionLevel: 'explain',
      reasoningRequired: false,
      cards: [
        {
          id: 'c1',
          target: 'Chloroplast',
          targetFact: 'The plant cell organelle where sunlight is converted into glucose.',
          type: 'keyword',
          cue: 'Think "Chloro-BLAST of sunlight" inside a green solar factory.',
          whyItWorks: 'Links the green prefix chloro- to capturing light energy.',
          hookFact: 'A single leaf cell can contain up to 50 chloroplasts.',
          visualPrompt: 'A tiny green greenhouse powering a sugar factory.',
          visualReviewStatus: 'approved',
          recallPrompt: 'What is the role of the chloroplast in a plant cell?',
          reflectionPrompt: 'Explain how your cue reminds you of what chloroplasts make.',
        },
        {
          id: 'c2',
          target: 'Stomata',
          targetFact: 'Microscopic pores on the underside of leaves that exchange carbon dioxide and oxygen.',
          type: 'story',
          cue: 'Tiny leaf mouths ("stoma") breathing air in and out.',
          whyItWorks: 'Connects the Greek root stoma (mouth) to gas exchange.',
          hookFact: 'Guard cells open and close stomata to conserve water.',
          visualPrompt: 'Two friendly bean-shaped guard cells opening a leaf doorway.',
          visualReviewStatus: 'approved',
          recallPrompt: 'What gases pass through the stomata?',
          reflectionPrompt: 'How do guard cells protect the plant on dry days?',
        },
      ],
    },
  };
}

describe('Wave 50 — Core React App Views (Live Lesson Run, Seating Chart, Memory Aid & Cold-Path Screens) 84 Live Chromium WCAG 2.1 AA Audits', () => {
  it('Lane A: LiveLessonRunPanel (Lesson Path + Companion), LessonWalkthroughStageBar & SeatingChartPanel pass 28 live Chromium WCAG 2.1 AA audits across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.LiveLessonRun?.LiveLessonRunPanel), 'view_live_lesson_run_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.SeatingChart?.SeatingChartPanel), 'seating_chart_module.js');

    const { LiveLessonRunPanel, LessonWalkthroughStageBar } = window.AlloModules.LiveLessonRun;
    const { SeatingChartPanel } = window.AlloModules.SeatingChart;
    const { buildTemplate } = window.AlloModules.SeatingChart._testing;

    const liveProps = makeLiveLessonProps();
    const livePathHtml = renderToMarkup(LiveLessonRunPanel, liveProps);
    const liveCompanionHtml = renderToMarkup(LiveLessonRunPanel, liveProps, (host) => {
      const btn = host.querySelector('button[aria-pressed="false"]');
      if (btn) btn.click();
    });
    const walkthroughHtml = renderToMarkup(LessonWalkthroughStageBar, {
      steps: [
        { id: 'res-1', title: 'Photosynthesis Overview', studentSafe: true },
        { id: 'res-2', title: 'Chloroplast Quick Check', studentSafe: false },
      ],
      currentIndex: 0,
      cue: { sayAsk: 'Ask pairs to name the two inputs of photosynthesis.', nextMove: 'Launch Quick Check' },
      backgroundBuildProgress: { running: true, completedCount: 2, totalCount: 4 },
      onPrev: () => {},
      onNext: () => {},
      onReadAloud: () => {},
      onToggleAutoPlay: () => {},
      onStopBackgroundBuild: () => {},
      onExit: () => {},
      t: realT,
    });

    const layout = buildTemplate('pods', 8);
    layout.id = 'layout-1';
    layout.name = 'Science Lab Pods';
    layout.assignments = {
      [layout.seats[0].id]: 'Ada',
      [layout.seats[1].id]: 'Ben',
      [layout.seats[2].id]: 'Cara',
      [layout.seats[3].id]: 'Devon',
    };
    const seatingHtml = renderToMarkup(SeatingChartPanel, {
      isOpen: true,
      onClose: () => {},
      rosterKey: {
        className: 'Period 2 Biology',
        id: 'bio-2',
        students: { Ada: 'g1', Ben: 'g1', Cara: 'g2', Devon: 'g2', Eli: null, Farah: null },
        groups: { g1: { name: 'Lab A', color: '#4f46e5' }, g2: { name: 'Lab B', color: '#047857' } },
        seating: {
          activeLayoutId: 'layout-1',
          layouts: { 'layout-1': layout },
          constraints: [{ id: 'c1', type: 'front', a: 'Ada' }],
        },
      },
      onSaveSeating: () => {},
      t: realT,
    }, (host) => {
      const cBtn = host.querySelector('[data-help-key="seating_chart_constraints"]');
      if (cBtn) cBtn.click();
    });

    const extraCss = collectInjectedCss(['allo-live-lesson-run-a11y-css', 'seating-chart-a11y']);
    const { totalAudits, failures } = await auditViewsAcrossThemes([
      { name: 'LiveLessonRunPanel (Lesson Path)', html: livePathHtml },
      { name: 'LiveLessonRunPanel (Companion)', html: liveCompanionHtml },
      { name: 'LessonWalkthroughStageBar', html: walkthroughHtml },
      { name: 'SeatingChartPanel (Map + Constraints)', html: seatingHtml },
    ], extraCss);

    expect(totalAudits).toBe(28);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 180_000);

  it('Lane B: MemoryAidPanel & MemoryAidView (Study, Edit & Student Practice modes) pass 28 live Chromium WCAG 2.1 AA audits across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.MemoryAidPanel && window.AlloModules?.MemoryAidView), 'memory_aid_module.js');
    const { MemoryAidPanel, MemoryAidView } = window.AlloModules;

    const panelHtml = renderToMarkup(MemoryAidPanel, {
      expandedTools: ['memory-aid'],
      handleGenerate: async () => ({}),
      hasSourceOrAnalysis: true,
      isProcessing: false,
      memoryAidSelectionMode: 'auto-mix',
      setMemoryAidSelectionMode: () => {},
      memoryAidTypes: ['keyword', 'story'],
      setMemoryAidTypes: () => {},
      memoryAidAuthorshipMode: 'progressive',
      setMemoryAidAuthorshipMode: () => {},
      memoryAidReflectionLevel: 'explain',
      setMemoryAidReflectionLevel: () => {},
      memoryAidReasoningRequired: false,
      setMemoryAidReasoningRequired: () => {},
      memoryAidCount: 4,
      setMemoryAidCount: () => {},
      memoryAidIncludeVisuals: true,
      setMemoryAidIncludeVisuals: () => {},
      memoryAidIncludeHookFacts: true,
      setMemoryAidIncludeHookFacts: () => {},
      memoryAidCustomInstructions: 'Focus on leaf cell organelles.',
      setMemoryAidCustomInstructions: () => {},
      t: realT,
    });

    const content = makeMemoryAidData();
    const studyHtml = renderToMarkup(MemoryAidView, {
      generatedContent: content,
      isTeacherMode: true,
      isProcessing: false,
      handleNoteUpdate: () => {},
      gradeLevel: '6',
      t: realT,
    });

    const editHtml = renderToMarkup(MemoryAidView, {
      generatedContent: content,
      isTeacherMode: true,
      isProcessing: false,
      handleNoteUpdate: () => {},
      gradeLevel: '6',
      t: realT,
    }, (host) => {
      const editBtn = Array.from(host.querySelectorAll('button')).find((b) => /Edit resource/i.test(b.textContent || ''));
      if (editBtn) editBtn.click();
    });

    const studentHtml = renderToMarkup(MemoryAidView, {
      generatedContent: content,
      isTeacherMode: false,
      isProcessing: false,
      handleNoteUpdate: () => {},
      gradeLevel: '6',
      t: realT,
    });

    const extraCss = collectInjectedCss(['allo-memory-aid-theme-css']);
    const { totalAudits, failures } = await auditViewsAcrossThemes([
      { name: 'MemoryAidPanel (Builder)', html: panelHtml },
      { name: 'MemoryAidView (Teacher Study)', html: studyHtml },
      { name: 'MemoryAidView (Teacher Edit)', html: editHtml },
      { name: 'MemoryAidView (Student View)', html: studentHtml },
    ], extraCss);

    expect(totalAudits).toBe(28);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 180_000);

  it('Lane C: Cold-Path Screens (SessionStartOptions, TranslateModal, GeminiBridge + SavedMathAssessment, StemArtworkHandoff) pass 28 live Chromium WCAG 2.1 AA audits across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.ColdPathScreens), 'view_cold_path_screens_module.js');
    const {
      SessionStartOptionsView,
      TranslateModalView,
      GeminiBridgeView,
      SavedMathAssessmentView,
      StemArtworkHandoffView,
    } = window.AlloModules;

    const sessionStartHtml = renderToMarkup(SessionStartOptionsView, {
      X: makeIcon('X'),
      onOpenLiveShare: () => {},
      onOpenShareLater: () => {},
      setMbPanelOpen: () => {},
      setShowLiveLessonPrep: () => {},
      setShowSessionStartOptions: () => {},
      startClassSession: () => {},
      t: realT,
    }, (host) => {
      const det = host.querySelector('details');
      if (det) det.open = true;
    });

    const translateHtml = renderToMarkup(TranslateModalView, {
      Languages: makeIcon('Languages'),
      X: makeIcon('X'),
      currentUiLanguage: 'English',
      generatedContent: { id: 'r1', title: 'Photosynthesis Reading' },
      handleSetIsTranslateModalOpenToFalse: () => {},
      handleTranslateAction: () => {},
      headerTranslationMode: 'bilingual',
      isProcessing: false,
      selectedLanguages: ['Spanish', 'French'],
      setHeaderTranslationMode: () => {},
      setTargetTranslationLang: () => {},
      setTranslateScope: () => {},
      targetTranslationLang: 'Spanish',
      translationMode: 'bilingual',
      translationTargetChoices: () => ['Spanish', 'French', 'Arabic'],
      resolveTranslationPolicy: () => ({ mode: 'bilingual', enabled: true, target: 'Spanish' }),
      visibleTranslationRun: {
        running: false,
        targetLanguage: 'Spanish',
        entries: [
          { id: 'e1', title: 'Photosynthesis Reading', status: 'done' },
          { id: 'e2', title: 'Quick Check', status: 'failed', reason: 'Offline mode' },
        ],
      },
      t: realT,
    });

    const bridgeHtml = renderToMarkup(GeminiBridgeView, {
      Copy: makeIcon('Copy'),
      Terminal: makeIcon('Terminal'),
      copyToClipboard: () => {},
      generatedContent: {
        content: 'Step 1: Summarize the photosynthesis process for grade 6.\n---NEXT STEP---\nStep 2: Create 3 formative check questions.',
      },
      t: realT,
    });

    const savedMathHtml = renderToMarkup(SavedMathAssessmentView, {
      generatedContent: {
        title: 'Fractions & Ratios Check-In',
        data: {
          score: 4,
          total: 5,
          percentage: 80,
          results: [
            { prompt: 'Simplify 6/8', studentAnswer: '3/4', correctAnswer: '3/4', correct: true },
            { prompt: 'Convert 0.25 to a fraction', studentAnswer: '1/5', correctAnswer: '1/4', correct: false },
          ],
        },
      },
      isTeacherMode: true,
      formatInlineText: (v) => v,
      t: realT,
    });

    const handoffHtml = renderToMarkup(StemArtworkHandoffView, {
      stemArtworkHandoff: {
        dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        title: 'Spiral Pattern',
        altText: 'Colorful geometric spiral',
        sourceTab: 'Symmetry Studio',
      },
      stemArtworkLabel: 'My spiral pattern',
      setStemArtworkLabel: () => {},
      stemArtworkDestination: 'board:new',
      setStemArtworkDestination: () => {},
      setStemArtworkHandoff: () => {},
      saveStemArtworkAsVisualSupport: () => {},
      visualBoards: [{ id: 'b1', title: 'Science Visuals' }],
      visualSchedules: [{ id: 's1', title: 'Lab Routine' }],
      t: realT,
    });

    const extraCss = collectInjectedCss(['allo-cold-path-screens-a11y-css']);
    const { totalAudits, failures } = await auditViewsAcrossThemes([
      { name: 'SessionStartOptionsView', html: sessionStartHtml },
      { name: 'TranslateModalView', html: translateHtml },
      { name: 'GeminiBridge + SavedMathAssessment', html: `<div class="space-y-4">${bridgeHtml}${savedMathHtml}</div>` },
      { name: 'StemArtworkHandoffView', html: handoffHtml },
    ], extraCss);

    expect(totalAudits).toBe(28);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 180_000);
});
