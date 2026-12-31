// @vitest-environment jsdom
import { afterAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
const TestUtils = require(resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = React.act || TestUtils.act;

window.React = React;
globalThis.React = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.AlloLanguageContext = React.createContext({ currentUiLanguage: 'English', setUiLanguage: () => {}, isTranslating: false });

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
  'Eye', 'EyeOff', 'Copy', 'ImageIcon', 'CheckCircle', 'CheckCircle2', 'CheckSquare', 'Pencil', 'Globe', 'RefreshCw',
  'Sparkles', 'ChevronDown', 'ChevronUp', 'ChevronRight', 'ExternalLink', 'FileText', 'AlertTriangle', 'AlertCircle',
  'ClipboardList', 'Volume2', 'VolumeX', 'Mic', 'MicOff', 'Plus', 'Trash2', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'Undo2',
  'X', 'XCircle', 'Gamepad2', 'GripVertical', 'ListOrdered', 'List', 'ListChecks', 'Loader2', 'Ban', 'Send', 'Check',
  'BookOpen', 'Brain', 'Download', 'Layout', 'Filter', 'FolderDown', 'FolderOpen', 'PenTool', 'MessageSquare',
  'Users', 'Search', 'Sparkle', 'SlidersHorizontal', 'Printer', 'HelpCircle', 'Award', 'Clock', 'Cpu', 'QrCode',
  'Save', 'Quote', 'Bold', 'Italic', 'DoorOpen', 'GalleryHorizontal', 'GitMerge', 'Heart', 'Highlighter', 'History',
  'Info', 'Languages', 'Lightbulb', 'Lock', 'Unlock', 'Maximize', 'Maximize2', 'Minimize', 'Minimize2', 'MonitorPlay',
  'MousePointerClick', 'Pause', 'Play', 'Settings', 'Share2', 'Shield', 'ShieldCheck', 'Shuffle', 'Stamp', 'Star',
  'StopCircle', 'Tag', 'Trophy', 'Wifi', 'WifiOff', 'Zap', 'Sliders', 'User', 'Radio', 'Compass', 'Layers', 'Home', 'Folder',
  'Edit', 'Edit3', 'Key', 'Palette', 'Sun', 'Moon', 'Contrast', 'Type', 'Bell', 'Calendar', 'Wand2', 'FolderPlus', 'LogOut',
  'Smartphone', 'Monitor', 'FileDown', 'Upload', 'Bookmark', 'Link', 'Link2', 'Video', 'Music', 'Feather', 'Rocket', 'FlaskConical',
  'FileCheck', 'FileCode', 'GraduationCap', 'Accessibility', 'Library', 'Clapperboard', 'Film', 'PlayCircle', 'Subtitles'
]) {
  window[iconName] = makeIcon(iconName);
  globalThis[iconName] = window[iconName];
}
window.sanitizeHtml = (s) => String(s || '');
window.sanitizeSvgGraph = (s) => String(s || '');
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
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,th,td,input,select,textarea,div,code,kbd');
    for (const el of nodes) {
      if (el.closest('[hidden]') || el.classList.contains('sr-only')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (cs.getPropertyValue('-webkit-background-clip') === 'text' || cs.backgroundClip === 'text' || (cs.color === 'rgba(0, 0, 0, 0)' && /gradient/i.test(cs.backgroundImage || ''))) continue;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      const isFormControl = el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA';
      let directText = '';
      if (isFormControl) {
        if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'range' || el.type === 'file') continue;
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
  .fixed{position:static;}
  .w-full{width:100%;} .max-w-md{max-width:28rem;} .max-w-lg{max-width:32rem;} .max-w-2xl{max-width:42rem;} .max-w-3xl{max-width:48rem;} .max-w-4xl{max-width:56rem;}
  .min-h-11,.min-h-\\[44px\\]{min-height:2.75rem;} .min-w-11,.min-w-\\[44px\\]{min-width:2.75rem;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2\\.5{padding:.625rem;} .p-2{padding:.5rem;} .p-1\\.5{padding:.375rem;} .p-1{padding:.25rem;}
  .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3\\.5{padding-left:.875rem;padding-right:.875rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;}
  .py-4{padding-top:1rem;padding-bottom:1rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;} .inline-block{display:inline-block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .justify-between{justify-content:space-between;} .justify-center{justify-content:center;}
  .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;}
  .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-md{border-radius:.375rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;}
  .text-3xl{font-size:1.875rem;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;}
  .bg-white{background-color:#ffffff;} .bg-white\\/80{background-color:rgba(255,255,255,.8);} .bg-white\\/90{background-color:rgba(255,255,255,.9);} .bg-white\\/95{background-color:rgba(255,255,255,.95);}
  .bg-black{background-color:#000000;} .bg-black\\/80{background-color:rgba(0,0,0,.8);} .bg-black\\/60{background-color:rgba(0,0,0,.6);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-600{background-color:#475569;} .bg-slate-700{background-color:#334155;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;} .bg-slate-950{background-color:#020617;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-900{background-color:#312e81;} .bg-indigo-950{background-color:#1e1b4b;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-600{background-color:#059669;} .bg-emerald-700{background-color:#047857;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-600{background-color:#d97706;} .bg-amber-700{background-color:#b45309;} .bg-amber-800{background-color:#92400e;}
  .bg-yellow-50{background-color:#fefce8;} .bg-yellow-100{background-color:#fef9c3;} .bg-yellow-200{background-color:#fef08a;} .bg-yellow-400{background-color:#facc15;} .bg-yellow-700{background-color:#a16207;} .bg-yellow-800{background-color:#854d0e;}
  .bg-orange-50{background-color:#fff7ed;} .bg-orange-100{background-color:#ffedd5;} .bg-orange-700{background-color:#c2410c;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;} .bg-green-700{background-color:#15803d;}
  .bg-cyan-50{background-color:#ecfeff;} .bg-cyan-100{background-color:#cffafe;} .bg-cyan-700{background-color:#0e7490;}
  .bg-pink-50{background-color:#fdf2f8;} .bg-pink-100{background-color:#fce7f3;} .bg-pink-700{background-color:#be185d;}
  .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;} .bg-red-600{background-color:#dc2626;} .bg-red-700{background-color:#b91c1c;}
  .bg-blue-50{background-color:#eff6ff;} .bg-blue-100{background-color:#dbeafe;} .bg-blue-600{background-color:#2563eb;} .bg-blue-700{background-color:#1d4ed8;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-sky-100{background-color:#e0f2fe;} .bg-sky-600{background-color:#0284c7;} .bg-sky-700{background-color:#0369a1;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-600{background-color:#e11d48;} .bg-rose-700{background-color:#be123c;}
  .bg-teal-50{background-color:#f0fdfa;} .bg-teal-100{background-color:#ccfbf1;} .bg-teal-600{background-color:#0d9488;} .bg-teal-700{background-color:#0f766e;}
  .bg-purple-50{background-color:#faf5ff;} .bg-purple-100{background-color:#f3e8ff;} .bg-purple-600{background-color:#9333ea;} .bg-purple-700{background-color:#7e22ce;} .bg-purple-900{background-color:#581c87;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-600{background-color:#7c3aed;} .bg-violet-700{background-color:#6d28d9;}
  .from-purple-900{background-color:#312e81;} .from-indigo-600{background-color:#4f46e5;} .from-indigo-700{background-color:#4338ca;} .from-violet-600{background-color:#7c3aed;} .from-violet-700{background-color:#6d28d9;} .from-teal-600{background-color:#0d9488;}
  .text-white{color:#ffffff;} .text-black{color:#000000;} .text-slate-950{color:#020617;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#64748b;} .text-slate-300{color:#cbd5e1;} .text-slate-200{color:#e2e8f0;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;} .text-indigo-100{color:#e0e7ff;}
  .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;}
  .text-yellow-900{color:#713f12;} .text-yellow-800{color:#854d0e;} .text-yellow-700{color:#a16207;} .text-yellow-400{color:#facc15;} .text-yellow-300{color:#fde047;}
  .text-red-900{color:#7f1d1d;} .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;}
  .text-rose-900{color:#881337;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;}
  .text-teal-900{color:#134e4a;} .text-teal-800{color:#115e59;} .text-teal-700{color:#0f766e;}
  .text-sky-900{color:#0c4a6e;} .text-sky-800{color:#075985;} .text-sky-700{color:#0369a1;} .text-blue-900{color:#1e3a8a;} .text-blue-800{color:#1e40af;} .text-blue-700{color:#1d4ed8;}
  .text-purple-900{color:#581c87;} .text-purple-800{color:#6b21a8;} .text-purple-700{color:#7e22ce;} .text-purple-100{color:#f3e8ff;}
  .text-violet-900{color:#4c1d95;} .text-violet-800{color:#5b21b6;} .text-violet-700{color:#6d28d9;} .text-violet-100{color:#ede9fe;}
  .text-slate-100{color:#f1f5f9;} .text-emerald-100{color:#d1fae5;} .text-amber-100{color:#fef3c7;} .text-yellow-100{color:#fef9c3;} .text-sky-100{color:#e0f2fe;} .text-teal-100{color:#ccfbf1;} .text-rose-100{color:#ffe4e6;}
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

async function auditViewAcrossThemes(page, label, cssText, markup) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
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
          'landmark-banner-is-top-level': { enabled: false },
          'landmark-no-duplicate-banner': { enabled: false },
          'page-has-heading-one': { enabled: false },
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

    expect(res.checked, `${label} [${theme.name}] should inspect visible text`).toBeGreaterThan(2);
    expect(res.issues, `${label} [${theme.name}] contrast failures: ${JSON.stringify(res.issues)}`).toEqual([]);
    expect(res.axeViolations, `${label} [${theme.name}] axe violations: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
  }
}

describe('Wave 32: Dialogs, Overlays & Zero-CSP Exporters WCAG + Security Audit', () => {
  it('Wave 32A: all 7 Lane A dialogs & guided classroom views pass >=4.5:1 contrast & 0 axe violations across all 7 themes (49 live audits)', async () => {
    loadModuleOnce(() => window.AlloModules?.ConfirmDialog, 'view_confirm_dialog_module.js');
    loadModuleOnce(() => window.AlloModules?.PromptDialog, 'view_prompt_dialog_module.js');
    loadModuleOnce(() => window.AlloModules?.EducatorHubModal, 'view_educator_hub_modal_module.js');
    loadModuleOnce(() => window.AlloModules?.AssignmentCenter, 'view_assignment_center_module.js');
    loadModuleOnce(() => window.AlloModules?.EndSessionPreview, 'view_end_session_preview_module.js');
    loadModuleOnce(() => window.AlloModules?.DirectionsComposer, 'view_directions_composer_module.js');
    loadModuleOnce(() => window.AlloModules?.GuidedModeBanner, 'view_guided_mode_banner_module.js');

    const { ConfirmDialog } = window.AlloModules.ConfirmDialog;
    const { PromptDialog } = window.AlloModules.PromptDialog;
    const { EducatorHubModal } = window.AlloModules.EducatorHubModal;
    const { AssignmentCenterModal } = window.AlloModules.AssignmentCenter;
    const { EndSessionPreview } = window.AlloModules.EndSessionPreview;
    const { DirectionsComposerView } = window.AlloModules.DirectionsComposer;
    const { GuidedModeBanner } = window.AlloModules.GuidedModeBanner;

    const confirmMarkup = renderToMarkup(ConfirmDialog, {
      confirmDialog: {
        title: 'Archive Watershed Unit?',
        message: 'Archived lessons stay available in History and can be restored at any time.',
        tone: 'danger',
        confirmLabel: 'Archive unit',
        cancelLabel: 'Keep active',
        onConfirm: () => {},
      },
      setConfirmDialog: () => {},
      t: realT,
    });

    const promptMarkup = renderToMarkup(PromptDialog, {
      promptDialog: {
        title: 'Choose Reading Focus',
        message: 'Pick a vocabulary scaffold or type a custom prompt for students.',
        defaultValue: 'Wetland roots slow runoff',
        placeholder: 'Enter focus prompt...',
        confirmLabel: 'Apply focus',
        choices: [
          { value: 'Tier 2 vocabulary', label: 'Tier 2 vocabulary', description: 'Highlight key academic terms with student-friendly definitions.' },
          { value: 'Sentence stems', label: 'Sentence stems', description: 'Provide discussion starters for partner talk.' },
        ],
        onConfirm: () => {},
      },
      setPromptDialog: () => {},
      t: realT,
    });

    const educatorHubMarkup = renderToMarkup(EducatorHubModal, {
      t: realT,
      addToast: () => {},
      setShowEducatorHub: () => {},
      setIsAccessibilityLabOpen: () => {},
      setIsCommunityCatalogOpen: () => {},
      setIsSymbolStudioOpen: () => {},
    });

    const assignmentCenterMarkup = renderToMarkup(AssignmentCenterModal, {
      t: realT,
      isOpen: true,
      activityEnabled: true,
      activityType: 'survey',
      activityPrompt: 'Share one observation from our watershed filtration lab.',
      surveyItems: [
        { viewKey: 'q1', text: 'How confident do you feel explaining runoff filtration?', type: 'likert', steps: 5 },
        { viewKey: 'q2', text: 'Rate the lab difficulty from 1 to 10.', type: 'numeric', min: 1, max: 10 },
      ],
      rows: [{
        viewKey: 'row-1',
        lifecycle: 'active',
        lifecycleLabel: 'Active',
        title: 'Period 2 Watershed Filtration Investigation',
        resourceCount: 3,
        hasSharedActivity: true,
        activityType: 'survey',
        activityState: 'ready',
        participantCount: 18,
        pendingCount: 2,
        approvedCount: 16,
        hiddenCount: 0,
        expiresLabel: 'October 14',
        linkLabel: 'Private assignment link',
        canExtend: true,
        canDuplicate: true,
        canRevoke: true,
        onManage: () => {},
        onCopyLink: () => {},
        onExtend: () => {},
        onDuplicate: () => {},
        onRevoke: () => {},
        onRemoveRecord: () => {},
      }],
      onClose: () => {},
      onRefresh: () => {},
      onCreate: () => {},
    });

    const endSessionMarkup = renderToMarkup(EndSessionPreview, {
      preview: {
        summary: {
          participants: { 'Azure Fox': {}, 'Green Owl': {}, 'Amber Heron': {} },
          absentCodenames: ['Silver Pine'],
          unmatchedCodenames: ['Mystery Falcon'],
          insightBrief: {
            activityCount: 2,
            submissions: 5,
            revisions: 2,
            followUpCodenames: ['Azure Fox'],
            byKind: [],
            evidenceCohorts: [{
              code: 'support',
              label: 'Small-group reteach',
              count: 2,
              intent: 'support',
              recommendedAction: 'Offer a worked diagram of sediment settling.',
              codenames: ['Azure Fox', 'Green Owl'],
            }],
            groups: [],
            nextMoves: [],
          },
        },
        busy: false,
        followUpResources: [{ id: 'res-1', label: 'Adapted Reading Guide' }],
        selectedFollowUpId: 'res-1',
      },
      note: 'Review vocabulary cards before tomorrow morning warm-up.',
      canSaveSummary: true,
      groupNamesById: { g1: 'Period 2 Science' },
      copyToClipboard: () => {},
      getConnectedCount: () => 3,
      onFollowUpResourceChange: () => {},
      onSendCohort: () => {},
      onNoteChange: () => {},
      onKeepOpen: () => {},
      onComplete: () => {},
    });

    const directionsComposerMarkup = renderToMarkup(DirectionsComposerView, {
      ArrowRight: window.ArrowRight,
      ClipboardList: window.ClipboardList,
      Sparkles: window.Sparkles,
      X: window.X,
      _alloDirectionsGoalResources: [{ id: 'lesson-1', title: 'Watershed Reading Guide', type: 'simplified' }],
      _alloGoalOptionsForResource: () => [{ id: 'g1', label: 'Summarize two wetland benefits' }],
      _alloStationStyle: () => ({ icon: '•', label: 'Reading' }),
      _mbDirectionsChoiceDraftChoices: [],
      _mbDirectionsChoicePreviewItems: [],
      _mbDirectionsChoiceReady: false,
      _mbDirectionsChoiceStaleCount: 0,
      addDirectionsToPack: () => {},
      deriveDirectionsDraft: () => {},
      directionsDeriving: false,
      generateUUID: () => 'goal-1',
      mbDirectionsDraft: {
        title: 'Watershed Inquiry Stations',
        body: 'Read the leveled guide, annotate key evidence, and finish the 3-question check-in.',
        objectives: [{ id: 'obj-1', kind: 'manual', label: 'Explain how plant roots filter runoff.' }],
        choiceBoard: { enabled: false, choices: [] },
      },
      mbDirectionsGoalRes: 'lesson-1',
      mbDirectionsGoalText: 'Compare two filtration sketches',
      setMbDirectionsDraft: () => {},
      setMbDirectionsGoalRes: () => {},
      setMbDirectionsGoalText: () => {},
      setShowDirectionsChoicePreview: () => {},
      setShowDirectionsComposer: () => {},
      showDirectionsChoicePreview: false,
      t: realT,
    });

    const guidedSteps = [
      { id: 'source-input', phase: 'prepare', label: 'Add source text', action: 'Paste or upload a passage to begin.', shortLabel: 'Source' },
      { id: 'directions', phase: 'build', label: 'Write student directions', action: 'Outline clear steps and learning goals for your class.', shortLabel: 'Directions' },
      { id: 'package-deliver', phase: 'deliver', label: 'Share lesson pack', action: 'Send your finished resources to students.', shortLabel: 'Share' },
    ];
    const guidedBannerMarkup = renderToMarkup(GuidedModeBanner, {
      GUIDED_STEPS: guidedSteps,
      allGuidedSteps: guidedSteps,
      guidedSelectedIds: ['source-input', 'directions', 'package-deliver'],
      toggleGuidedStepId: () => {},
      GUIDED_TOUR_MAP: {},
      guidedStep: 1,
      guidedEngaged: true,
      handleExitGuidedMode: () => {},
      handleGuidedSkip: () => {},
      setGuidedStep: () => {},
      setShowGuidedTip: () => {},
      showGuidedTip: false,
      t: realT,
      tourSteps: [],
      history: [{ id: 'h1', type: 'simplified', title: 'Watershed Reading Guide' }],
      getDefaultTitle: (type) => String(type || 'Resource'),
      inputText: 'Wetlands filter stormwater naturally through soil and plant roots.',
      acceptedSourceText: 'Wetlands filter stormwater naturally through soil and plant roots.',
      setInputText: () => {},
      guidedCompletedIds: ['source-input'],
      guidedSkippedIds: [],
      guidedCreatedHistoryIds: ['h1'],
      guidedItemBelongs: () => true,
      openGuidedHistoryItem: () => {},
    });

    const cssBundle = [
      'allo-confirm-dialog-a11y-css',
      'allo-prompt-dialog-a11y-css',
      'allo-educator-hub-a11y-css',
      'allo-assignment-center-a11y-css',
      'allo-end-session-preview-a11y-css',
      'allo-directions-composer-a11y-css',
    ].map(id => document.getElementById(id)?.textContent || '').join('\n');

    expect(cssBundle).toContain('[data-confirm-dialog="true"]');
    expect(cssBundle).toContain('[data-prompt-dialog="true"]');
    expect(cssBundle).toContain('[data-educator-hub-modal="true"]');
    expect(cssBundle).toContain('[data-assignment-center="true"]');
    expect(cssBundle).toContain('[data-end-session-preview="true"]');
    expect(cssBundle).toContain('[data-directions-composer="true"]');
    expect(guidedBannerMarkup).toContain('id="allo-guided-mode-banner-a11y-css"');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
    try {
      await auditViewAcrossThemes(page, 'ConfirmDialog', cssBundle, confirmMarkup);
      await auditViewAcrossThemes(page, 'PromptDialog', cssBundle, promptMarkup);
      await auditViewAcrossThemes(page, 'EducatorHubModal', cssBundle, educatorHubMarkup);
      await auditViewAcrossThemes(page, 'AssignmentCenterModal', cssBundle, assignmentCenterMarkup);
      await auditViewAcrossThemes(page, 'EndSessionPreview', cssBundle, endSessionMarkup);
      await auditViewAcrossThemes(page, 'DirectionsComposerView', cssBundle, directionsComposerMarkup);
      await auditViewAcrossThemes(page, 'GuidedModeBanner', cssBundle, guidedBannerMarkup);
    } finally {
      await page.close();
    }
  }, 150_000);

  it('Wave 32B: all 6 Lane B student modals, onboarding & media overlays pass >=4.5:1 contrast & 0 axe violations across all 7 themes (42 live audits)', async () => {
    loadModuleOnce(() => window.AlloModules?.XPModal, 'view_xp_modal_module.js');
    loadModuleOnce(() => window.AlloModules?.SpotlightTourView, 'view_spotlight_tour_module.js');
    loadModuleOnce(() => window.AlloModules?.StudentSaveAdventurePanel, 'view_student_save_adventure_module.js');
    loadModuleOnce(() => window.AlloModules?.VideoLibrary, 'view_video_library_module.js');
    loadModuleOnce(() => window.AlloModules?.VideoRefPlayer, 'view_video_ref_player_module.js');
    loadModuleOnce(() => window.AlloModules?.StorybookExportModal, 'view_storybook_export_modal_module.js');

    const { XPModal } = window.AlloModules.XPModal;
    const SpotlightTourView = window.AlloModules.SpotlightTourView;
    const { StudentSaveAdventurePanel } = window.AlloModules.StudentSaveAdventurePanel;
    const { VideoLibraryOverlay } = window.AlloModules.VideoLibrary;
    const { VideoRefPlayerOverlay } = window.AlloModules.VideoRefPlayer;
    const { StorybookExportModal } = window.AlloModules.StorybookExportModal;

    const xpMarkup = renderToMarkup(XPModal, {
      currentLevelXP: 130,
      globalLevel: 4,
      globalPoints: 430,
      globalProgress: 65,
      globalXPNext: 200,
      handleSetShowXPModalToFalse: () => {},
      pointHistory: [
        { id: 'p1', label: 'Completed Watershed Check-In Quiz', points: 40, timestamp: Date.now() - 300000 },
        { id: 'p2', label: 'Finished Vocabulary Match', points: 25, timestamp: Date.now() - 900000 },
      ],
      t: realT,
    });

    const spotlightMarkup = renderToMarkup(SpotlightTourView, {
      t: realT,
      tourRect: { top: 40, left: 40, width: 220, height: 64 },
      spotlightMessage: {
        title: 'Try Reading Theme Controls',
        text: 'Switch between Warm, Dim, Dark, and High Contrast surfaces so every lesson stays comfortable to read.',
      },
      spotlightOpenTimeRef: { current: Date.now() - 2000 },
      setIsSpotlightMode: () => {},
      setSpotlightMessage: () => {},
      onOpenInTour: () => {},
      isBotVisible: false,
      theme: 'light',
    });

    const saveAdventureMarkup = renderToMarkup(StudentSaveAdventurePanel, {
      activeSessionCode: 'FLOW-42',
      globalPoints: 430,
      handleResumeAdventure: () => {},
      handleSetShowSubmitModalToTrue: () => {},
      handleStartAdventure: () => {},
      hasSavedAdventure: true,
      lessonHasAdventure: true,
      studentNickname: 'Azure Fox',
      t: realT,
    });

    const videoLibraryMarkup = renderToMarkup(VideoLibraryOverlay, {
      onClose: () => {},
      t: realT,
    });

    const videoRefMarkup = renderToMarkup(VideoRefPlayerOverlay, {
      item: {
        title: 'Watershed Filtration Walkthrough',
        data: {
          title: 'Watershed Filtration Walkthrough',
          durationSec: 95,
          summary: 'Step-by-step demonstration of soil and root filtration.',
        },
      },
      onClose: () => {},
      addToast: () => {},
      t: realT,
    });

    const storybookExportMarkup = renderToMarkup(StorybookExportModal, {
      handleExportStorybook: () => {},
      handleSetShowStorybookExportModalToFalse: () => {},
      isProcessing: false,
      setShowStorybookExportModal: () => {},
      t: realT,
    });

    const cssBundle = [
      'allo-xp-modal-a11y-css',
      'allo-video-library-a11y-css',
      'allo-video-ref-player-a11y-css',
      'allo-storybook-export-modal-a11y-css',
    ].map(id => document.getElementById(id)?.textContent || '').join('\n');

    expect(cssBundle).toContain('[data-xp-modal="true"]');
    expect(cssBundle).toContain('[data-video-library="true"]');
    expect(cssBundle).toContain('[data-video-ref-player="true"]');
    expect(cssBundle).toContain('[data-storybook-export-modal="true"]');
    expect(spotlightMarkup).toContain('id="allo-spotlight-tour-a11y-css"');
    expect(saveAdventureMarkup).toContain('id="allo-student-save-adventure-a11y-css"');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
    try {
      await auditViewAcrossThemes(page, 'XPModal', cssBundle, xpMarkup);
      await auditViewAcrossThemes(page, 'SpotlightTourView', cssBundle, spotlightMarkup);
      await auditViewAcrossThemes(page, 'StudentSaveAdventurePanel', cssBundle, saveAdventureMarkup);
      await auditViewAcrossThemes(page, 'VideoLibraryOverlay', cssBundle, videoLibraryMarkup);
      await auditViewAcrossThemes(page, 'VideoRefPlayerOverlay', cssBundle, videoRefMarkup);
      await auditViewAcrossThemes(page, 'StorybookExportModal', cssBundle, storybookExportMarkup);
    } finally {
      await page.close();
    }
  }, 150_000);

  it('Wave 32C: all 16 exported CSP HTML documents across 5 Lane C exporters satisfy strict CSP, no-referrer, zero inline onclick=, opener wiring, >=4.5:1 contrast & 0 axe violations', async () => {
    const blSrc = readFileSync('behavior_lens_module.js', 'utf8');
    const flSrc = readFileSync('fluency_module.js', 'utf8');
    const ptSrc = readFileSync('poet_tree_module.js', 'utf8');
    const rlSrc = readFileSync('reading_library_module.js', 'utf8');
    // Student Analytics keeps one shared CSP constant; read it in place so the check below sees the real policy.
    const saRaw = readFileSync('student_analytics_module.js', 'utf8');
    const saCsp = /SA_REPORT_CSP\s*=\s*"([^"]+)"/.exec(saRaw)?.[1];
    expect(saCsp, 'student_analytics_module.js SA_REPORT_CSP').toMatch(/^default-src 'none';/);
    expect(saCsp).not.toMatch(/script-src|unsafe-eval|https?:|[*]/);
    const saSrc = saRaw.replace(/'\s*\+\s*SA_REPORT_CSP\s*\+\s*'|\$\{SA_REPORT_CSP\}/g, () => saCsp);

    // 1. Static real-byte security & landmark audit across ALL 16 standalone HTML document builders
    // 2026-12-14: 47369aed58 gave the Behavior Lens review and ABA graph exports a download copy for
    // blocked pop-ups, so each of those two documents is now written out twice (7 -> 9, 16 -> 18 in
    // all). It also added two DOMParser('<!DOCTYPE html><body>' + s) parse inputs to the sanitizer;
    // those are not exported documents, so a document is a doctype followed by <html, and any other
    // doctype must be a DOMParser input.
    const exporterFiles = [
      { file: 'behavior_lens_module.js', src: blSrc, expectedDocs: 9 },
      { file: 'fluency_module.js', src: flSrc, expectedDocs: 1 },
      { file: 'poet_tree_module.js', src: ptSrc, expectedDocs: 2 },
      { file: 'reading_library_module.js', src: rlSrc, expectedDocs: 2 },
      { file: 'student_analytics_module.js', src: saSrc, expectedDocs: 5 },
    ];
    let totalStaticDocs = 0;
    for (const entry of exporterFiles) {
      const starts = [...entry.src.matchAll(/<!doctype html>(?=\s*<html\b)/gi)].map(m => m.index);
      for (const other of entry.src.matchAll(/<!doctype html>(?!\s*<html\b)/gi)) {
        expect(entry.src.slice(Math.max(0, other.index - 40), other.index), `${entry.file} has a doctype that is neither a document nor a DOMParser input`).toMatch(/new DOMParser\(\)\.parseFromString\('$/);
      }
      expect(starts.length, `${entry.file} should contain exactly ${entry.expectedDocs} HTML document templates`).toBe(entry.expectedDocs);
      totalStaticDocs += starts.length;
      for (let i = 0; i < starts.length; i++) {
        const start = starts[i];
        const end = indexOfOrThrow(entry.src, '</html>', { from: start });
        expect(end, `${entry.file} doc #${i + 1} should have closing </html>`).toBeGreaterThan(start);
        const block = entry.src.slice(start, end + 7);
        const cssWindow = block.includes('${css}') ? entry.src.slice(Math.max(0, start - 4500), end + 7) : block;
        expect(block, `${entry.file} doc #${i + 1} missing strict CSP`).toMatch(/Content-Security-Policy[^>]*default-src \\?'none\\?'/);
        expect(block, `${entry.file} doc #${i + 1} missing no-referrer`).toContain('name="referrer" content="no-referrer"');
        expect(block, `${entry.file} doc #${i + 1} missing html lang`).toMatch(/<html[^>]*\blang=/i);
        expect(block, `${entry.file} doc #${i + 1} missing <main>`).toMatch(/<main[\s>]/i);
        expect(cssWindow, `${entry.file} doc #${i + 1} missing color-scheme`).toMatch(/color-scheme\s*:\s*light/i);
        expect(cssWindow, `${entry.file} doc #${i + 1} missing print-color-adjust`).toMatch(/print-color-adjust\s*:\s*exact/i);
        expect(cssWindow, `${entry.file} doc #${i + 1} missing @media print`).toContain('@media print');
        expect(block, `${entry.file} doc #${i + 1} must not have inline onclick=`).not.toMatch(/\bonclick\s*=/i);
      }
    }
    expect(totalStaticDocs).toBe(19);

    // Verify all 4 opener-bound interactive button sets exist after document.close()
    expect(blSrc).toContain("getElementById('bl-report-print-btn')");
    expect(blSrc).toContain("getElementById('bl-report-save-btn')");
    expect(flSrc).toContain("getElementById('fluency-print-btn')");
    expect(ptSrc).toContain("getElementById('pt-print-btn')");
    expect(ptSrc).toContain("getElementById('pt-close-btn')");
    // Student Analytics binds its print button by id after document.close(), through one shared opener.
    expect(saSrc).toContain("bindPrintBtnId: 'sa-print-report-btn'");
    expect(saSrc).toMatch(/getElementById\(opts\.bindPrintBtnId\);\s*if \(printBtn\) printBtn\.addEventListener\('click'/);

    // 2. Runtime-generate real HTML from FluencyScoreSheet & verify opener click handler calls print()
    loadModuleOnce(() => window.AlloModules?.Fluency, 'fluency_module.js');
    let fluencyHtml = '';
    const fluencyPrintSpy = vi.fn();
    const ok = window.AlloModules.Fluency.generateFluencyScoreSheet({
      wcpm: 112,
      accuracy: 96,
      wordData: [
        { word: 'Wetlands', status: 'correct' },
        { word: 'filter', status: 'correct' },
        { word: 'stormwater', status: 'stumbled' },
        { word: 'naturally', status: 'self_corrected' },
      ],
      insertions: [],
    }, '', {
      studentNickname: 'Azure Fox',
      fluencyBenchmarkGrade: '5',
      fluencyBenchmarkSeason: 'Spring',
      displayDate: 'April 12, 2026',
      t: realT,
      openWindow: () => {
        const subDoc = document.implementation.createHTMLDocument('Fluency');
        const winStub = {
          opener: window,
          print: fluencyPrintSpy,
          document: {
            write(s) { fluencyHtml += s; subDoc.open(); subDoc.write(s); },
            close() { subDoc.close(); },
            getElementById(id) { return subDoc.getElementById(id); },
          },
        };
        return winStub;
      },
    });
    expect(ok).toBe(true);
    expect(fluencyHtml).toContain('id="fluency-print-btn"');
    // Verify the button actually triggers print() via the opener listener (not inline onclick)
    {
      let capturedBtn = null;
      const printSpy2 = vi.fn();
      window.AlloModules.Fluency.generateFluencyScoreSheet({
        wcpm: 112,
        accuracy: 96,
        wordData: [{ word: 'Wetlands', status: 'correct' }],
        insertions: [],
      }, '', {
        t: realT,
        openWindow: () => {
          const subDoc = document.implementation.createHTMLDocument('Fluency2');
          return {
            opener: window,
            focus: vi.fn(),
            print: printSpy2,
            document: {
              write(s) { subDoc.open(); subDoc.write(s); },
              close() { subDoc.close(); },
              getElementById(id) { capturedBtn = subDoc.getElementById(id); return capturedBtn; },
            },
          };
        },
      });
      expect(capturedBtn).toBeTruthy();
      expect(capturedBtn.getAttribute('onclick')).toBeNull();
      capturedBtn.click();
      expect(printSpy2).toHaveBeenCalledTimes(1);
    }

    // 3. Slice & evaluate the exact shipped HTML templates for all remaining 14 docs directly from disk bytes
    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    // The documents now carry the viewer's language and direction. Supply that plumbing (English, left to right)
    // in an outer scope, so a template that declares its own copy still runs unchanged.
    const DOC_LANG = `var ld = { lang: 'en', dir: 'ltr' }, ldPr = ld, ldFba = ld, _ldProbe = ld, _ldMeet = ld, _ldScreen = ld, _ldProg = ld, _ldJourney = ld, docLang = 'en', docDir = 'ltr';
      var SA_REPORT_CSP = ${JSON.stringify(saCsp)};
      var blDocLangDir = function () { return ld; }, _saReportLangDir = function () { return ld; };
      ${saSrc.slice(indexOfOrThrow(saSrc, '  function saHasQuizData(stats) {'), indexOfOrThrow(saSrc, '  function saEscapeReportText(value) {'))}
      var escHtml = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };`;
    const docFn = (...args) => {
      const body = args.pop();
      return new Function(...args, `${DOC_LANG}\nreturn (function () {\n${body}\n})();`);
    };
    const sliceBetween = (src, startMarker, endMarker) => {
      const s = indexOfOrThrow(src, startMarker);
      expect(s, `Missing start marker: ${startMarker}`).toBeGreaterThanOrEqual(0);
      const e = src.indexOf(endMarker, s);
      expect(e, `Missing end marker: ${endMarker}`).toBeGreaterThan(s);
      return src.slice(s, e);
    };

    // Doc 1: BehaviorLens Review Print
    // 2026-12-14: since 47369aed58 the review and ABA graph templates pass their content through the
    // module's own esc / sanitizeHtml / sanitizeSvgGraph, so these two documents are built with those
    // shipped helpers (cut from the same bytes) instead of a test-side escape.
    const blHelpers = sliceBetween(blSrc, 'const esc = (s) => {', 'const fmtTime = (iso) => {');
    expect(blHelpers).toContain('const sanitizeSvgGraph = (rawSvg) => {');
    expect(blHelpers).toContain('const sanitizeHtml = (rawHtml) => {');
    const blReviewBody = sliceBetween(blSrc, 'const reviewBodyHtml = clone.innerHTML;', "const popup = blOpenReadableWindow");
    expect(blReviewBody).toContain("const reviewHtml = '<!doctype html>");
    expect(blReviewBody).toContain("<main>' + sanitizeHtml(reviewBodyHtml) + '</main>");
    const blReviewHtml = docFn('clone', `${blHelpers}\n${blReviewBody}\nreturn reviewHtml;`)({
      innerHTML: '<article><header><h1>Behavior observation review</h1><p>Azure Fox · On-task engagement · Last 14 calendar days</p></header><figure><h2>Session frequency</h2><svg viewBox="0 0 200 60"><rect width="200" height="60" fill="#f8fafc"/></svg><figcaption>Figure 1. Daily recorded sessions.</figcaption></figure><table><thead><tr><th>Point</th><th>Date</th><th>Phase</th><th>Count</th></tr></thead><tbody><tr><td>1</td><td>2026-04-01</td><td>Baseline</td><td>4</td></tr></tbody></table></article>',
    });

    // Doc 2: BehaviorLens Portfolio
    const blPortfolioBody = sliceBetween(blSrc, 'let html = `<!DOCTYPE html><html lang="${ld.lang}"', "const w = blOpenReadableWindow");
    const blPortfolioHtml = docFn(
      'esc', 'student', 'now', 'filteredAbc', 'filteredObs', 'ratedIntensityMean', 't', 'portfolioPhaseLabel', 'fmtDate', 'observationResult', 'fmtDuration', 'hasExportBip', 'exportBip', 'exportDbr', 'exportInterviews', 'aiAnalysis', 'aiConfidenceBucket', 'aiPrintDisclaimerHtml',
      `${blPortfolioBody}\nreturn html;`
    )(
      esc, 'Azure Fox', 'April 12, 2026',
      [{ timestamp: '2026-04-10T10:00:00Z', antecedent: 'Transition to math', behavior: 'Asked for break card', consequence: '2-min calm corner', setting: 'Classroom', phase: 'intervention', intensity: 2 }],
      [{ timestamp: '2026-04-10T10:15:00Z', method: 'Frequency', duration: 600 }],
      () => ({ mean: 2.0, ratedCount: 1, totalCount: 1, missingCount: 0 }),
      () => '',
      (p) => ({ key: p, short: 'Int.' }),
      () => '2026-04-10',
      () => '3 prompts',
      () => '10m',
      true,
      { status: 'active', teamOwner: 'Ms. Rivera', reviewDate: '2026-05-01', hypothesis: { functionLabel: 'Task escape' }, replacementBehavior: { skill: 'Break card request' }, antecedentStrategies: ['Visual schedule'], reinforcementPlan: { reinforcers: 'Choice time' }, goals: [{ text: 'Use break card 4/5 days' }] },
      { count: 1, mean: 8, points: [{ localDate: '2026-04-10', periodLabel: 'AM', targetLabel: 'On-task', phase: 'Intervention', rating: 8, notes: 'Steady focus' }] },
      [{ respondentRole: 'teacher', respondentLabel: 'Ms. Rivera', interviewDate: '2026-04-08', settingEvents: 'Assembly', triggers: 'Timed work', whatHelps: 'Chunked steps' }],
      { hypothesizedFunction: 'Escape', confidence: 0.78, summary: 'Transitions benefit from 2-minute countdowns.', recommendations: ['Offer visual countdown timer before transitions.'] },
      () => ({ label: 'Moderate' }),
      () => '<p style="font-size:9pt;color:#475569;">AI-assisted draft for educator review.</p>'
    );

    // Doc 3: BehaviorLens FBA Report
    const blFbaBody = sliceBetween(blSrc, "// ── Helper: horizontal bar row ──", "const w = blOpenReadableWindow");
    const blFbaHtml = docFn(
      'esc', 'student', 'now', 'firstDate', 'lastDate', 'spanDays', 'total', 'daysWithData', 'topS', 'topSetting', 'filteredObs', 'avgInt', 'aiAnalysis', 'aiConfidenceBucket', 'aiPrintDisclaimerHtml', 't', 'topF', 'topA', 'aCount', 'topC', 'cCount', 'iDist', 'phaseData', 'timeSlots', 'days', 'temporal', 'maxTemporal', 'temporalOutside', 'temporalUntimed', 'abc',
      `${blFbaBody}\nreturn html;`
    )(
      esc, 'Azure Fox', 'April 12, 2026', '2026-04-01', '2026-04-12', 12, 6, 5, [['Classroom', 4]], 'Classroom',
      [{ id: 'o1' }], '2.4',
      { hypothesizedFunction: 'Escape', confidence: 0.8, summary: 'Task transitions precede most notes.', recommendations: ['Provide visual timer.'] },
      () => ({ label: 'Moderate' }), () => '<p style="font-size:9pt;color:#475569;">AI-assisted draft for team review.</p>', () => '',
      [['Escape', 4], ['Attention', 2]], [['Math transition', 4]], { 'Math transition': 4 }, [['Break card', 4]], { 'Break card': 4 },
      { 1: 1, 2: 2, 3: 1, 4: 1, 5: 1 },
      { baseline: { label: 'Baseline', count: 3, rated: 3, totalInt: 9 }, intervention: { label: 'Intervention', count: 3, rated: 3, totalInt: 5 } },
      { '8:00-10:00': 1, '10:00-12:00': 2 }, ['Mon', 'Tue', 'Wed'], { '0_8:00-10:00': 4, '1_8:00-10:00': 2, '2_8:00-10:00': 1, '0_10:00-12:00': 0 }, 4, 0, 0,
      [{ timestamp: '2026-04-10T09:15:00Z', antecedent: 'Transition', behavior: 'Asked for break', consequence: 'Break granted', setting: 'Classroom', intensity: 2 }]
    );

    // Doc 4: BehaviorLens FERPA Consent
    const blConsentBody = sliceBetween(blSrc, "const printContent = `<!DOCTYPE html>", "const win = blOpenReadableWindow");
    const blConsentHtml = docFn('esc', 'studentName', 'schoolName', 'teacherName', 'sections', 'tt', 't', `${blConsentBody}\nreturn printContent;`)(
      esc, 'Azure Fox', 'Oakridge Elementary', 'Ms. Rivera',
      [{ title: 'Purpose of Data Exchange', content: 'Coordinate classroom behavioral supports with parent consent.' }],
      (_, fb) => fb, () => ''
    );

    // Doc 5: BehaviorLens ABA Graph Print
    const blGraphBody = sliceBetween(blSrc, "const safeGraphTitle = graphTitle || 'ABA Graph';", "const printWin = blOpenReadableWindow");
    expect(blGraphBody).toContain('const graphHtml = `<!DOCTYPE html>');
    expect(blGraphBody).toContain('${sanitizeSvgGraph(svgData)}');
    const blGraphHtml = docFn('graphTitle', 'svgData', `${blHelpers}\n${blGraphBody}\nreturn graphHtml;`)(
      'On-Task Engagement (ABAB)', '<svg viewBox="0 0 300 120" role="img" aria-label="On-task graph"><rect width="300" height="120" fill="#f8fafc"/></svg>'
    );
    expect(blGraphHtml).toContain('<rect width="300" height="120" fill="#f8fafc"');

    // Doc 6: BehaviorLens Audience Progress Report
    const blReportBody = sliceBetween(blSrc, 'let html = `<!DOCTYPE html><html lang="${ldPr.lang}"', "// Open in new tab");
    const blReportHtml = docFn(
      'esc', 'audienceLabel', 'student', 'safeFilenameSlug', 'scopeLabel', 'sections', 'tt', 't', 'dateStr', 'rangeLabel', 'bcbaName', 'audience', 'studentProfile', 'analytics', 'trendLabel', 'buildFreqTable', 'prHasBip', 'prBip', 'prDbr', 'buildChartSVG', 'canIncludeSavedAnalysis', 'aiAnalysis', 'aiConfidenceBucket', 'blPatternText', 'aiPrintDisclaimerHtml', 'aiRecs',
      `${blReportBody}\nreturn html;`
    )(
      esc, 'IEP Team Progress Report', 'Azure Fox', 'Azure_Fox', 'Last 30 days',
      { cover: true, profile: true, abcSummary: true, chart: true, observations: true, aiAnalysis: true, recommendations: true },
      (_, fb) => fb, () => '', 'April 12, 2026', 'Last 30 days', 'Dr. Chen, BCBA', 'iep',
      { strengths: 'Collaborative partner', interests: 'Nature drawing', triggers: 'Sudden transitions', goals: 'Use break card independently', accommodations: 'Visual timer', notes: 'Responds well to praise' },
      {
        totalEntries: 6, avgIntensity: '2.1', dailyData: [{ date: '2026-04-01', count: 2 }, { date: '2026-04-10', count: 1 }],
        topBehaviors: [['Break request', 4]], topAntecedents: [['Transition', 4]], topConsequences: [['2-min break', 4]], topSettings: [['Classroom', 6]],
        trend: { direction: 'decreasing', slope: -0.25, startY: 2, endY: 1 }, totalSessions: 2,
        freqSessions: [{ duration: 600, data: { count: 3 } }], intervalSessions: [{ data: { percentage: 85 } }], durationSessions: []
      },
      'Decreasing',
      (items, label) => `<table style="width:100%;border-collapse:collapse;"><thead><tr><th>${esc(label)}</th><th>Count</th></tr></thead><tbody><tr><td>${esc(items[0][0])}</td><td>${items[0][1]}</td></tr></tbody></table>`,
      true,
      { hypothesis: { functionLabel: 'Task escape' }, replacementBehavior: { skill: 'Break card' }, antecedentStrategies: ['Visual timer'], reinforcementPlan: { reinforcers: 'Choice time' }, goals: [{ text: 'Independent break request' }], reviewDate: '2026-05-01' },
      { count: 1, mean: 8, trend: 'improving', points: [{ localDate: '2026-04-10', periodLabel: 'AM', targetLabel: 'On-task', phase: 'Intervention', rating: 8 }] },
      () => '<svg viewBox="0 0 300 100" aria-hidden="true"><rect width="300" height="100" fill="#fafbfc"/></svg>',
      true, { hypothesizedFunction: 'Escape', confidence: 0.8, summary: 'Clear reduction during intervention.', patterns: ['Morning math transitions'] },
      () => ({ label: 'High' }), (p) => String(p), () => '<p style="font-size:10px;color:#475569;">AI-assisted draft for educator review.</p>',
      '1. Continue visual countdown timer.\n2. Reinforce break card use.'
    );

    // Doc 7: PoetTree Broadside
    const ptBroadsideBody = sliceBetween(ptSrc, `var html = '<!doctype html><html lang="' + escHtml(docLang)`, "+ '</body></html>';") + "+ '</body></html>';";
    const ptBroadsideHtml = docFn('safeTitle', 'poemTitle', 'safeAuthor', 'safeFormName', 'safeFormIcon', 'poemHtml', 'illusHtml', `${ptBroadsideBody}\nreturn html;`)(
      'River Stones', 'River Stones', 'Azure Fox', 'Haiku', '🌿',
      '<p class="line">Cool rain meets the moss</p><p class="line">Pebbles slow the rushing stream</p><p class="line">Clear water flows on</p>', ''
    );

    // Doc 8: PoetTree Chapbook
    const ptChapStart = indexOfOrThrow(ptSrc, "var coverHtml = '<header class=\"page cover\">'");
    const ptChapEnd = indexOfOrThrow(ptSrc, "+ '</body></html>';", { from: ptChapStart }) + "+ '</body></html>';".length;
    const ptChapBody = ptSrc.slice(ptChapStart, ptChapEnd);
    const ptChapbookHtml = docFn('coverTitle', 'safeAuthor', 'pool', 'dateStr', 'FORMS', 'esc', `${ptChapBody}\nreturn html;`)(
      'Watershed Poems', 'Azure Fox',
      [{ id: 'p1', formId: 'haiku', title: 'River Stones', text: 'Cool rain meets the moss\nPebbles slow the rushing stream\nClear water flows on' }],
      'April 12, 2026', [{ id: 'haiku', name: 'Haiku', icon: '🌿' }], esc
    );

    // Doc 9: ReadingLibrary Print Book
    const rlBody = sliceBetween(rlSrc, "var _printLangMap =", "if (!w || !w.document)");
    const rlHtml = docFn('displayLanguage', 'displayRtl', 'escapeHtml', 'displayTitle', 'attributionLine', 'book', 'aiNote', 'paras', 'srcLine', `${rlBody}\nreturn html;`)(
      'Spanish', false, esc, 'How Wetlands Filter Water', () => 'Adapted from OpenStax Biology (CC BY 4.0)', {},
      '<p class="ai">AI-translated into Spanish — not reviewed by the publisher.</p>',
      '<p>Wetlands slow rainwater and trap sediment among dense plant roots.</p>',
      'OpenStax — CC BY 4.0'
    );

    // Doc 10: StudentAnalytics Probe Report
    const saProbeBody = sliceBetween(saRaw, `var html = '<!DOCTYPE html><html lang="' + _ldProbe.lang`, "_saOpenOrDownloadReport(html");
    const saProbeHtml = docFn('saEscapeReportText', 'probeLabel', 'studentName', 'dateStr', 'grade', 'formLabel', 'seasonLabel', 'interp', 'primaryScore', 'primaryLabel', 'secondaryRows', 'recsHtml', `${saProbeBody}\nreturn html;`)(
      esc, 'Oral Reading Fluency (ORF)', 'Azure Fox', 'April 12, 2026', '5', 'Spring', 'Spring',
      { statusColor: '#334155', status: 'At or above reference median — educator review', benchmark50: 130, pctOfBenchmark: 105, interpretation: '136 WCPM compared with the 130 WCPM reference median.' },
      136, 'Words Correct Per Minute (WCPM)',
      '<tr><td style="padding:6px 12px;border:1px solid #e2e8f0;font-size:13px">Errors</td><td style="padding:6px 12px;border:1px solid #e2e8f0;font-size:13px;font-weight:700;text-align:center">2</td></tr>',
      '<h3 style="font-size:14px;font-weight:700;color:#1e3a5f;margin:20px 0 8px;">Recommendations</h3><ul><li style="font-size:12px;color:#334155;">Continue independent reading practice.</li></ul>'
    );

    // Doc 11: StudentAnalytics RTI Meeting Summary
    const saRtiBody = sliceBetween(saRaw, "var _rtiTextInk =", "_saOpenOrDownloadReport(html");
    const planSection = '<section><h2>Progress in this plan</h2><p>3 of 4 current readings</p></section>';
    const saRtiHtml = docFn('saEscapeReportText', 'studentName', 'dateStr', 'seasonLabel', 'tierResult', 'benchmarkRows', 'daRows', 'interventionRows', 'recommendation', 'meetingGoalHtml', `${saRtiBody}\nreturn html;`)(
      esc, 'Azure Fox', 'April 12, 2026', 'Spring',
      { bg: '#fef9c3', color: '#d97706', border: '#fcd34d', emoji: '🟡', label: 'Review group 2 — check supports' },
      '<tr><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px;font-weight:600">ORF (WCPM)</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px;text-align:center;font-weight:700;color:#334155">118</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px;text-align:center">130</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">Educator review</td></tr>',
      '<tr><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">Apr 10</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">Reading</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">0.82</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">High</td></tr>',
      '<tr><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">Repeated Reading</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">3x/wk</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">15 min</td><td style="padding:5px 10px;border:1px solid #e2e8f0;font-size:12px">2026-03-01</td></tr>',
      'Educator review required before changing instruction.', planSection
    );
    expect(saRtiHtml).toContain(planSection);

    // Doc 12: StudentAnalytics Class Screening Report
    const saClassBody = sliceBetween(saRaw, "var _csTextInk =", "_saOpenOrDownloadReport(html");
    const saClassHtml = docFn('studentData', 'saEscapeReportText', 'seasonLabel', 'dateStr', 'n', 'tier1', 'tier2', 'tier3', `${saClassBody}\nreturn html;`)(
      [
        { name: 'Azure Fox', tier: { tier: 1, bg: '#dcfce7', color: '#16a34a', emoji: '🟢', reasons: [] }, scores: { orf: { score: 136, interp: { statusColor: '#16a34a' } } } },
        { name: 'Green Owl', tier: { tier: 3, bg: '#fee2e2', color: '#dc2626', emoji: '🔴', reasons: ['Quiz average below 50%'] }, scores: { orf: { score: 68, interp: { statusColor: '#dc2626' } } } },
      ],
      esc, 'Spring', 'April 12, 2026', 2, [{}], [], [{ name: 'Green Owl', tier: { reasons: ['Quiz average below 50%'] } }]
    );

    // Doc 13: StudentAnalytics Student Progress Report
    const saProgressBody = sliceBetween(saRaw, "const tierColors = {\n        1: {\n          bg: '#dcfce7',\n          color: '#166534'", "_saOpenOrDownloadReport(html");
    const saProgressHtml = docFn('rti', 's', 'student', 'date', 'calculateRunningRecordMetrics', 'saEscapeReportText', 't', 'parentGoalHtml', `${saProgressBody}\nreturn html;`)(
      { tier: 2, emoji: '🟡', reasons: ['Fluency developing'], recommendations: ['Practice repeated reading 10 minutes nightly.'] },
      { quizAvg: 84, wsAccuracy: 72, fluencyWCPM: 112, labelChallengeAvg: 90, totalActivities: 12, gamesPlayed: 5, selToolsUsed: 3, selReflectionCount: 2, selStationsCompleted: 2, selStationsTotal: 3 },
      { name: 'Azure Fox', data: { fluencyAssessments: [{ wcpm: 112, date: '2026-04-10', wordData: [{ word: 'wetlands', status: 'correct' }], insertions: [] }] } },
      'April 12, 2026',
      () => ({ accuracy: 92, substitutions: 2, omissions: 1, insertions: 0, selfCorrections: 2, errorRate: 18, scRate: '2:3' }),
      esc, () => 'Student Progress Report', planSection
    );
    expect(saProgressHtml).toContain(planSection);

    // Doc 14: StudentAnalytics My Learning Journey
    const saJourneyBody = sliceBetween(saRaw, "const growthCard = (label, startVal, endVal, unit) => {", "const blob = new Blob");
    const saJourneyHtml = docFn('saEscapeReportText', 't', 'date', 'hasHistory', 'snapshots', 'dateRangeLabel', 'first', 'latest', 'snapshotWsAccuracy', 'level', 'xp', 'avgQuizScore', 'totalActivities', 'wsAccuracy', 'wsFirstTryAccuracy', 'badgeCount', 'badgeNames', 'badges', 'masteredPhonemes', '_acWsText', '_acWsReportTablesHtml', 'sessionData', 'wsHistory', `${saJourneyBody}\nreturn html;`)(
      esc, (k) => k === 'learner.my_learning_journey' ? 'My Learning Journey' : k,
      'April 12, 2026', true,
      [{ date: '2026-04-01', quizAvg: 75, totalActivities: 4, wsAccuracy: 78 }, { date: '2026-04-12', quizAvg: 92, totalActivities: 10, wsAccuracy: 94 }],
      ' (2026-04-01 to 2026-04-12)',
      { date: '2026-04-01', quizAvg: 75, totalActivities: 4, wsAccuracy: 78 },
      { date: '2026-04-12', quizAvg: 92, totalActivities: 10, wsAccuracy: 94 },
      (snap) => snap.wsAccuracy,
      4, 430, 92, 10, 94, 88, 1, ['Watershed Explorer'], { 'Watershed Explorer': true }, [['sh', { mastered: true }]],
      (_, __, fb) => fb, () => '', {}, []
    );

    const renderedDocs = [
      { name: 'Fluency Score Sheet', html: fluencyHtml },
      { name: 'BehaviorLens Review Print', html: blReviewHtml },
      { name: 'BehaviorLens Portfolio', html: blPortfolioHtml },
      { name: 'BehaviorLens FBA Report', html: blFbaHtml },
      { name: 'BehaviorLens FERPA Consent', html: blConsentHtml },
      { name: 'BehaviorLens ABA Graph', html: blGraphHtml },
      { name: 'BehaviorLens Audience Progress Report', html: blReportHtml },
      { name: 'PoetTree Broadside', html: ptBroadsideHtml },
      { name: 'PoetTree Chapbook', html: ptChapbookHtml },
      { name: 'ReadingLibrary Print Book', html: rlHtml },
      { name: 'StudentAnalytics Probe Report', html: saProbeHtml },
      { name: 'StudentAnalytics RTI Meeting Summary', html: saRtiHtml },
      { name: 'StudentAnalytics Class Screening Report', html: saClassHtml },
      { name: 'StudentAnalytics Student Progress Report', html: saProgressHtml },
      { name: 'StudentAnalytics My Learning Journey', html: saJourneyHtml },
    ];
    expect(renderedDocs.length).toBe(15);

    const b = await getBrowser();
    const ctx = await b.newContext({ bypassCSP: true, viewport: { width: 1200, height: 900 } });
    const page = await ctx.newPage();
    try {
      for (const doc of renderedDocs) {
        expect(doc.html, `${doc.name} missing CSP`).toContain("default-src 'none'");
        expect(doc.html, `${doc.name} missing no-referrer`).toContain('name="referrer" content="no-referrer"');
        expect(doc.html, `${doc.name} missing <main>`).toMatch(/<main[\s>]/i);
        expect(doc.html, `${doc.name} must not have inline onclick=`).not.toMatch(/\bonclick\s*=/i);

        await page.setContent(doc.html, { waitUntil: 'domcontentloaded' });
        await page.addScriptTag({ content: axe.source });
        const res = await page.evaluate(async (helperSrc) => {
          // eslint-disable-next-line no-new-func
          const runAudit = new Function('root', `${helperSrc}; return auditAllVisibleText(root);`);
          const contrast = runAudit(document.body);
          const axeRes = await window.axe.run(document, {
            rules: { 'color-contrast': { enabled: false }, 'heading-order': { enabled: false } },
          });
          return {
            checked: contrast.checked,
            issues: contrast.issues,
            axeViolations: axeRes.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 2).map(n => n.html.slice(0, 120)) })),
          };
        }, CONTRAST_HELPER_SOURCE);

        expect(res.checked, `${doc.name} should inspect visible text`).toBeGreaterThanOrEqual(2);
        expect(res.issues, `${doc.name} contrast failures: ${JSON.stringify(res.issues)}`).toEqual([]);
        expect(res.axeViolations, `${doc.name} axe violations: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
      }
    } finally {
      await ctx.close();
    }
  }, 150_000);
});
