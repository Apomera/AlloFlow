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
for (const iconName of ['MessageCircleQuestion', 'Volume2', 'Mic', 'Maximize2', 'Minimize2', 'X', 'RefreshCw', 'Send', 'Lightbulb', 'MessageSquare', 'Users', 'ListChecks', 'FileText', 'Pencil', 'CheckCircle2', 'Image']) {
  window[iconName] = makeIcon(iconName);
}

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

function renderToMarkup(Comp, props = {}) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  let html = '';
  try {
    act(() => {
      root.render(React.createElement(Comp, props));
    });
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
      if (!directText || !/[A-Za-z0-9✓✗◐●]/.test(directText)) continue;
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
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
  .hidden{display:none;}
  .w-full{width:100%;} .w-80{width:20rem;} .w-24{width:6rem;} .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;} .min-h-9{min-height:2.25rem;} .min-h-8{min-height:2rem;}
  .h-2{height:.5rem;} .h-1{height:.25rem;} .h-full{height:100%;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2\\.5{padding:.625rem;} .p-2{padding:.5rem;} .p-1\\.5{padding:.375rem;} .p-1{padding:.25rem;}
  .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3\\.5{padding-left:.875rem;padding-right:.875rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;} .px-1\\.5{padding-left:.375rem;padding-right:.375rem;} .px-1{padding-left:.25rem;padding-right:.25rem;}
  .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-6{margin-bottom:1.5rem;} .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;} .inline-block{display:inline-block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .items-end{align-items:flex-end;} .justify-between{justify-content:space-between;} .justify-end{justify-content:flex-end;}
  .gap-6{gap:1.5rem;} .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;}
  .space-y-6>*+*{margin-top:1.5rem;} .space-y-5>*+*{margin-top:1.25rem;} .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2\\.5>*+*{margin-top:.625rem;} .space-y-2>*+*{margin-top:.5rem;} .space-y-1\\.5>*+*{margin-top:.375rem;} .space-y-1>*+*{margin-top:.25rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-md{border-radius:.375rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;} .border-l-4{border-left:4px solid #f59e0b;}
  .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .text-\\[11px\\]{font-size:11px;} .text-\\[10px\\]{font-size:10px;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;} .font-serif{font-family:Georgia,serif;}
  .bg-white{background-color:#ffffff;} .bg-white\\/60{background-color:rgba(255,255,255,.6);} .bg-white\\/70{background-color:rgba(255,255,255,.7);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-50\\/70{background-color:rgba(238,242,255,.7);} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-50\\/40{background-color:rgba(236,253,245,.4);} .bg-emerald-50\\/60{background-color:rgba(236,253,245,.6);} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-700{background-color:#047857;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-50\\/70{background-color:rgba(255,251,235,.7);} .bg-amber-100{background-color:#fef3c7;} .bg-amber-500{background-color:#f59e0b;}
  .bg-yellow-50{background-color:#fefce8;} .bg-yellow-50\\/70{background-color:rgba(254,252,232,.7);} .bg-yellow-100{background-color:#fef9c3;} .bg-yellow-200{background-color:#fef08a;} .bg-yellow-700{background-color:#a16207;}
  .bg-orange-50{background-color:#fff7ed;} .bg-orange-100\\/50{background-color:rgba(255,237,213,.5);}
  .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;} .bg-red-200{background-color:#fecaca;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-600{background-color:#e11d48;}
  .bg-teal-50{background-color:#f0fdfa;} .bg-teal-50\\/60{background-color:rgba(240,253,250,.6);} .bg-teal-50\\/70{background-color:rgba(240,253,250,.7);} .bg-teal-50\\/80{background-color:rgba(240,253,250,.8);} .bg-teal-50\\/90{background-color:rgba(240,253,250,.9);} .bg-teal-100{background-color:#ccfbf1;} .bg-teal-600{background-color:#0d9488;} .bg-teal-700{background-color:#0f766e;} .bg-teal-800{background-color:#115e59;}
  .bg-cyan-50{background-color:#ecfeff;} .bg-cyan-50\\/60{background-color:rgba(236,254,255,.6);} .bg-cyan-100{background-color:#cffafe;}
  .bg-blue-50{background-color:#eff6ff;} .bg-blue-100{background-color:#dbeafe;} .bg-blue-200{background-color:#bfdbfe;}
  .bg-purple-50{background-color:#faf5ff;} .bg-purple-100{background-color:#f3e8ff;} .bg-purple-200{background-color:#e9d5ff;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-50\\/40{background-color:rgba(245,243,255,.4);}
  .bg-gradient-to-r.from-amber-50{background-image:linear-gradient(to right,#fffbeb,#fff7ed);background-color:#fffbeb;}
  .bg-gradient-to-br.from-emerald-50{background-image:linear-gradient(to bottom right,#ecfdf5,#f0fdfa);background-color:#ecfdf5;}
  .bg-gradient-to-br.from-indigo-50{background-image:linear-gradient(to bottom right,#eef2ff,#eff6ff);background-color:#eef2ff;}
  .border-slate-100{border-color:#f1f5f9;} .border-slate-200{border-color:#e2e8f0;} .border-slate-300{border-color:#cbd5e1;} .border-slate-400{border-color:#94a3b8;}
  .border-indigo-100{border-color:#e0e7ff;} .border-indigo-200{border-color:#c7d2fe;} .border-indigo-300{border-color:#a5b4fc;} .border-indigo-400{border-color:#818cf8;} .border-indigo-600{border-color:#4f46e5;}
  .border-emerald-100{border-color:#d1fae5;} .border-emerald-200{border-color:#a7f3d0;} .border-emerald-300{border-color:#6ee7b7;}
  .border-green-200{border-color:#bbf7d0;} .border-green-300{border-color:#86efac;} .border-green-400{border-color:#4ade80;}
  .border-amber-100{border-color:#fef3c7;} .border-amber-200{border-color:#fde68a;} .border-amber-300{border-color:#fcd34d;} .border-amber-400{border-color:#fbbf24;}
  .border-yellow-100{border-color:#fef9c3;} .border-yellow-200{border-color:#fef08a;} .border-yellow-300{border-color:#fde047;}
  .border-orange-200{border-color:#fed7aa;} .border-red-200{border-color:#fecaca;} .border-rose-200{border-color:#fecdd3;} .border-rose-300{border-color:#fda4af;} .border-rose-500{border-color:#f43f5e;}
  .border-teal-100{border-color:#ccfbf1;} .border-teal-200{border-color:#99f6e4;} .border-teal-300{border-color:#5eead4;} .border-teal-500{border-color:#14b8a6;} .border-teal-700{border-color:#0f766e;}
  .border-cyan-100{border-color:#cffafe;} .border-cyan-200{border-color:#a5f3fc;} .border-cyan-700{border-color:#0e7490;}
  .border-purple-100{border-color:#f3e8ff;} .border-purple-200{border-color:#e9d5ff;} .border-purple-300{border-color:#d8b4fe;}
  .border-violet-200{border-color:#ddd6fe;} .border-blue-200{border-color:#bfdbfe;} .border-blue-300{border-color:#93c5fd;} .border-sky-300{border-color:#7dd3fc;}
  .text-white{color:#ffffff;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;}
  .text-emerald-950{color:#022c22;} .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;}
  .text-green-900{color:#14532d;} .text-green-800{color:#166534;} .text-green-700{color:#15803d;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;}
  .text-yellow-950{color:#422006;} .text-yellow-900{color:#713f12;} .text-yellow-800{color:#854d0e;} .text-yellow-700{color:#a16207;}
  .text-orange-950{color:#431407;} .text-orange-900{color:#7c2d12;} .text-orange-800{color:#9a3412;}
  .text-red-900{color:#7f1d1d;} .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;} .text-red-600{color:#dc2626;}
  .text-rose-900{color:#881337;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;}
  .text-teal-950{color:#042f2e;} .text-teal-900{color:#134e4a;} .text-teal-800{color:#115e59;} .text-teal-700{color:#0f766e;} .text-teal-100{color:#ccfbf1;}
  .text-cyan-900{color:#164e63;} .text-cyan-800{color:#155e75;} .text-cyan-700{color:#0e7490;}
  .text-sky-900{color:#0c4a6e;} .text-blue-900{color:#1e3a8a;} .text-blue-800{color:#1e40af;} .text-blue-700{color:#1d4ed8;} .text-blue-600{color:#2563eb;}
  .text-purple-800{color:#6b21a8;} .text-purple-700{color:#7e22ce;} .text-purple-600{color:#9333ea;}
  .text-violet-950{color:#2e1065;} .text-violet-900{color:#4c1d95;} .text-violet-800{color:#5b21b6;} .text-violet-700{color:#6d28d9;}
  .opacity-75{opacity:.75;} .opacity-80{opacity:.8;} .opacity-90{opacity:.9;} .opacity-95{opacity:.95;}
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

const EXPORT_THEMES = ['default', 'warm', 'sepia', 'blue', 'green', 'rose', 'dyslexia', 'dim', 'dark', 'highContrast'];

const SAMPLE_DBQ_DOCS = [
  {
    id: 'A',
    title: 'Document A: Mill Worker Letter',
    documentType: 'primary',
    excerptKind: 'verbatim',
    source: 'Lowell Offering, 1845',
    sourceUrl: 'https://example.org/lowell-1845',
    sourceProvenance: { version: 1, origin: 'supplied', recordId: 'rec-1', url: 'https://example.org/lowell-1845' },
    perspective: 'Factory Worker',
    excerpt: 'We worked twelve hours each day beside the spinning looms while cotton dust filled the upper floor air.',
    sourcingQuestions: ['Who wrote this letter and why?'],
    analysisQuestions: ['What conditions does the author highlight?'],
    sentenceStarters: ['According to Document A, workers experienced...'],
  },
  {
    id: 'B',
    title: 'Document B: Inspector Report',
    documentType: 'data',
    excerptKind: 'adapted',
    source: 'State Labor Commission, 1848',
    perspective: 'Public Inspector',
    excerpt: 'Ventilation in the upper floors remains poor and output increases whenever shift breaks are shortened.',
    sourcingQuestions: ['What is the author role?'],
    analysisQuestions: ['How does this compare to Document A?'],
  },
];

const SAMPLE_DBQ_RUBRIC = [
  { criteria: 'Thesis', '1': 'Unclear claim', '2': 'Basic claim', '3': 'Clear thesis with reasoning', '4': 'Nuanced, complex thesis' },
  { criteria: 'Evidence', '1': 'No docs', '2': '1 doc cited', '3': '2 docs with quotes', '4': 'Synthesizes all docs critically' },
];

describe('Wave 28 — DBQ, Brainstorm & Socratic Chat WCAG/Theme/Export QA', () => {
  it('Wave 28A: DBQ View passes >=4.5:1 contrast & 0 axe violations across all 7 themes (all 4 tabs)', async () => {
    loadModuleOnce(() => window.AlloModules?.DbqView, 'view_dbq_module.js');
    const DbqView = window.AlloModules.DbqView;
    const baseData = {
      title: 'Industrial Mill Conditions DBQ',
      historicalContext: 'During the 1840s, textile mills expanded rapidly across New England.',
      synthesisPrompt: 'Evaluate how industrial mill conditions affected workers and public debates over reform.',
      thesisStarter: 'Although textile mills expanded employment, primary sources show...',
      documents: SAMPLE_DBQ_DOCS,
      rubric: SAMPLE_DBQ_RUBRIC,
      perspectives: [
        { label: 'Worker Reformers', description: 'Advocated shorter hours and cleaner air.', docIds: ['A'] },
        { label: 'Mill Oversight', description: 'Documented productivity and factory conditions.', docIds: ['B'] },
      ],
      corroborationClaims: [
        { claim: 'Long shifts harmed worker health.', guideQuestion: 'Which sources support or complicate this claim?', supportingDocs: ['A', 'B'], challengingDocs: [] },
      ],
    };
    const makeDbqTabMarkup = (tab) => renderToMarkup(DbqView, {
      generatedContent: { id: 'dbq-w28', data: baseData },
      studentResponses: {
        'dbq-w28': {
          _dbqTab: tab,
          _dbqActiveDoc: 'A',
          _happNotes: { A: { historical: 'Industrial growth in 1845', audience: 'General readers', purpose: 'Document labor hours', pointOfView: 'Firsthand worker' } },
          _annotations: { A: [{ id: 1, text: 'worked twelve hours each day', note: 'Key shift length evidence' }] },
          _reliability_A: { rating: 'Very Reliable', bias: 'Personal', reasoning: 'Firsthand witness account of mill shifts.' },
          _reliabilityAI_A: {
            reliabilityRating: 'somewhat reliable',
            biasTypes: ['Personal'],
            reasoning: 'Firsthand testimony reflects lived experience.',
            studentComparison: 'Strong identification of firsthand perspective.',
            factualConcerns: ['Verify if hours varied seasonally.'],
            keyQuestion: 'How would a mill owner describe the same workday?',
          },
          _docFeedback_A: {
            overallRating: 'proficient',
            happFeedback: { historical: 'Accurate 1840s context.' },
            sourcingFeedback: 'Clear identification of author perspective.',
            analysisFeedback: 'Directly links air quality to health.',
            strengths: ['Specific textual evidence'],
            nudges: ['Compare with Document B data.'],
            modelResponse: 'The author wrote during 1840s industrialization to document daily labor.',
          },
          _corrobFeedback: {
            overallRating: 'exemplary',
            corrobStrengths: ['Connected worker letter to inspector report.'],
            corrobNudges: ['Consider what voices are missing.'],
            perspectiveFeedback: 'Balanced comparison of both viewpoints.',
            modelCorroboration: 'Both Document A and Document B highlight poor ventilation.',
          },
          _essayText: 'According to Document A, workers said "We worked twelve hours each day" in dusty rooms.',
          _aiFeedback: {
            overallScore: 3,
            revisionCount: 1,
            revisionDelta: 1,
            strengths: ['Uses verbatim quote from Document A.'],
            improvements: ['Incorporate Document B inspector data.'],
            thesisFeedback: 'Clear claim grounded in labor evidence.',
            evidenceFeedback: 'Accurate quotation from Document A.',
            missingDocs: ['B'],
            evidenceChecks: [{ doc: 'A', status: 'accurate', note: 'Matches excerpt.' }],
            rubricScores: { Thesis: 3, Evidence: 3 },
            nextSteps: 'Add Document B to strengthen corroboration.',
          },
          _selfScores: { Thesis: '3', Evidence: '4' },
        },
      },
      handleStudentInput: () => {},
      callGemini: async () => '{}',
      cleanJson: (s) => s,
      addToast: () => {},
      gradeLevel: '8th Grade',
      t: () => undefined,
      isTeacherMode: false,
    });

    const tabMarkups = {
      documents: makeDbqTabMarkup('documents'),
      corroboration: makeDbqTabMarkup('corroboration'),
      essay: makeDbqTabMarkup('essay'),
      rubric: makeDbqTabMarkup('rubric'),
    };
    const dbqCss = document.getElementById('allo-dbq-view-a11y-css')?.textContent || '';
    expect(tabMarkups.documents).toContain('data-dbq-view="true"');
    expect(dbqCss).toContain('[data-dbq-view="true"]');
    expect(dbqCss).toContain('data-reading-theme');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 1000 } });
    try {
      for (const tab of ['documents', 'corroboration', 'essay', 'rubric']) {
        for (const theme of THEMES) {
          await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttrs}><head><meta charset="utf-8"><title>Wave 28A DBQ (${tab})</title><style>${UTILITY_SHIM}\n${dbqCss}</style></head><body class="${theme.bodyCls}"><main><h1>DBQ Workspace</h1>${tabMarkups[tab]}</main></body></html>`);
          await page.addScriptTag({ content: axe.source });
          const res = await page.evaluate(async (helper) => {
            // eslint-disable-next-line no-new-func
            const audit = new Function('root', `${helper}; return auditAllVisibleText(root);`)(document.querySelector('[data-dbq-view="true"]'));
            const axeRes = await window.axe.run(document, { rules: { 'color-contrast': { enabled: false } } });
            return { audit, violations: axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.length })) };
          }, CONTRAST_HELPER_SOURCE);
          expect(res.audit.checked, `DBQ ${tab} ${theme.name} checked`).toBeGreaterThan(10);
          expect(res.audit.issues, `DBQ ${tab} ${theme.name} contrast issues`).toEqual([]);
          expect(res.violations, `DBQ ${tab} ${theme.name} axe violations`).toEqual([]);
        }
      }
    } finally {
      await page.close();
    }
  }, 90_000);

  it('Wave 28B: Brainstorm View passes >=4.5:1 text contrast, >=3.0:1 Lightbulb icon contrast & 0 axe violations across all 7 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.BrainstormView, 'view_brainstorm_module.js');
    const BrainstormView = window.AlloModules.BrainstormView;
    const bsItems = [
      {
        title: 'Watershed Filtration Lab',
        description: 'Build a layered gravel and sand model to observe sediment filtration.',
        connection: 'Connects directly to runoff and water quality concepts.',
        guide: 'Distribute funnels and coffee filters to teams.',
        worksheet: 'Record water clarity before and after filtration.',
        rubric: {
          title: 'Filtration Lab Rubric',
          criteria: [{ criterion: 'Evidence', weight: 100, levels: { '4': 'Cites data', '3': 'Notes trends', '2': 'Partial', '1': 'Minimal' } }],
        },
      },
      {
        kind: 'discussion',
        title: 'Clean Water Seminar',
        protocol: 'socratic-seminar',
        grouping: 'Small groups of 4',
        openingQuestion: 'Why do natural wetlands filter pollutants better than concrete channels?',
        questionSets: [{ depth: 'inferential', questions: ['How might urban paving change runoff speed?'] }],
        talkStems: { agree: ['I agree because the text notes...'], build: ['Adding to that idea...'] },
      },
      {
        kind: 'jigsaw',
        title: 'Ecosystem Roles Jigsaw',
        groupSize: 4,
        chunks: [{ label: 'Wetland Plants', expertPacket: 'Roots trap fine silt particles.', teachBack: { keyPoints: ['Roots stabilize soil'], checkQuestions: ['What do roots trap?'] } }],
        homeGroupTask: 'Combine all four wetland roles into one diagram.',
        accountabilityCheck: [{ q: 'Explain one role wetlands play in water quality.', answer: 'Roots trap sediment.' }],
      },
    ];
    const studentHtml = renderToMarkup(BrainstormView, {
      generatedContent: { id: 'bs-w28', title: 'Watershed Activities', data: bsItems },
      isTeacherMode: false,
      studentResponses: { 'bs-w28': { 'discussion::Clean Water Seminar::opening::Why do natural wetlands filter pollutants better than concrete channels?': 'Because roots slow down runoff and trap sediment.' } },
      handleStudentInput: () => {},
      t: () => '',
    });
    const teacherHtml = renderToMarkup(BrainstormView, {
      generatedContent: { id: 'bs-w28-t', title: 'Watershed Activities', data: [bsItems[0]] },
      isTeacherMode: true,
      isEditingBrainstorm: false,
      handleToggleIsEditingBrainstorm: () => {},
      t: () => '',
    });
    const bsCss = document.getElementById('allo-brainstorm-a11y-css')?.textContent || '';
    expect(bsCss).toContain('[data-help-key="brainstorm_panel"]');
    expect(bsCss).toContain('data-reading-theme');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 1000 } });
    try {
      for (const theme of THEMES) {
        await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttrs}><head><meta charset="utf-8"><title>Wave 28B Brainstorm</title><style>${UTILITY_SHIM}\n${bsCss}</style></head><body class="${theme.bodyCls}"><main><h1>Interactive Activities</h1>${studentHtml}<hr>${teacherHtml}</main></body></html>`);
        await page.addScriptTag({ content: axe.source });
        const res = await page.evaluate(async (helper) => {
          // eslint-disable-next-line no-new-func
          const fn = new Function('root', `${helper}; const audit = auditAllVisibleText(root); const bulb = root.querySelector('svg[data-icon="Lightbulb"]'); const bulbRatio = bulb ? contrastRatio(bulb) : null; return { audit, bulbRatio };`);
          const r = fn(document.querySelector('main'));
          const axeRes = await window.axe.run(document, { rules: { 'color-contrast': { enabled: false }, 'heading-order': { enabled: false } } });
          return { ...r, violations: axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.length })) };
        }, CONTRAST_HELPER_SOURCE);
        expect(res.audit.checked, `Brainstorm ${theme.name} checked`).toBeGreaterThan(20);
        expect(res.audit.issues, `Brainstorm ${theme.name} contrast issues`).toEqual([]);
        expect(res.bulbRatio, `Brainstorm ${theme.name} Lightbulb >= 3.0:1`).toBeGreaterThanOrEqual(3.0);
        expect(res.violations, `Brainstorm ${theme.name} axe violations`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 28C: Socratic Chat passes >=4.5:1 contrast & 0 axe violations across all 7 themes (online + offline + drawers)', async () => {
    loadModuleOnce(() => window.AlloModules?.SocraticRigor, 'socratic_rigor_module.js');
    loadModuleOnce(() => window.AlloModules?.SocraticChat, 'view_socratic_chat_module.js');
    const SocraticChat = typeof window.AlloModules.SocraticChat === 'function'
      ? window.AlloModules.SocraticChat
      : window.AlloModules.SocraticChat.SocraticChat;
    window.__alloAiUsable = () => true;

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    let onlineHtml = '';
    try {
      act(() => {
        root.render(React.createElement(SocraticChat, {
          t: (k) => ({ 'socratic.title': 'Socratic Coach', 'socratic.placeholder': 'Ask a question...', 'common.close': 'Close', 'common.enter_socratic_input': 'Type your message', 'common.socratic_submit': 'Send', 'socratic.auto_read': 'Auto read', 'socratic.auto_send': 'Auto send', 'socratic.expand_tooltip': 'Expand', 'socratic.collapse_tooltip': 'Collapse', 'socratic.mic_tooltip': 'Dictate' }[k] || k),
          isSocraticExpanded: true,
          socraticInput: 'Chloroplasts absorb sunlight in [¶1].',
          setSocraticInput: () => {},
          socraticMessages: [
            { role: 'user', text: 'Why do leaves look green?' },
            { role: 'model', text: 'Look at [¶1] — which pigment reflects green light while absorbing sunlight?', hintLabel: 'Step 2 Hint', leakGuarded: true },
          ],
          socraticSourceText: 'Chloroplasts contain chlorophyll, which absorbs red and blue light and reflects green light.\n\nEnergy from sunlight drives glucose production.',
          socraticTopic: 'Photosynthesis',
          handleSocraticSubmit: () => {},
          handleSocraticTeachBackCheck: async () => ({
            score: 88,
            proficiencyBand: 'Exemplary',
            revisionDelta: 12,
            criteria: { accuracy: { score: 4, note: 'Spot on.' }, evidence: { score: 3, note: 'Cited ¶1.' }, clarity: { score: 4, note: 'Clear.' } },
            evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1] },
            feedback: 'Clear explanation grounded in ¶1.',
            nextStep: 'Connect chlorophyll to glucose output.',
            canRevise: true,
          }),
          handleSetShowSocraticChatToFalse: () => {},
          handleToggleIsSocraticExpanded: () => {},
          handleToggleSocraticAutoRead: () => {},
          handleToggleSocraticAutoSend: () => {},
          socraticAutoRead: true,
          socraticAutoSend: false,
          isSocraticDictating: false,
          isSocraticDragging: false,
          isSocraticThinking: false,
          socraticPosition: { x: 20, y: 20 },
        }));
      });
      // Open Source Drawer + Teach-Back panel + run mastery check
      const srcBtn = host.querySelector('[data-socratic-source-toggle]');
      const tbBtn = host.querySelector('[data-socratic-action="teach-back"]');
      act(() => { srcBtn?.click(); tbBtn?.click(); });
      const tbInput = host.querySelector('[data-socratic-teachback-input]');
      if (tbInput) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        act(() => {
          setter.call(tbInput, 'In [¶1], chlorophyll absorbs sunlight and reflects green light.');
          tbInput.dispatchEvent(new Event('input', { bubbles: true }));
        });
      }
      const tbSubmit = host.querySelector('[data-socratic-teachback-submit]');
      await act(async () => { tbSubmit?.click(); await Promise.resolve(); });
      onlineHtml = host.innerHTML;
    } finally {
      try { act(() => root.unmount()); } catch (_) {}
      host.remove();
    }

    // Also render Offline Study Guide mode
    window.__alloAiUsable = () => false;
    const offlineHtml = renderToMarkup(SocraticChat, {
      t: (k) => ({ 'socratic.title': 'Socratic Coach (Offline)', 'socratic.placeholder': 'Ask...', 'common.close': 'Close', 'common.enter_socratic_input': 'Type', 'common.socratic_submit': 'Send', 'socratic.auto_read': 'Auto read', 'socratic.auto_send': 'Auto send', 'socratic.expand_tooltip': 'Expand' }[k] || k),
      isSocraticExpanded: true,
      socraticMessages: [],
      socraticSourceText: 'Chloroplasts absorb sunlight to produce glucose.',
      socraticTopic: 'Photosynthesis',
      socraticPosition: { x: 20, y: 20 },
    });
    delete window.__alloAiUsable;

    const socCss = document.getElementById('allo-socratic-chat-a11y-css')?.textContent || '';
    expect(socCss).toContain('[data-socratic-chat="true"]');
    expect(socCss).toContain('data-reading-theme');
    expect(onlineHtml).toContain('data-socratic-teachback-result');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 1000 } });
    try {
      for (const [label, markup] of [['online', onlineHtml], ['offline', offlineHtml]]) {
        for (const theme of THEMES) {
          await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttrs}><head><meta charset="utf-8"><title>Wave 28C Socratic (${label})</title><style>${UTILITY_SHIM}\n${socCss}\n[data-socratic-chat="true"]{position:static!important;width:720px!important;height:auto!important;max-height:none!important;}</style></head><body class="${theme.bodyCls}"><main><h1>Socratic Coach</h1>${markup}</main></body></html>`);
          await page.addScriptTag({ content: axe.source });
          const res = await page.evaluate(async (helper) => {
            // eslint-disable-next-line no-new-func
            const audit = new Function('root', `${helper}; return auditAllVisibleText(root);`)(document.querySelector('[data-socratic-chat="true"]'));
            const axeRes = await window.axe.run(document, { rules: { 'color-contrast': { enabled: false }, 'heading-order': { enabled: false } } });
            return { audit, violations: axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.length })) };
          }, CONTRAST_HELPER_SOURCE);
          expect(res.audit.checked, `Socratic ${label} ${theme.name} checked`).toBeGreaterThan(8);
          expect(res.audit.issues, `Socratic ${label} ${theme.name} contrast issues`).toEqual([]);
          expect(res.violations, `Socratic ${label} ${theme.name} axe violations`).toEqual([]);
        }
      }
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 28D: All 5 Writing/Inquiry HTML exporters pass 10-theme contrast, CSP, print-hardening & 0 axe violations (50 docs)', async () => {
    loadModuleOnce(() => window.AlloModules?.DbqView, 'view_dbq_module.js');
    loadModuleOnce(() => window.AlloModules?.BrainstormView, 'view_brainstorm_module.js');
    loadModuleOnce(() => window.AlloModules?.SocraticRigor, 'socratic_rigor_module.js');

    const { dbqBuildPortfolioHtml, dbqBuildClassroomPortfoliosHtml } = window.AlloModules.DbqView.helpers;
    const { activityBuildPortfolioHtml } = window.AlloModules.BrainstormView.helpers;
    const { buildSocraticStudySheetHtml, buildClassroomStudySheetsHtml } = window.AlloModules.SocraticRigor;

    const exporters = [
      {
        name: 'dbqBuildPortfolioHtml',
        build: (readingTheme) => dbqBuildPortfolioHtml({
          studentName: 'Ada Lovelace',
          title: 'Industrial Mill DBQ',
          synthesisPrompt: 'Evaluate how mill conditions shaped reform.',
          essayText: 'Document A notes "We worked twelve hours each day" and also quotes "unverified sample phrase".',
          docs: SAMPLE_DBQ_DOCS,
          rubric: SAMPLE_DBQ_RUBRIC,
          selfScores: { Thesis: '3', Evidence: '4' },
          aiFeedback: { overallScore: 4, revisionCount: 1, revisionDelta: 1, thesisFeedback: 'Clear.', evidenceFeedback: 'Strong.', strengths: ['Direct quote'], improvements: ['Add Doc B'], nextSteps: 'Cite Doc B.', evidenceChecks: [{ doc: 'A', status: 'accurate', note: 'Matches.' }], rubricScores: { Thesis: 4, Evidence: 4 } },
          annotations: { A: [{ text: 'twelve hours each day', note: 'Long shift' }] },
          teacherOverride: { grade: '4/4 Mastery', note: 'Excellent historical sourcing.' },
          readingTheme,
        }),
      },
      {
        name: 'dbqBuildClassroomPortfoliosHtml',
        build: (readingTheme) => dbqBuildClassroomPortfoliosHtml([{
          studentName: 'Ada Lovelace',
          title: 'Industrial Mill DBQ',
          synthesisPrompt: 'Evaluate mill conditions.',
          essayText: 'Document A states "We worked twelve hours each day".',
          docs: SAMPLE_DBQ_DOCS,
          rubric: SAMPLE_DBQ_RUBRIC,
          selfScores: { Thesis: '3', Evidence: '4' },
          aiFeedback: { overallScore: 4, revisionCount: 1, revisionDelta: 1, rubricScores: { Thesis: 4, Evidence: 4 }, evidenceChecks: [{ doc: 'A', status: 'accurate', note: 'Verified.' }], nextSteps: 'Add counterargument.' },
          teacherOverride: { grade: '4/4', note: 'Great synthesis.' },
        }], { classLabel: 'Period 2 DBQ Portfolios', readingTheme }),
      },
      {
        name: 'activityBuildPortfolioHtml',
        build: (readingTheme) => activityBuildPortfolioHtml({
          studentName: 'Sam Patel',
          title: 'Watershed Inquiry Activities',
          items: [{ kind: 'discussion', title: 'Wetlands Seminar', openingQuestion: 'Why do wetlands filter runoff?', questionSets: [] }],
          answers: { 'discussion::Wetlands Seminar::opening::Why do wetlands filter runoff?': 'Because plant roots slow water flow and trap sediment.' },
          includeTeacherKey: true,
          teacherOverride: { score: '95%', note: 'Strong reasoning.' },
          readingTheme,
        }),
      },
      {
        name: 'buildSocraticStudySheetHtml',
        build: (readingTheme) => buildSocraticStudySheetHtml({
          studentName: 'Sam Patel',
          topic: 'Photosynthesis',
          explanation: 'In [¶1], chlorophyll captures light energy to drive glucose production.',
          score: 92,
          proficiencyBand: 'Exemplary',
          criteria: { accuracy: { score: 4, note: 'Accurate.' }, evidence: { score: 3, note: 'Cited ¶1.' }, clarity: { score: 4, note: 'Clear.' } },
          evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1] },
          feedback: 'Well-grounded explanation.',
          nextStep: 'Connect to cellular respiration.',
          revisionCount: 1,
          revisionDelta: 14,
          targetStandards: ['NGSS MS-LS1-6'],
          dokLevel: 'DOK 3',
          teacherOverride: { score: 'A', note: 'Strong transfer.' },
          readingTheme,
        }),
      },
      {
        name: 'buildClassroomStudySheetsHtml',
        build: (readingTheme) => buildClassroomStudySheetsHtml([{
          studentName: 'Sam Patel',
          topic: 'Photosynthesis',
          explanation: 'In [¶1], chloroplasts absorb sunlight.',
          score: 92,
          proficiencyBand: 'Exemplary',
          criteria: { accuracy: { score: 4, note: 'Accurate.' }, evidence: { score: 3, note: 'Cited ¶1.' }, clarity: { score: 4, note: 'Clear.' } },
          evidenceCheck: { hasGroundedEvidence: true, citedParagraphs: [1] },
          feedback: 'Great grounding.',
          nextStep: 'Add respiration link.',
          teacherOverride: { score: 'A', note: 'Reviewed.' },
        }], { classLabel: 'Period 3 Socratic Study Sheets', readingTheme }),
      },
    ];

    const b = await getBrowser();
    const ctx = await b.newContext({ bypassCSP: true });
    const page = await ctx.newPage();
    try {
      for (const exp of exporters) {
        for (const theme of EXPORT_THEMES) {
          const html = exp.build(theme);
          expect(html, `${exp.name} ${theme} CSP`).toContain("default-src 'none'");
          expect(html, `${exp.name} ${theme} color-scheme`).toContain('color-scheme:');
          expect(html, `${exp.name} ${theme} print-color-adjust`).toContain('print-color-adjust:exact');
          expect(html, `${exp.name} ${theme} @media print`).toContain('@media print');
          await page.setContent(html);
          await page.addScriptTag({ content: axe.source });
          const res = await page.evaluate(async (helper) => {
            // eslint-disable-next-line no-new-func
            const audit = new Function('root', `${helper}; return auditAllVisibleText(root);`)(document.body);
            const axeRes = await window.axe.run(document, { rules: { 'color-contrast': { enabled: false } } });
            return { audit, violations: axeRes.violations.map(v => ({ id: v.id, nodes: v.nodes.length })) };
          }, CONTRAST_HELPER_SOURCE);
          expect(res.audit.checked, `${exp.name} ${theme} checked`).toBeGreaterThan(5);
          expect(res.audit.issues, `${exp.name} ${theme} contrast issues`).toEqual([]);
          expect(res.violations, `${exp.name} ${theme} axe violations`).toEqual([]);
        }
      }
    } finally {
      await page.close();
      await ctx.close();
    }
  }, 120_000);
});
