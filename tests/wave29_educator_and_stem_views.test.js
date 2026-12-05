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
for (const iconName of [
  'Eye', 'EyeOff', 'Copy', 'ImageIcon', 'CheckCircle2', 'Pencil', 'Globe', 'RefreshCw',
  'Sparkles', 'ChevronDown', 'ExternalLink', 'FileText', 'AlertTriangle', 'AlertCircle',
  'ClipboardList', 'Volume2', 'Mic', 'Plus', 'Trash2', 'ArrowUp', 'ArrowDown', 'Undo2',
  'X', 'Gamepad2', 'GripVertical', 'ListOrdered', 'Loader2', 'Ban', 'Send', 'Check', 'BookOpen'
]) {
  window[iconName] = makeIcon(iconName);
  globalThis[iconName] = window[iconName];
}
window.sanitizeHtml = (s) => String(s || '');
window.sanitizeSvgGraph = (s) => String(s || '');
window.MathSymbol = ({ text }) => React.createElement('span', { className: 'math-symbol' }, String(text || ''));
globalThis.MathSymbol = window.MathSymbol;

const UI_STRINGS = JSON.parse(readFileSync(resolve(process.cwd(), 'ui_strings.js'), 'utf8'));
const realT = (key, params) => {
  let value = String(key || '').split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), UI_STRINGS);
  if (typeof value !== 'string' || !value) return undefined;
  for (const name of Object.keys(params || {})) value = value.replace('{' + name + '}', String(params[name]));
  return value;
};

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
  .w-full{width:100%;} .w-80{width:20rem;} .w-24{width:6rem;} .w-8{width:2rem;} .h-8{height:2rem;} .w-7{width:1.75rem;} .h-7{height:1.75rem;}
  .min-h-11,.min-h-\\[44px\\]{min-height:2.75rem;} .min-w-11,.min-w-\\[44px\\]{min-width:2.75rem;} .min-h-9{min-height:2.25rem;} .min-h-8{min-height:2rem;}
  .h-2{height:.5rem;} .h-1{height:.25rem;} .h-full{height:100%;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2\\.5{padding:.625rem;} .p-2{padding:.5rem;} .p-1\\.5{padding:.375rem;} .p-1{padding:.25rem;}
  .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3\\.5{padding-left:.875rem;padding-right:.875rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;} .px-1\\.5{padding-left:.375rem;padding-right:.375rem;} .px-1{padding-left:.25rem;padding-right:.25rem;}
  .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-6{margin-bottom:1.5rem;} .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;} .inline-block{display:inline-block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .items-end{align-items:flex-end;} .justify-between{justify-content:space-between;} .justify-end{justify-content:flex-end;} .justify-center{justify-content:center;}
  .gap-6{gap:1.5rem;} .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;}
  .space-y-6>*+*{margin-top:1.5rem;} .space-y-5>*+*{margin-top:1.25rem;} .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2\\.5>*+*{margin-top:.625rem;} .space-y-2>*+*{margin-top:.5rem;} .space-y-1\\.5>*+*{margin-top:.375rem;} .space-y-1>*+*{margin-top:.25rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-md{border-radius:.375rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;} .border-l-4{border-left:4px solid #6366f1;} .border-l-2{border-left:2px solid #cbd5e1;}
  .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .text-\\[11px\\]{font-size:11px;} .text-\\[10px\\]{font-size:10px;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;} .font-serif{font-family:Georgia,serif;}
  .bg-white{background-color:#ffffff;} .bg-white\\/60{background-color:rgba(255,255,255,.6);} .bg-white\\/70{background-color:rgba(255,255,255,.7);} .bg-white\\/80{background-color:rgba(255,255,255,.8);} .bg-white\\/95{background-color:rgba(255,255,255,.95);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-50\\/50{background-color:rgba(248,250,252,.5);} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-50\\/50{background-color:rgba(238,242,255,.5);} .bg-indigo-50\\/70{background-color:rgba(238,242,255,.7);} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-50\\/40{background-color:rgba(236,253,245,.4);} .bg-emerald-50\\/50{background-color:rgba(236,253,245,.5);} .bg-emerald-50\\/60{background-color:rgba(236,253,245,.6);} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-600{background-color:#059669;} .bg-emerald-700{background-color:#047857;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;} .bg-green-200{background-color:#bbf7d0;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-50\\/70{background-color:rgba(255,251,235,.7);} .bg-amber-100{background-color:#fef3c7;} .bg-amber-200{background-color:#fde68a;} .bg-amber-500{background-color:#f59e0b;} .bg-amber-600{background-color:#d97706;} .bg-amber-700{background-color:#b45309;}
  .bg-yellow-50{background-color:#fefce8;} .bg-yellow-50\\/70{background-color:rgba(254,252,232,.7);} .bg-yellow-100{background-color:#fef9c3;} .bg-yellow-200{background-color:#fef08a;} .bg-yellow-400{background-color:#facc15;} .bg-yellow-700{background-color:#a16207;}
  .bg-orange-50{background-color:#fff7ed;} .bg-orange-100{background-color:#ffedd5;}
  .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;} .bg-red-200{background-color:#fecaca;} .bg-red-600{background-color:#dc2626;} .bg-red-700{background-color:#b91c1c;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-600{background-color:#e11d48;} .bg-rose-700{background-color:#be123c;}
  .bg-teal-50{background-color:#f0fdfa;} .bg-teal-100{background-color:#ccfbf1;} .bg-teal-600{background-color:#0d9488;} .bg-teal-700{background-color:#0f766e;}
  .bg-cyan-50{background-color:#ecfeff;} .bg-cyan-50\\/70{background-color:rgba(236,254,255,.7);} .bg-cyan-100{background-color:#cffafe;} .bg-cyan-700{background-color:#0e7490;}
  .bg-blue-50{background-color:#eff6ff;} .bg-blue-100{background-color:#dbeafe;} .bg-blue-200{background-color:#bfdbfe;} .bg-blue-700{background-color:#1d4ed8;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-sky-100{background-color:#e0f2fe;}
  .bg-purple-50{background-color:#faf5ff;} .bg-purple-100{background-color:#f3e8ff;} .bg-purple-200{background-color:#e9d5ff;} .bg-purple-700{background-color:#7e22ce;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;}
  .bg-gradient-to-r.from-amber-50{background-image:linear-gradient(to right,#fffbeb,#fefce8);background-color:#fffbeb;}
  .bg-gradient-to-r.from-blue-50{background-image:linear-gradient(to right,#eff6ff,#eef2ff);background-color:#eff6ff;}
  .bg-gradient-to-r.from-indigo-50{background-image:linear-gradient(to right,#eef2ff,#faf5ff);background-color:#eef2ff;}
  .bg-gradient-to-r.from-indigo-600{background-image:linear-gradient(to right,#4f46e5,#7e22ce);background-color:#4f46e5;}
  .bg-gradient-to-r.from-indigo-700{background-image:linear-gradient(to right,#4338ca,#7e22ce);background-color:#4338ca;}
  .bg-gradient-to-r.from-emerald-700{background-image:linear-gradient(to right,#047857,#0f766e);background-color:#047857;}
  .bg-gradient-to-br.from-blue-700{background-image:linear-gradient(to bottom right,#1d4ed8,#4338ca);background-color:#1d4ed8;}
  .border-slate-100{border-color:#f1f5f9;} .border-slate-200{border-color:#e2e8f0;} .border-slate-300{border-color:#cbd5e1;} .border-slate-400{border-color:#94a3b8;}
  .border-indigo-100{border-color:#e0e7ff;} .border-indigo-200{border-color:#c7d2fe;} .border-indigo-300{border-color:#a5b4fc;} .border-indigo-400{border-color:#818cf8;} .border-indigo-600{border-color:#4f46e5;} .border-indigo-700{border-color:#4338ca;}
  .border-emerald-100{border-color:#d1fae5;} .border-emerald-200{border-color:#a7f3d0;} .border-emerald-300{border-color:#6ee7b7;} .border-emerald-400{border-color:#34d399;} .border-emerald-600{border-color:#059669;} .border-emerald-700{border-color:#047857;}
  .border-green-200{border-color:#bbf7d0;} .border-green-300{border-color:#86efac;} .border-green-400{border-color:#4ade80;}
  .border-amber-100{border-color:#fef3c7;} .border-amber-200{border-color:#fde68a;} .border-amber-300{border-color:#fcd34d;} .border-amber-400{border-color:#fbbf24;} .border-amber-700{border-color:#b45309;}
  .border-yellow-200{border-color:#fef08a;} .border-yellow-300{border-color:#fde047;}
  .border-orange-200{border-color:#fed7aa;} .border-red-200{border-color:#fecaca;} .border-red-300{border-color:#fca5a5;} .border-red-700{border-color:#b91c1c;}
  .border-rose-200{border-color:#fecdd3;} .border-rose-300{border-color:#fda4af;} .border-rose-500{border-color:#f43f5e;}
  .border-teal-200{border-color:#99f6e4;} .border-teal-300{border-color:#5eead4;}
  .border-cyan-100{border-color:#cffafe;} .border-cyan-200{border-color:#a5f3fc;} .border-cyan-300{border-color:#67e8f9;} .border-cyan-400{border-color:#22d3ee;} .border-cyan-700{border-color:#0e7490;}
  .border-purple-200{border-color:#e9d5ff;} .border-purple-300{border-color:#d8b4fe;}
  .border-violet-200{border-color:#ddd6fe;} .border-blue-200{border-color:#bfdbfe;} .border-blue-300{border-color:#93c5fd;} .border-blue-600{border-color:#2563eb;} .border-sky-300{border-color:#7dd3fc;}
  .text-white{color:#ffffff;} .text-black{color:#000000;} .text-slate-950{color:#020617;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#64748b;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;}
  .text-emerald-950{color:#022c22;} .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;} .text-emerald-600{color:#059669;}
  .text-green-900{color:#14532d;} .text-green-800{color:#166534;} .text-green-700{color:#15803d;} .text-green-600{color:#16a34a;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;} .text-amber-600{color:#d97706;}
  .text-yellow-950{color:#422006;} .text-yellow-900{color:#713f12;} .text-yellow-800{color:#854d0e;} .text-yellow-700{color:#a16207;}
  .text-orange-950{color:#431407;} .text-orange-900{color:#7c2d12;} .text-orange-800{color:#9a3412;}
  .text-red-900{color:#7f1d1d;} .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;} .text-red-600{color:#dc2626;}
  .text-rose-900{color:#881337;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;}
  .text-teal-950{color:#042f2e;} .text-teal-900{color:#134e4a;} .text-teal-800{color:#115e59;} .text-teal-700{color:#0f766e;}
  .text-cyan-900{color:#164e63;} .text-cyan-800{color:#155e75;} .text-cyan-700{color:#0e7490;}
  .text-sky-900{color:#0c4a6e;} .text-blue-900{color:#1e3a8a;} .text-blue-800{color:#1e40af;} .text-blue-700{color:#1d4ed8;} .text-blue-600{color:#2563eb;}
  .text-purple-900{color:#581c87;} .text-purple-800{color:#6b21a8;} .text-purple-700{color:#7e22ce;} .text-purple-600{color:#9333ea;}
  .text-violet-950{color:#2e1065;} .text-violet-900{color:#4c1d95;} .text-violet-800{color:#5b21b6;} .text-violet-700{color:#6d28d9;}
  .opacity-60{opacity:.6;} .opacity-75{opacity:.75;} .opacity-80{opacity:.8;} .opacity-90{opacity:.9;} .opacity-95{opacity:.95;}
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

async function auditViewAcrossThemes(page, label, cssText, markup) {
  for (const theme of THEMES) {
    const html = `<!doctype html><html lang="en" ${theme.htmlAttrs}><head><meta charset="utf-8"><title>${label} (${theme.name})</title><style>${UTILITY_SHIM}\n${cssText}</style></head><body class="${theme.bodyCls}"><main><h1>${label}</h1>${markup}</main></body></html>`;
    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    await page.addScriptTag({ content: axe.source });
    const res = await page.evaluate(async (helperSrc) => {
      // eslint-disable-next-line no-new-func
      const runAudit = new Function('root', `${helperSrc}; return auditAllVisibleText(root);`);
      const contrast = runAudit(document.querySelector('main'));
      const axeRes = await window.axe.run(document, {
        rules: {
          'color-contrast': { enabled: false },
          'heading-order': { enabled: false },
          'region': { enabled: false },
        },
      });
      return {
        checked: contrast.checked,
        issues: contrast.issues,
        axeViolations: axeRes.violations.map(v => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.slice(0, 3).map(n => n.html.slice(0, 120)),
        })),
      };
    }, CONTRAST_HELPER_SOURCE);

    expect(res.checked, `${label} [${theme.name}] should inspect visible text`).toBeGreaterThan(3);
    expect(res.issues, `${label} [${theme.name}] contrast failures: ${JSON.stringify(res.issues)}`).toEqual([]);
    expect(res.axeViolations, `${label} [${theme.name}] axe violations: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
  }
}

describe('Wave 29: Educator Reports & STEM/Interactive Views WCAG + 10-Theme Export Audit', () => {
  it('Wave 29A: LessonPlanView, AnalysisView, AlignmentReportView, DirectionsResultView pass >=4.5:1 contrast and 0 axe violations across all 7 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.LessonPlanView, 'view_lesson_plan_module.js');
    loadModuleOnce(() => window.AlloModules?.AnalysisView, 'view_analysis_module.js');
    loadModuleOnce(() => window.AlloModules?.AlignmentReportView, 'view_alignment_report_module.js');
    loadModuleOnce(() => window.AlloModules?.DirectionsResult?.DirectionsResultView, 'view_directions_result_module.js');

    const LessonPlanView = window.AlloModules.LessonPlanView;
    const AnalysisView = window.AlloModules.AnalysisView;
    const AlignmentReportView = window.AlloModules.AlignmentReportView;
    const DirectionsResultView = window.AlloModules.DirectionsResult.DirectionsResultView;

    const lessonMarkup = renderToMarkup(LessonPlanView, {
      generatedContent: {
        id: 'lp-29',
        type: 'lesson-plan',
        title: 'Fractions on a Number Line',
        config: { gradeLevel: '4th Grade', subject: 'Math' },
        data: {
          essentialQuestion: 'How do unit fractions show distance on a number line?',
          objectives: ['Partition a number line into equal fourths.', 'Explain why 3/4 is greater than 1/2.'],
          successCriteria: ['I can mark 3/4 accurately between 0 and 1.', { statement: 'I can justify my placement with models.' }],
          materialsNeeded: ['Number line strips', 'Fraction bar tiles'],
          assessmentIdeas: ['Exit ticket: locate 2/3 and 3/4 on separate lines.'],
          timing: [{ label: 'Warm-up', minutes: 5 }, { label: 'Guided Practice', minutes: 20 }, { label: 'Exit Ticket', minutes: 5 }],
          udlSupports: {
            engagement: ['Offer partner choice and real-world measuring tasks.'],
            representation: ['Pair visual number lines with spoken read-aloud cues.'],
            actionExpression: ['Allow oral, sketched, or written explanations.']
          }
        }
      },
      isTeacherMode: true,
      t: realT,
      renderFormattedText: (s) => React.createElement('span', null, String(s || '')),
      normalizeResourceLinks: (s) => String(s || ''),
      normalizeMaterialItem: (m) => (typeof m === 'string' ? { text: m, resourceId: null } : m),
      BilingualFieldRenderer: ({ text }) => React.createElement('span', null, String(text || '')),
    });

    const analysisMarkup = renderToMarkup(AnalysisView, {
      generatedContent: {
        id: 'an-29',
        type: 'analysis',
        title: 'Watershed Ecology Passage',
        data: {
          originalText: 'Wetlands filter runoff before water enters rivers and coastal estuaries. Plant roots slow currents and trap sediment.',
          readingLevel: { range: '6th Grade', explanation: 'Clear academic vocabulary with moderate sentence complexity.' },
          concepts: ['Watersheds', 'Sediment filtration', 'Coastal estuaries'],
          accuracy: {
            rating: 'Moderate',
            reason: 'Mostly accurate, with one date claim needing review.',
            discrepancies: [
              { claim: 'Wetlands remove 100% of pollutants.', issue: 'Overstates filtration rate; typically 60-90%.', suggestion: 'Wetlands remove a large share of pollutants.' },
              { claim: 'Estuaries contain only freshwater.', issue: 'Estuaries mix freshwater and saltwater.', suggestion: 'Estuaries blend freshwater with ocean saltwater.' }
            ],
            verifiedFacts: ['Plant roots stabilize stream banks and slow runoff.']
          },
          grammar: [
            { original: 'roots slows currents', correction: 'roots slow currents', explanation: 'Plural subject requires plural verb.' },
            { original: 'befor water enters', correction: 'before water enters', explanation: 'Spelling fix.' }
          ]
        }
      },
      isTeacherMode: true,
      isProcessing: false,
      isEditingAnalysis: false,
      sourceRefineInstruction: '',
      downloadingContentId: null,
      selectedDiscrepancies: new Set([0]),
      selectedGrammarErrors: new Set([0]),
      analysisEditorRef: { current: null },
      toggleDiscrepancySelection: () => {},
      toggleGrammarErrorSelection: () => {},
      setGeneratedContent: () => {},
      setGenerationStep: () => {},
      setIsProcessing: () => {},
      setInputText: () => {},
      setSelectedGrammarErrors: () => {},
      setSourceRefineInstruction: () => {},
      handleAiRefineSource: () => {},
      handleAnalysisTextChange: () => {},
      handleAutoCorrectSource: () => {},
      handleDownloadAudio: () => {},
      handleFormatText: () => {},
      handleToggleIsEditingAnalysis: () => {},
      addToast: () => {},
      callGemini: () => {},
      warnLog: () => {},
      t: realT,
      formatInlineText: (s) => String(s || ''),
      renderFormattedText: (s) => React.createElement('p', null, String(s || '')),
      splitReferencesFromBody: (s) => ({ body: String(s || ''), references: '' }),
      BilingualFieldRenderer: ({ text }) => React.createElement('span', null, String(text || '')),
      SourceReferencesPanel: () => null,
    });

    const alignmentMarkup = renderToMarkup(AlignmentReportView, {
      generatedContent: {
        id: 'ar-29',
        type: 'alignment-report',
        timestamp: '2026-12-01T00:00:00.000Z',
        data: {
          reports: [
            { code: 'NGSS MS-LS2-3', title: 'Matter & Energy Cycling', alignmentScore: 88, status: 'Aligned', notes: 'Strong modeling tasks across lessons.' }
          ],
          comprehensive: {
            auditLanguage: 'English',
            auditLanguageTag: 'en',
            auditMetadata: { generatedAt: '2026-12-01T00:00:00.000Z' },
            auditScope: { selectionMode: 'explicit artifact IDs', requestedArtifactIds: ['a1', 'a2'], includedArtifactIds: ['a1', 'a2'], includedTypes: ['quiz', 'lesson-plan'] },
            overall: {
              score: 86,
              dimensionsEvaluated: 4,
              totalDimensions: 9,
              dimensionScores: { standards: 90, udl: 88, accessibility: 84, culturalResponsiveness: 82 },
              perDimensionPercent: { standards: 90, udl: 88, accessibility: 84, culturalResponsiveness: 82 },
              blockingIssues: ['Add alt text to one remaining diagram in Quiz item 3.']
            },
            dimensions: {
              standards: { score: 90, status: 'Strong', summary: 'Aligned to core performance expectations.', recommendations: ['Add one transfer prompt.'] },
              udl: { score: 88, status: 'Strong', summary: 'Multiple means of engagement and expression present.', recommendations: ['Include audio glossary link.'] },
              accessibility: { score: 84, status: 'Good', summary: 'Keyboard focus and headings verified.', recommendations: ['Review alt text on diagram 3.'] },
              culturalResponsiveness: { score: 82, status: 'Good', summary: 'Draws on community watershed examples.', recommendations: ['Invite local student observations.'] }
            }
          }
        }
      },
      history: [
        { id: 'a1', type: 'quiz', title: 'Watershed Quiz', timestamp: '2026-11-30T00:00:00.000Z' },
        { id: 'a2', type: 'lesson-plan', title: 'Watershed Lesson', timestamp: '2026-11-30T00:00:00.000Z' }
      ],
      isProcessing: false,
      onRerunAudit: () => {},
      t: () => undefined,
    });

    const directionsMarkup = renderToMarkup(DirectionsResultView, {
      t: () => undefined,
      title: 'Watershed Inquiry Quest',
      bodyHtml: '<p>Read the watershed briefing, complete your vocabulary review, and share one evidence-based claim.</p>',
      choiceBoard: {
        enabled: true,
        title: 'Choose Your Practice Path',
        prompt: 'Pick one activity to deepen your understanding:',
        choices: [
          { resourceRef: 'res-g', label: 'Explore Visual Glossary', selected: true },
          { resourceRef: 'res-q', label: 'Take Practice Quiz', selected: false }
        ]
      },
      goalViews: [
        { id: 'g1', label: 'Read the watershed briefing', kind: 'visited', done: true, resourceRef: 'res-a' },
        { id: 'g2', label: 'Check 5 glossary terms', kind: 'manual', done: false, resourceRef: 'res-g' },
        { id: 'g3', label: 'Submit reflection claim', kind: 'manual', done: false, resourceRef: 'res-w' }
      ],
      onToggleGoal: () => {},
      onJumpToResource: () => {},
      onSelectChoice: () => {},
    });

    const cssBundle = [
      'allo-lesson-plan-a11y-css',
      'allo-analysis-view-a11y-css',
      'allo-alignment-report-a11y-css',
      'allo-directions-result-a11y-css'
    ].map(id => document.getElementById(id)?.textContent || '').join('\n');

    expect(cssBundle).toContain('[data-lesson-plan="true"]');
    expect(cssBundle).toContain('[data-analysis-view="true"]');
    expect(cssBundle).toContain('.curriculum-audit-report');
    expect(cssBundle).toContain('[data-directions-result="true"]');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
    try {
      await auditViewAcrossThemes(page, 'LessonPlanView', cssBundle, lessonMarkup);
      await auditViewAcrossThemes(page, 'AnalysisView', cssBundle, analysisMarkup);
      await auditViewAcrossThemes(page, 'AlignmentReportView', cssBundle, alignmentMarkup);
      await auditViewAcrossThemes(page, 'DirectionsResultView', cssBundle, directionsMarkup);
    } finally {
      await page.close();
    }
  }, 90_000);

  it('Wave 29B: MathView, TimelineView, FaqView, SentenceFramesView pass >=4.5:1 contrast and 0 axe violations across all 7 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.MathView, 'view_math_module.js');
    loadModuleOnce(() => window.AlloModules?.TimelineView, 'view_timeline_module.js');
    loadModuleOnce(() => window.AlloModules?.FaqView, 'view_faq_module.js');
    loadModuleOnce(() => window.AlloModules?.SentenceFramesView, 'view_sentence_frames_module.js');

    const MathView = window.AlloModules.MathView;
    const TimelineView = window.AlloModules.TimelineView;
    const FaqView = window.AlloModules.FaqView;
    const SentenceFramesView = window.AlloModules.SentenceFramesView;

    const mathMarkup = renderToMarkup(MathView, {
      generatedContent: {
        id: 'math-29',
        type: 'math',
        title: 'Linear Equations Practice',
        data: {
          subject: 'Algebra 1',
          meta: 'Algebra 1 - Linear Equations',
          graphSvg: '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><rect width="240" height="120" fill="#ffffff"/><line x1="20" y1="100" x2="220" y2="20" stroke="#1e293b" stroke-width="2"/><text x="30" y="30" fill="#0f172a" font-size="12">y = 2x + 1</text></svg>',
          problems: [
            {
              id: 'p1',
              title: 'Solve for x',
              question: 'Solve 2x + 4 = 12 for x.',
              answer: 'x = 4',
              steps: [
                { explanation: 'Subtract 4 from both sides.', latex: '2x = 8' },
                { explanation: 'Divide both sides by 2.', latex: 'x = 4' }
              ]
            },
            {
              id: 'p2',
              title: 'Find slope',
              question: 'Find the slope between (1, 3) and (3, 7).',
              answer: '2',
              steps: [{ explanation: 'Compute (7 - 3) / (3 - 1).', latex: 'm = 2' }]
            }
          ]
        }
      },
      isTeacherMode: false,
      isIndependentMode: true,
      showMathAnswers: false,
      mathSelfGradeMode: false,
      studentResponses: { 'math-29': { 'p1': '2x = 8 so x = 4', 'p2': 'rise is 4, run is 2' } },
      mathCheckResults: {
        'math-29': {
          'p1': { checked: true, verdict: 'correct', score: 100, feedback: 'Great isolation of the variable!', hintsUsed: 1, xpEarned: 75 }
        }
      },
      mathHintData: {
        'math-29': {
          'p2': { count: 1, hints: ['Remember slope is change in y divided by change in x.'], loading: false }
        }
      },
      handleStudentInput: () => {},
      handleCheckMathWork: () => {},
      handleResetMathCheck: () => {},
      handleGetMathHint: () => {},
      handleToggleMathSelfGrade: () => {},
      copyToClipboard: () => {},
      t: () => '',
      formatInlineText: (s) => String(s || ''),
    });

    const timelineMarkup = renderToMarkup(TimelineView, {
      generatedContent: {
        id: 'tl-29',
        type: 'timeline',
        title: 'Water Cycle Sequence',
        data: {
          mode: 'process',
          progressionLabel: 'Stages in Order',
          items: [
            { date: 'Stage 1', event: 'Solar energy warms surface water and causes evaporation.', verification: { factual: true, position: true, rationale: 'Evaporation initiates atmospheric moisture transport.' } },
            { date: 'Stage 2', event: 'Water vapor cools and condenses into clouds.', verification: { factual: false, position: true, concern: 'Clarify condensation nuclei role.' } },
            { date: 'Stage 3', event: 'Precipitation returns water to watersheds.' }
          ]
        }
      },
      isTeacherMode: true,
      isIndependentMode: false,
      isEditingTimeline: false,
      isVerifyingTimeline: false,
      isRevisingTimeline: false,
      isAutoFixingTimeline: false,
      timelineImageSize: 128,
      TIMELINE_MODE_DEFINITIONS: { chronological: { label: 'Chronological' }, process: { label: 'Process Steps' } },
      handleSetIsTimelineGameToTrue: () => {},
      handleToggleIsEditingTimeline: () => {},
      handleVerifyTimelineAccuracy: () => {},
      t: (k) => (k === 'timeline.start_marker' ? 'Start' : k === 'timeline.order_by' ? 'Order by:' : ''),
    });

    const faqMarkup = renderToMarkup(FaqView, {
      generatedContent: {
        id: 'faq-29',
        type: 'faq',
        title: 'Photosynthesis FAQ',
        data: [
          {
            question: 'Why do most plant leaves appear green?',
            answer: 'Chlorophyll absorbs red and blue wavelengths and reflects green light.',
            evidence: 'Lab Spectrum Table, p. 42'
          },
          {
            question: 'Where do light-dependent reactions occur?',
            answer: 'They take place across the thylakoid membranes inside chloroplasts.'
          }
        ]
      },
      isTeacherMode: true,
      isEditingFaq: false,
      leveledTextLanguage: 'English',
      splitTextToSentences: (s) => String(s || '').split(/(?<=[.!?])\s+/).filter(Boolean),
      handleSpeak: () => {},
      handleToggleIsEditingFaq: () => {},
      t: () => '',
    });

    const scaffoldMarkup = renderToMarkup(SentenceFramesView, {
      generatedContent: {
        id: 'sf-29',
        type: 'sentence-frames',
        title: 'Claim & Evidence Writing Scaffolds',
        data: {
          mode: 'list',
          wordBank: ['watershed', 'filtration', 'sediment', 'estuary'],
          items: [
            { text: 'Based on the watershed data, wetlands improve water quality because ___.', tier: 'emerging' },
            { text: 'Furthermore, reducing sediment runoff protects coastal habitats by ___.', tier: 'expanding' }
          ]
        }
      },
      isTeacherMode: false,
      isIndependentMode: true,
      isEditingScaffolds: false,
      studentResponses: {
        'sf-29': {
          0: 'plant roots support filtration and trap sediment before it reaches the estuary.'
        }
      },
      gradingSession: {
        isOpen: false,
        finalScore: 92,
        feedback: {
          feedback: {
            strength: 'Strong integration of academic vocabulary and clear causal link.',
            improvement: 'Cite one quantitative measurement from the watershed table.'
          }
        }
      },
      handleStudentInput: () => {},
      t: realT,
    });

    const cssBundle = [
      'allo-math-view-a11y-css',
      'allo-timeline-view-a11y-css',
      'allo-faq-view-a11y-css',
      'allo-sentence-frames-a11y-css'
    ].map(id => document.getElementById(id)?.textContent || '').join('\n');

    expect(cssBundle).toContain('[data-math-view="true"]');
    expect(cssBundle).toContain('[data-timeline-view="true"]');
    expect(cssBundle).toContain('[data-faq-view]');
    expect(cssBundle).toContain('[data-sentence-frames-view="true"]');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
    try {
      await auditViewAcrossThemes(page, 'MathView', cssBundle, mathMarkup);
      await auditViewAcrossThemes(page, 'TimelineView', cssBundle, timelineMarkup);
      await auditViewAcrossThemes(page, 'FaqView', cssBundle, faqMarkup);
      await auditViewAcrossThemes(page, 'SentenceFramesView', cssBundle, scaffoldMarkup);
    } finally {
      await page.close();
    }
  }, 90_000);

  it('Wave 29C: all 9 offline-safe CSP HTML exporters pass 10-theme contrast, print-hardening, and 0 axe violations (90 documents)', async () => {
    loadModuleOnce(() => window.AlloModules?.LessonPlanView, 'view_lesson_plan_module.js');
    loadModuleOnce(() => window.AlloModules?.AnalysisView, 'view_analysis_module.js');
    loadModuleOnce(() => window.AlloModules?.AlignmentReportView, 'view_alignment_report_module.js');
    loadModuleOnce(() => window.AlloModules?.DirectionsResult?.DirectionsResultView, 'view_directions_result_module.js');
    loadModuleOnce(() => window.AlloModules?.MathView, 'view_math_module.js');
    loadModuleOnce(() => window.AlloModules?.TimelineView, 'view_timeline_module.js');
    loadModuleOnce(() => window.AlloModules?.FaqView, 'view_faq_module.js');
    loadModuleOnce(() => window.AlloModules?.SentenceFramesView, 'view_sentence_frames_module.js');

    const lpHelpers = window.AlloModules.LessonPlanView.helpers;
    const anHelpers = window.AlloModules.AnalysisView.helpers;
    const arHelpers = window.AlloModules.AlignmentReportView.helpers;
    const drHelpers = window.AlloModules.DirectionsResult.DirectionsResultView.helpers;
    const maHelpers = window.AlloModules.MathView.helpers;
    const tlHelpers = window.AlloModules.TimelineView.helpers;
    const fqHelpers = window.AlloModules.FaqView.helpers;
    const sfHelpers = window.AlloModules.SentenceFramesView.helpers;

    const exporters = [
      {
        name: 'LessonPlan Summary HTML',
        build: (readingTheme) => lpHelpers.buildSummaryHtml(
          {
            id: 'lp-29',
            title: 'Fractions on a Number Line',
            data: {
              essentialQuestion: 'Where does 3/4 sit on a number line?',
              objectives: ['Partition a number line into equal fourths.'],
              successCriteria: ['I can mark 3/4 between 0 and 1.'],
              materialsNeeded: ['Number line strips'],
              assessmentIdeas: ['Exit ticket: locate 2/3 and 3/4.'],
              timing: [{ label: 'Warm-up', minutes: 5 }, { label: 'Practice', minutes: 20 }],
            }
          },
          { t: realT, title: 'Fractions on a Number Line', gradeLevel: '4th Grade', readingTheme }
        )
      },
      {
        name: 'LessonPlan Study HTML',
        build: (readingTheme) => lpHelpers.buildStudyHtml(
          {
            id: 'lp-29',
            title: 'Fractions on a Number Line',
            data: {
              essentialQuestion: 'Where does 3/4 sit on a number line?',
              objectives: ['Partition a number line into equal fourths.'],
              successCriteria: ['I can mark 3/4 between 0 and 1.'],
              materialsNeeded: ['Number line strips'],
              activities: ['Mark 1/4, 2/4, and 3/4 on a paper strip.']
            }
          },
          { t: realT, title: 'Fractions on a Number Line', gradeLevel: '4th Grade', readingTheme }
        )
      },
      {
        name: 'Analysis Brief HTML',
        build: (readingTheme) => anHelpers.analysisBuildBriefHtml({
          title: 'Watershed Ecology Brief',
          data: {
            originalText: 'Wetlands filter runoff before water enters rivers.',
            readingLevel: { range: '6th Grade', explanation: 'Clear vocabulary.' },
            concepts: ['Watersheds', 'Filtration'],
            accuracy: {
              rating: 'High',
              reason: 'Verified against ecology texts.',
              discrepancies: [{ claim: '100% filtration', issue: 'Overstated', suggestion: 'High filtration' }],
              verifiedFacts: ['Roots stabilize banks.']
            },
            grammar: [{ original: 'roots slows', correction: 'roots slow', explanation: 'Agreement' }]
          },
          readingTheme
        })
      },
      {
        name: 'Alignment Report HTML',
        build: (readingTheme) => arHelpers.alignmentBuildReportHtml({
          title: 'Watershed Unit Alignment Audit',
          data: {
            reports: [{ code: 'NGSS MS-LS2-3', title: 'Matter & Energy', alignmentScore: 88, status: 'Aligned', notes: 'Strong models.' }],
            comprehensive: {
              overall: { score: 86, dimensionsEvaluated: 2, totalDimensions: 9, dimensionScores: { standards: 90, udl: 84 }, perDimensionPercent: { standards: 90, udl: 84 }, blockingIssues: ['Check diagram alt text.'] },
              dimensions: {
                standards: { score: 90, status: 'Strong', summary: 'Aligned.', recommendations: ['Add transfer prompt.'] },
                udl: { score: 84, status: 'Good', summary: 'Multimodal.', recommendations: ['Link audio glossary.'] }
              }
            }
          },
          readingTheme
        })
      },
      {
        name: 'Directions Checklist HTML',
        build: (readingTheme) => drHelpers.directionsBuildChecklistHtml({
          title: 'Watershed Inquiry Quest',
          studentName: 'Jordan',
          bodyText: 'Read the briefing, review vocabulary, and write a claim.',
          goals: [
            { id: 'g1', label: 'Read watershed briefing', done: true },
            { id: 'g2', label: 'Review 5 glossary terms', done: false }
          ],
          readingTheme
        })
      },
      {
        name: 'Math Portfolio HTML',
        build: (readingTheme) => maHelpers.mathBuildPortfolioHtml({
          title: 'Linear Equations Portfolio',
          subject: 'Algebra 1',
          studentName: 'Jordan',
          includeAnswerKey: true,
          teacherOverride: { score: '95%', note: 'Excellent step justification.' },
          problems: [
            { id: 'p1', __viewKey: 'p1', title: 'Solve for x', question: 'Solve 2x + 4 = 12.', answer: 'x = 4' },
            { id: 'p2', __viewKey: 'p2', title: 'Slope', question: 'Find slope of (1,3) to (3,7).', answer: '2' }
          ],
          studentAnswers: { p1: '2x = 8, x = 4', p2: '4/2 = 2' },
          checkResults: {
            p1: { checked: true, verdict: 'correct', score: 100, feedback: 'Spot on!' },
            p2: { checked: true, verdict: 'partial', score: 75, feedback: 'Show the rise/run formula.' }
          },
          hintData: { p2: { count: 1, solutionViewed: true } },
          readingTheme
        })
      },
      {
        name: 'Timeline Portfolio HTML',
        build: (readingTheme) => tlHelpers.timelineBuildPortfolioHtml({
          title: 'Water Cycle Sequence',
          studentName: 'Jordan',
          progressionLabel: 'Stages in Order',
          includeOrderedKey: true,
          teacherOverride: { score: 'A', note: 'Clear causal links.' },
          items: [
            { date: 'Stage 1', event: 'Evaporation lifts vapor into the air.' },
            { date: 'Stage 2', event: 'Condensation forms clouds.' }
          ],
          reasoningText: 'First solar heating causes evaporation, which then leads to condensation as vapor cools.',
          readingTheme
        })
      },
      {
        name: 'FAQ Study Sheet HTML',
        build: (readingTheme) => fqHelpers.faqBuildStudyHtml({
          title: 'Photosynthesis FAQ',
          studentName: 'Jordan',
          studyMode: false,
          includeAnswers: true,
          items: [
            { question: 'Why are leaves green?', answer: 'Chlorophyll reflects green light.', evidence: 'Lab Table p. 42' },
            { question: 'Where do light reactions occur?', answer: 'In thylakoid membranes.' }
          ],
          studyMarks: { 0: 'got-it', 1: 'review' },
          tryDrafts: { 0: 'Chlorophyll reflects green wavelengths.' },
          readingTheme
        })
      },
      {
        name: 'Sentence Frames Portfolio HTML',
        build: (readingTheme) => sfHelpers.scaffoldBuildPortfolioHtml({
          title: 'Claim & Evidence Portfolio',
          studentName: 'Jordan',
          teacherOverride: { score: '92%', note: 'Great evidence integration.' },
          data: {
            mode: 'frames',
            wordBank: ['watershed', 'filtration', 'sediment'],
            items: [
              { text: 'Wetlands improve water quality because ___.' },
              { text: 'In addition, roots trap ___.' }
            ]
          },
          responses: { 0: 'roots support filtration in the watershed', 1: 'sediment' },
          gradingSession: {
            finalScore: 92,
            feedback: { feedback: { strength: 'Clear claim.', improvement: 'Add data.' } }
          },
          readingTheme
        })
      }
    ];

    const b = await getBrowser();
    const ctx = await b.newContext({ bypassCSP: true, viewport: { width: 1024, height: 800 } });
    const page = await ctx.newPage();
    try {
      let docsAudited = 0;
      for (const exp of exporters) {
        for (const theme of EXPORT_THEMES) {
          const docHtml = exp.build(theme);
          expect(docHtml, `${exp.name} [${theme}] missing CSP`).toContain("default-src 'none'");
          expect(docHtml, `${exp.name} [${theme}] missing <main>`).toContain('<main>');
          expect(docHtml, `${exp.name} [${theme}] missing color-scheme`).toContain('color-scheme:');
          expect(docHtml, `${exp.name} [${theme}] missing print-color-adjust`).toContain('print-color-adjust:exact');
          expect(docHtml, `${exp.name} [${theme}] missing @media print`).toContain('@media print');

          await page.setContent(docHtml, { waitUntil: 'domcontentloaded' });
          await page.addScriptTag({ content: axe.source });
          const res = await page.evaluate(async (helperSrc) => {
            // eslint-disable-next-line no-new-func
            const runAudit = new Function('root', `${helperSrc}; return auditAllVisibleText(root);`);
            const contrast = runAudit(document.body);
            const axeRes = await window.axe.run(document, {
              rules: {
                'color-contrast': { enabled: false },
                'heading-order': { enabled: false },
              },
            });
            return {
              checked: contrast.checked,
              issues: contrast.issues,
              axeViolations: axeRes.violations.map(v => ({
                id: v.id,
                impact: v.impact,
                nodes: v.nodes.slice(0, 3).map(n => n.html.slice(0, 120)),
              })),
            };
          }, CONTRAST_HELPER_SOURCE);

          expect(res.checked, `${exp.name} [${theme}] checked visible text`).toBeGreaterThan(3);
          expect(res.issues, `${exp.name} [${theme}] contrast issues: ${JSON.stringify(res.issues)}`).toEqual([]);
          expect(res.axeViolations, `${exp.name} [${theme}] axe violations: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
          docsAudited++;
        }
      }
      expect(docsAudited).toBe(90);
    } finally {
      await ctx.close();
    }
  }, 150_000);
});
