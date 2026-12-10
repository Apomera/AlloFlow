// @vitest-environment jsdom
import { afterAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { presentCopies } from './helpers/build_mirrors.js';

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

window.AlloLanguageContext = React.createContext({
  currentUiLanguage: 'English',
  setUiLanguage: () => {},
  isTranslating: false,
  t: (k) => k,
});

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
  'Sparkles', 'ChevronDown', 'ChevronUp', 'ChevronRight', 'ChevronLeft', 'ExternalLink', 'FileText', 'AlertTriangle', 'AlertCircle',
  'ClipboardList', 'Volume2', 'VolumeX', 'Mic', 'MicOff', 'Plus', 'Trash2', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'Undo2', 'Redo2',
  'X', 'XCircle', 'Gamepad2', 'GripVertical', 'ListOrdered', 'List', 'ListChecks', 'Loader2', 'Ban', 'Send', 'Check',
  'BookOpen', 'Brain', 'Download', 'Layout', 'Filter', 'FolderDown', 'FolderOpen', 'PenTool', 'MessageSquare',
  'Users', 'Search', 'Sparkle', 'SlidersHorizontal', 'Printer', 'HelpCircle', 'Award', 'Clock', 'Cpu', 'QrCode',
  'Save', 'Quote', 'Bold', 'Italic', 'Underline', 'DoorOpen', 'GalleryHorizontal', 'GitMerge', 'Heart', 'Highlighter', 'History',
  'Info', 'Languages', 'Lightbulb', 'Lock', 'Unlock', 'Maximize', 'Maximize2', 'Minimize', 'Minimize2', 'MonitorPlay',
  'MousePointerClick', 'Pause', 'Play', 'Settings', 'Share2', 'Shield', 'ShieldCheck', 'ShieldAlert', 'Shuffle', 'Stamp', 'Star',
  'StopCircle', 'Tag', 'Trophy', 'Wifi', 'WifiOff', 'Zap', 'Sliders', 'User', 'Radio', 'Compass', 'Layers', 'Home', 'Folder',
  'Edit', 'Edit3', 'Key', 'Palette', 'Sun', 'Moon', 'Contrast', 'Type', 'Bell', 'Calendar', 'Wand2', 'FolderPlus', 'LogOut',
  'Smartphone', 'Monitor', 'FileDown', 'Upload', 'Bookmark', 'Link', 'Link2', 'Video', 'Music', 'Feather', 'Rocket', 'FlaskConical',
  'FileCheck', 'FileCode', 'GraduationCap', 'Accessibility', 'Library', 'Clapperboard', 'Film', 'PlayCircle', 'Subtitles',
  'AlignJustify', 'AlignLeft', 'AlignCenter', 'AlignRight', 'Ear', 'MessageCircleQuestion', 'ScanLine', 'ScanSearch', 'Wrench',
  'HardDrive', 'Database', 'Activity', 'Unplug', 'Server', 'Cloud', 'Terminal', 'Code', 'Table', 'Columns', 'Sidebar', 'PanelRight',
  'ZoomIn', 'ZoomOut', 'RotateCcw', 'RotateCw', 'Crop', 'Image', 'FileSpreadsheet', 'Presentation', 'Speaker', 'Headphones',
  'MoreVertical', 'MoreHorizontal', 'CheckCheck', 'Square', 'Circle', 'Box', 'Package', 'GitCompare', 'Diff', 'FileWarning',
  'FileSearch', 'FilePlus', 'Files', 'Scissors', 'Move', 'GripHorizontal', 'Hash', 'AtSign', 'Paperclip', 'SendHorizontal',
  'Briefcase', 'Building2', 'ClipboardCheck', 'UserCheck', 'School', 'BookMarked', 'ArrowUpRight', 'Target', 'Gauge',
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

function renderToMarkup(Comp, props = {}, afterRender = null, { inlinePortals = false, extract = null } = {}) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const origPortal = ReactDOM.createPortal;
  if (inlinePortals) {
    ReactDOM.createPortal = (node) => node;
  }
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
    html = typeof extract === 'function' ? extract(host) : host.innerHTML;
  } finally {
    if (inlinePortals) ReactDOM.createPortal = origPortal;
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
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,th,td,input,select,textarea,div,code,kbd,dt,dd,output,small');
    for (const el of nodes) {
      if (el.closest('[hidden]') || el.classList.contains('sr-only') || el.closest('[aria-hidden="true"]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (cs.getPropertyValue('-webkit-background-clip') === 'text' || cs.backgroundClip === 'text' || (cs.color === 'rgba(0, 0, 0, 0)' && /gradient/i.test(cs.backgroundImage || ''))) continue;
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
          cls: String(el.className || '').slice(0, 120),
          text: directText.slice(0, 80),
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
  dialog{display:block;position:static;margin:0;color:inherit;background:#ffffff;}
  .theme-dark{background:#0f172a;color:#f8fafc;}
  .theme-contrast{background:#000000;color:#ffff00;}
  ${RT_TOKENS}
  [data-reading-theme="warm"] body,[data-reading-theme="sepia"] body,[data-reading-theme="dim"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dark"] body{background:#0f172a;color:#f8fafc;}
  [data-reading-theme="highContrast"] body{background:#000000;color:#ffff00;}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
  .hidden{display:none;}
  .relative{position:relative;}
  .fixed{position:static;}
  .w-full{width:100%;} .max-w-md{max-width:28rem;} .max-w-lg{max-width:32rem;} .max-w-2xl{max-width:42rem;} .max-w-3xl{max-width:48rem;} .max-w-4xl{max-width:56rem;} .max-w-5xl{max-width:64rem;}
  .min-h-11,.min-h-\\[44px\\]{min-height:2.75rem;} .min-w-11,.min-w-\\[44px\\]{min-width:2.75rem;}
  .p-8{padding:2rem;} .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2\\.5{padding:.625rem;} .p-2{padding:.5rem;} .p-1\\.5{padding:.375rem;} .p-1{padding:.25rem;}
  .px-6{padding-left:1.5rem;padding-right:1.5rem;} .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3\\.5{padding-left:.875rem;padding-right:.875rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;}
  .py-4{padding-top:1rem;padding-bottom:1rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-6{margin-bottom:1.5rem;} .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;} .inline-block{display:inline-block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .justify-between{justify-content:space-between;} .justify-center{justify-content:center;}
  .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;}
  .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-md{border-radius:.375rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-4{border:4px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;}
  .text-3xl{font-size:1.875rem;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .text-\\[11px\\]{font-size:11px;} .text-\\[10px\\]{font-size:10px;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;}
  .bg-white{background-color:#ffffff;} .bg-white\\/70{background-color:rgba(255,255,255,.7);} .bg-white\\/80{background-color:rgba(255,255,255,.8);} .bg-white\\/90{background-color:rgba(255,255,255,.9);} .bg-white\\/95{background-color:rgba(255,255,255,.95);}
  .bg-black{background-color:#000000;} .bg-black\\/80{background-color:rgba(0,0,0,.8);} .bg-black\\/75{background-color:rgba(0,0,0,.75);} .bg-black\\/60{background-color:rgba(0,0,0,.6);} .bg-black\\/40{background-color:rgba(0,0,0,.4);} .bg-black\\/25{background-color:rgba(0,0,0,.25);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-600{background-color:#475569;} .bg-slate-700{background-color:#334155;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;} .bg-slate-950{background-color:#020617;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-50\\/60{background-color:rgba(238,242,255,.6);} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-800{background-color:#3730a3;} .bg-indigo-900{background-color:#312e81;} .bg-indigo-950{background-color:#1e1b4b;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-600{background-color:#059669;} .bg-emerald-700{background-color:#047857;} .bg-emerald-800{background-color:#065f46;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-600{background-color:#d97706;} .bg-amber-700{background-color:#b45309;} .bg-amber-800{background-color:#92400e;}
  .bg-yellow-50{background-color:#fefce8;} .bg-yellow-100{background-color:#fef9c3;} .bg-yellow-200{background-color:#fef08a;} .bg-yellow-400{background-color:#facc15;} .bg-yellow-700{background-color:#a16207;} .bg-yellow-800{background-color:#854d0e;}
  .bg-orange-50{background-color:#fff7ed;} .bg-orange-100{background-color:#ffedd5;} .bg-orange-700{background-color:#c2410c;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;} .bg-green-700{background-color:#15803d;}
  .bg-cyan-50{background-color:#ecfeff;} .bg-cyan-100{background-color:#cffafe;} .bg-cyan-700{background-color:#0e7490;} .bg-cyan-800{background-color:#155e75;}
  .bg-pink-50{background-color:#fdf2f8;} .bg-pink-100{background-color:#fce7f3;} .bg-pink-700{background-color:#be185d;}
  .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;} .bg-red-600{background-color:#dc2626;} .bg-red-700{background-color:#b91c1c;}
  .bg-blue-50{background-color:#eff6ff;} .bg-blue-100{background-color:#dbeafe;} .bg-blue-600{background-color:#2563eb;} .bg-blue-700{background-color:#1d4ed8;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-sky-100{background-color:#e0f2fe;} .bg-sky-600{background-color:#0284c7;} .bg-sky-700{background-color:#0369a1;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-600{background-color:#e11d48;} .bg-rose-700{background-color:#be123c;}
  .bg-teal-50{background-color:#f0fdfa;} .bg-teal-100{background-color:#ccfbf1;} .bg-teal-600{background-color:#0d9488;} .bg-teal-700{background-color:#0f766e;}
  .bg-purple-50{background-color:#faf5ff;} .bg-purple-100{background-color:#f3e8ff;} .bg-purple-600{background-color:#9333ea;} .bg-purple-700{background-color:#7e22ce;} .bg-purple-900{background-color:#581c87;}
  .bg-fuchsia-50{background-color:#fdf4ff;} .bg-fuchsia-100{background-color:#fae8ff;} .bg-fuchsia-600{background-color:#c026d3;} .bg-fuchsia-700{background-color:#a21caf;} .bg-fuchsia-800{background-color:#86198f;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-600{background-color:#7c3aed;} .bg-violet-700{background-color:#6d28d9;} .bg-violet-800{background-color:#5b21b6;} .bg-violet-900{background-color:#4c1d95;}
  .from-purple-900{background-color:#312e81;} .from-indigo-600{background-color:#4f46e5;} .from-indigo-700{background-color:#4338ca;} .from-violet-600{background-color:#7c3aed;} .from-violet-700{background-color:#6d28d9;} .from-teal-600{background-color:#0d9488;} .from-green-700{background-color:#15803d;} .from-green-800{background-color:#166534;} .from-emerald-700{background-color:#047857;} .from-emerald-800{background-color:#065f46;} .from-slate-900{background-color:#0f172a;} .from-amber-800{background-color:#92400e;}
  .text-white{color:#ffffff;} .text-black{color:#000000;} .text-slate-950{color:#020617;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#64748b;} .text-slate-300{color:#cbd5e1;} .text-slate-200{color:#e2e8f0;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;} .text-indigo-100{color:#e0e7ff;}
  .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;} .text-green-900{color:#14532d;} .text-green-800{color:#166534;} .text-green-700{color:#15803d;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;}
  .text-yellow-900{color:#713f12;} .text-yellow-800{color:#854d0e;} .text-yellow-700{color:#a16207;} .text-yellow-400{color:#facc15;} .text-yellow-300{color:#fde047;}
  .text-red-900{color:#7f1d1d;} .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;}
  .text-rose-900{color:#881337;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;}
  .text-teal-900{color:#134e4a;} .text-teal-800{color:#115e59;} .text-teal-700{color:#0f766e;}
  .text-cyan-950{color:#083344;} .text-cyan-900{color:#164e63;} .text-cyan-800{color:#155e75;}
  .text-sky-900{color:#0c4a6e;} .text-sky-800{color:#075985;} .text-sky-700{color:#0369a1;} .text-blue-900{color:#1e3a8a;} .text-blue-800{color:#1e40af;} .text-blue-700{color:#1d4ed8;}
  .text-purple-900{color:#581c87;} .text-purple-800{color:#6b21a8;} .text-purple-700{color:#7e22ce;} .text-purple-100{color:#f3e8ff;}
  .text-violet-900{color:#4c1d95;} .text-violet-800{color:#5b21b6;} .text-violet-700{color:#6d28d9;} .text-violet-100{color:#ede9fe;}
  .text-slate-100{color:#f1f5f9;} .text-emerald-100{color:#d1fae5;} .text-amber-100{color:#fef3c7;} .text-yellow-100{color:#fef9c3;} .text-sky-100{color:#e0f2fe;} .text-teal-100{color:#ccfbf1;} .text-rose-100{color:#ffe4e6;}
`;

const THEMES = [
  { name: 'light', htmlClass: '', bodyClass: '', readingTheme: '' },
  { name: 'warm', htmlClass: '', bodyClass: '', readingTheme: 'warm' },
  { name: 'sepia', htmlClass: '', bodyClass: '', readingTheme: 'sepia' },
  { name: 'dim', htmlClass: '', bodyClass: '', readingTheme: 'dim' },
  { name: 'dark', htmlClass: 'dark', bodyClass: 'theme-dark', readingTheme: 'dark' },
  { name: 'rtDark', htmlClass: '', bodyClass: '', readingTheme: 'dark' },
  { name: 'highContrast', htmlClass: '', bodyClass: 'theme-contrast', readingTheme: 'highContrast' },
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
          <title>Wave 36 Live Chromium Audit</title>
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
        const result = await page.evaluate(async ({ html, theme, checkA11yPreview }) => {
          const rootEl = document.documentElement;
          rootEl.className = theme.htmlClass;
          document.body.className = theme.bodyClass;
          if (theme.readingTheme) rootEl.setAttribute('data-reading-theme', theme.readingTheme);
          else rootEl.removeAttribute('data-reading-theme');

          const stage = document.getElementById('stage');
          stage.innerHTML = html;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

          const contrast = window.auditAllVisibleText(stage);

          let previewCheck = null;
          if (checkA11yPreview) {
            const pane = stage.querySelector('#alloflow-a11y-preview-pane');
            if (pane) {
              const cs = getComputedStyle(pane);
              previewCheck = { bg: cs.backgroundColor, fg: cs.color };
            }
          }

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
            previewCheck,
            axeViolations: axeRes.violations.map((v) => ({
              id: v.id,
              impact: v.impact,
              nodes: v.nodes.slice(0, 3).map((n) => n.html.slice(0, 140)),
            })),
          };
        }, { html: view.html, theme, checkA11yPreview: Boolean(view.checkA11yPreview) });

        if (result.checked < (view.minChecked || 3)) {
          failures.push(`${view.name} [${theme.name}]: checked too few text nodes (${result.checked})`);
        }
        if (result.contrastIssues.length > 0) {
          failures.push(`${view.name} [${theme.name}] contrast (${result.contrastIssues.length}): ${JSON.stringify(result.contrastIssues.slice(0, 6))}`);
        }
        if (result.axeViolations.length > 0) {
          failures.push(`${view.name} [${theme.name}] axe (${result.axeViolations.length}): ${JSON.stringify(result.axeViolations.slice(0, 4))}`);
        }
        if (view.checkA11yPreview && result.previewCheck) {
          // AccessibilityLab default preview theme is light (#ffffff / #0f172a or similar non-black simulated paper)
          // Verify that dark/highContrast host themes do NOT clobber the simulated preview surface to #000000 or #0f172a
          if (theme.name === 'dark' || theme.name === 'rtDark' || theme.name === 'highContrast') {
            if (result.previewCheck.bg === 'rgb(0, 0, 0)' || result.previewCheck.bg === 'rgb(15, 23, 42)') {
              failures.push(`${view.name} [${theme.name}] preview pane clobbered by host theme: ${JSON.stringify(result.previewCheck)}`);
            }
          }
        }
      }
    }

    return { totalAudits, failures };
  } finally {
    await page.close();
  }
}

describe('Wave 36 — Student Studios, Embedded Widgets & Offline Packet CSS Parity', () => {
  it('Wave 36A: Lane A flagship student studios pass WCAG 2.1 AA contrast & axe across all 7 themes and shield AccessibilityLab preview', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.FocusReaderOverlay), 'immersive_reader_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.AccessibilityEvidence), 'accessibility_evidence_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.AccessibilityLab), 'accessibility_lab_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.BehaviorLensLearning), 'behavior_lens_learning_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.InteractiveBlueprintCard), 'persona_ui_module.js');

    const focusHtml = renderToMarkup(window.AlloModules.FocusReaderOverlay, {
      isOpen: true,
      text: 'Photosynthesis converts sunlight into chemical energy. Leaves absorb carbon dioxide through tiny pores called stomata.',
      onClose: () => {},
      t: realT,
    });

    const karaokeHtml = renderToMarkup(window.AlloModules.KaraokeReaderOverlay, {
      isOpen: true,
      text: 'Water evaporates from lakes and oceans. Warm air lifts the vapor upward until clouds form.',
      onClose: () => {},
      getAudioUrl: null,
      isTeacher: false,
      t: realT,
    });

    const a11yLabHtml = renderToMarkup(
      window.AlloModules.AccessibilityLab,
      {
        isOpen: true,
        onClose: () => {},
        history: [{ id: 'art-1', type: 'simplified', title: 'Water Cycle Guide', data: '<p>Clouds form when vapor cools.</p>' }],
        activeItem: { id: 'art-1', type: 'simplified', title: 'Water Cycle Guide', data: '<p>Clouds form when vapor cools.</p>' },
        generatedContent: { id: 'art-1', type: 'simplified', title: 'Water Cycle Guide', data: '<p>Clouds form when vapor cools.</p>' },
        t: realT,
      },
      null,
      { inlinePortals: true },
    );

    const abaGlossaryHtml = renderToMarkup(window.AlloModules.BehaviorLensLearning.ABAGlossary, {
      t: realT,
      isDark: false,
    });

    const abaQuizHtml = renderToMarkup(window.AlloModules.BehaviorLensLearning.ABAQuiz, {
      t: realT,
      isDark: false,
    });

    const PersonaCombined = () => React.createElement(
      'div',
      { className: 'space-y-4' },
      React.createElement(window.AlloModules.HarmonyMeter, {
        rapport: 76,
        xp: 180,
        characterName: 'Dr. Rivera',
        t: realT,
      }),
      React.createElement(window.AlloModules.CharacterColumn, {
        character: {
          name: 'Dr. Rivera',
          role: 'Marine Biologist',
          rapport: 76,
          xp: 180,
          quests: [
            { id: 'q1', text: 'Explain how coral reefs shelter juvenile fish.', difficulty: 20, isCompleted: true },
            { id: 'q2', text: 'Compare warming waters with bleaching stress.', difficulty: 60, isCompleted: false },
          ],
        },
        side: 'left',
        t: realT,
      }),
      React.createElement(window.AlloModules.InteractiveBlueprintCard, {
        config: {
          title: 'Coral Reef Ecosystems Blueprint',
          goal: 'Compare biotic and abiotic reef interactions.',
          coreConcepts: ['Symbiosis', 'Trophic cascade'],
          keyVocabulary: ['zooxanthellae', 'bleaching'],
          resourcePlan: [
            { tool: 'simplified', directive: 'Chunk into short paragraphs with visual glossary.' },
            { tool: 'quiz', directive: 'Include 5 evidence-based comprehension checks.' },
          ],
        },
        onUpdate: () => {},
        onLaunch: () => {},
        t: realT,
      }),
    );
    const personaHtml = renderToMarkup(PersonaCombined, {});

    const extraCss = collectInjectedCss([
      'allo-immersive-reader-a11y-css',
      'allo-a11ylab-a11y-css',
      'allo-behavior-lens-learning-a11y-css',
      'allo-persona-ui-a11y-css',
    ]);
    expect(extraCss).toContain('[data-immersive-reader="true"]');
    expect(extraCss).toContain('#alloflow-a11y-preview-pane');
    expect(extraCss).toContain('[data-behavior-lens-learning="true"]');
    expect(extraCss).toContain('[data-persona-ui="true"]');

    const views = [
      { name: 'FocusReaderOverlay', html: focusHtml },
      { name: 'KaraokeReaderOverlay', html: karaokeHtml },
      { name: 'AccessibilityLab', html: a11yLabHtml, checkA11yPreview: true },
      { name: 'BehaviorLensLearning.ABAGlossary', html: abaGlossaryHtml },
      { name: 'BehaviorLensLearning.ABAQuiz', html: abaQuizHtml },
      { name: 'PersonaUI (Harmony + Character + Blueprint)', html: personaHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);

  it('Wave 36B: Lane B shared embedded widgets pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.GlossaryHelpers), 'glossary_helpers_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.GlossaryView), 'view_glossary_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ResourceImagesPanel), 'image_asset_editor_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ResourceReadAloud), 'resource_read_aloud_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.QuestionBoardContract), 'question_board_contract_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.QuestionBoardView), 'question_board_view_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.StudioResponse), 'studio_response_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.AuditRemediator), 'audit_remediator_module.js');

    // 1. GlossaryView in edit mode -> exercises both GlossaryBatchImagesPanel (expanded) and GlossaryImageControls (dialog open)
    const glossaryItems = [
      { entryId: 'g1', _originalIdx: 0, term: 'Stomata', def: 'Microscopic leaf pores that exchange gases.', example: 'Stomata open during daylight.', image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', imageAlt: 'Close-up diagram of leaf pores' },
      { entryId: 'g2', _originalIdx: 1, term: 'Chlorophyll', def: 'Green pigment that absorbs light energy.', example: 'Chlorophyll gives leaves their color.' },
    ];
    const glossaryControlsHtml = renderToMarkup(
      window.AlloModules.GlossaryView,
      {
        data: glossaryItems,
        filteredGlossaryData: glossaryItems,
        isEditingGlossary: true,
        setIsEditingGlossary: () => {},
        isEditMode: true,
        isTeacherMode: true,
        canEdit: true,
        history: [],
        selectedLanguages: [],
        displayLanguages: [],
        leveledTextLanguage: 'English',
        currentUiLanguage: 'English',
        glossarySearchTerm: '',
        setGlossarySearchTerm: () => {},
        newGlossaryTerm: '',
        setNewGlossaryTerm: () => {},
        isAddingTerm: false,
        handleAddGlossaryTerm: () => {},
        glossaryViewMode: 'cards',
        setGlossaryViewMode: () => {},
        getRows: () => 2,
        glossaryRefinementInputs: {},
        setGlossaryRefinementInputs: () => {},
        handleGlossaryChange: () => {},
        handleDeleteGlossaryItem: () => {},
        generatingImages: {},
        isGeneratingTermImage: {},
        isGeneratingEtymology: {},
        isGeneratingExample: {},
        isRegeneratingTerm: {},
        isRefiningTerm: {},
        showGlossaryImages: true,
        generatedContent: { id: 'res-g1', type: 'glossary', data: glossaryItems },
        setGeneratedContent: () => {},
        setHistory: () => {},
        handleGenerateTermImage: async () => null,
        handleGenerateGlossaryImage: async () => null,
        handleRefineGlossaryImage: async () => null,
        beginGlossaryImageTask: () => ({ signal: new AbortController().signal, commit: () => true, finish: () => {} }),
        t: realT,
      },
      (host) => {
        const batchToggle = host.querySelector('[data-help-key="glossary_batch_images"]');
        if (batchToggle && !batchToggle.disabled) batchToggle.click();
        const changeBtn = host.querySelector('[data-glossary-image-controls="true"] button[aria-haspopup="dialog"]');
        if (changeBtn && !changeBtn.disabled) changeBtn.click();
      },
      {
        extract: (host) => {
          const batchEl = host.querySelector('[data-glossary-batch-images]');
          const ctrlEl = host.querySelector('[data-glossary-image-controls="true"]');
          return `<div class="space-y-4">${batchEl ? batchEl.outerHTML : ''}${ctrlEl ? ctrlEl.outerHTML : ''}</div>`;
        },
      },
    );
    expect(glossaryControlsHtml).toContain('data-glossary-batch-images');
    expect(glossaryControlsHtml).toContain('data-glossary-image-controls="true"');
    expect(glossaryControlsHtml).toContain('data-glossary-image-dialog="true"');
    const glossaryHtml = glossaryControlsHtml;

    // 2. ResourceImagesPanel (expanded) -> exercises both ResourceImagesPanel and ResourceImageInput
    const resourceImagesHtml = renderToMarkup(
      window.AlloModules.ResourceImagesPanel,
      {
        resource: {
          id: 'res-img-1',
          type: 'glossary',
          data: [
            { entryId: 'r1', term: 'Volcano', image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', imageAlt: 'Volcano cross-section' },
          ],
        },
        onUpdateResource: async () => true,
        t: realT,
      },
      (host) => {
        const toggle = host.querySelector('[data-resource-images] button[aria-expanded]');
        if (toggle) toggle.click();
      },
    );

    // 3. ResourceReadAloud (Controls expanded + SharingCheck open + LocalText)
    window.AlloModules.ResourceReadAloud.register('wave36-test', (res) => [
      { segmentId: 'seg-1', scopeId: 'main', text: 'First sentence for read-aloud review.', language: 'English' },
      { segmentId: 'seg-2', scopeId: 'main', text: 'Second sentence with saved audio status.', language: 'English' },
    ]);
    const readAloudResource = {
      id: 'res-ra-1',
      type: 'wave36-test',
      title: 'Read Aloud Sample',
      data: { title: 'Read Aloud Sample' },
    };
    const ReadAloudCombined = () => React.createElement(
      'div',
      { className: 'space-y-3' },
      React.createElement(window.AlloModules.ResourceReadAloud.SharingCheck, { resource: readAloudResource, t: realT }),
      React.createElement(window.AlloModules.ResourceReadAloud.Controls, { resource: readAloudResource, canPrepare: true, allowRuntimeAi: true, t: realT }),
      React.createElement('div', null, React.createElement(window.AlloModules.ResourceReadAloud.LocalText, { text: 'Sample learner reflection text.', t: realT })),
    );
    const readAloudHtml = renderToMarkup(ReadAloudCombined, {}, (host) => {
      const details = host.querySelector('.studio-sharing');
      if (details) details.open = true;
      const expandBtn = host.querySelector('.resource-read-aloud button[aria-expanded]');
      if (expandBtn) expandBtn.click();
    });

    // 4 & 5. QuestionBoardStudent & QuestionBoardTeacher
    const QBContract = window.AlloModules.QuestionBoardContract;
    const QBView = window.AlloModules.QuestionBoardView;
    const qbConfig = QBContract.normalizeBoardConfig({
      activityId: 'AC-0123abcd-0123-4567-89ab-0123456789ab',
      type: 'question_board',
      prompt: 'What questions do you have about watersheds?',
      revealPolicy: 'teacher_review',
      minParticipants: 2,
      itemsPerStudent: 3,
      boardCap: 50,
    });
    const qbBoard = {
      config: qbConfig,
      items: [
        { id: 'q1', uid: 'stu-1', displayName: 'Maya', text: 'How does runoff enter groundwater?', status: 'approved', answered: false },
        { id: 'q2', uid: 'stu-1', displayName: 'Maya', text: 'Does clay slow filtration?', status: 'held', answered: false },
        { id: 'q3', uid: 'stu-2', displayName: 'Leo', text: 'Why do wetlands reduce flooding?', status: 'approved', answered: { at: '2026-12-01T12:00:00Z', note: 'Wetland soil absorbs excess stormwater like a sponge.' } },
        { id: 'q4', uid: 'stu-3', displayName: 'Sam', text: 'How do fish migrate past dams?', status: 'held', answered: false },
      ],
    };
    const qbStudentHtml = renderToMarkup(QBView.QuestionBoardStudent, {
      contract: QBContract,
      board: qbBoard,
      actor: { uid: 'stu-1', role: 'participant', displayName: 'Maya' },
      draft: 'Where does our town water come from?',
      onDraft: () => {},
      onPost: () => {},
      t: realT,
    });
    const qbTeacherHtml = renderToMarkup(QBView.QuestionBoardTeacher, {
      contract: QBContract,
      board: qbBoard,
      actor: { uid: 'host-1', role: 'host', displayName: 'Ms. Chen' },
      onApprove: () => {},
      onHide: () => {},
      onToggleAnswered: () => {},
      t: realT,
    });

    // 6. StudioResponse (WorkConflict + Boundary mode/recovery bars)
    const srResource = {
      id: 'res-sr-1',
      type: 'memory-aid',
      title: 'Cell Organelles Memory Aid',
      data: { title: 'Cell Organelles', cards: [{ id: 'c1', target: 'Mitochondria', essentialFacts: ['Produces ATP energy'] }] },
    };
    const StudioResponseCombined = () => React.createElement(
      window.AlloModules.StudioResponse.Boundary,
      {
        View: () => React.createElement('div', { className: 'p-2 text-sm' }, 'Activity workspace body'),
        generatedContent: srResource,
        studentResponses: {},
        onResponseChange: () => {},
        studentWorkStatus: 'conflict',
        studentWorkConflict: {
          reason: 'changed',
          conflicts: [{ path: ['res-sr-1', 'studentDraft'], mine: 'Mitochondria release energy from glucose.', saved: 'Mitochondria power the cell.' }],
        },
        onResolveWorkConflict: () => {},
        isTeacherMode: false,
        activeProfileId: 'stu-1',
        t: realT,
      },
    );
    const studioResponseHtml = renderToMarkup(StudioResponseCombined, {});

    // 7. AuditRemediator (open dialog with recommendations, manual review item & fact-check option)
    const auditRemediatorHtml = renderToMarkup(window.AlloModules.AuditRemediator, {
      isOpen: true,
      onClose: () => {},
      generatedContent: {
        id: 'audit-1',
        type: 'alignment-report',
        data: {
          comprehensive: {
            overall: { score: 78, label: 'Strong Foundation', perDimensionPercent: { standards: 85, udl: 72 } },
            vocabulary: {
              llmReview: {
                missedTier2: ['stomata', 'chlorophyll'],
                recommendations: ['transpiration'],
              },
            },
            engagement: {
              llmReview: {
                formatGaps: [
                  'Add a visual organizer comparing light-dependent and light-independent reactions',
                  'Verify hands-on lab safety guidelines with department chair',
                ],
              },
            },
            accuracy: {
              llmReview: {
                flaggedClaims: ['Photosynthesis occurs only in leaves.'],
              },
            },
          },
        },
      },
      history: [{ id: 'src-1', type: 'analysis', title: 'Plant Biology Unit', data: 'Unit overview' }],
      handleGenerate: async () => {},
      callGemini: async () => '{}',
      cleanJson: (s) => s,
      addToast: () => {},
      setHistory: () => {},
      t: realT,
    });

    const extraCss = collectInjectedCss([
      'allo-glossary-image-controls-a11y-css',
      'allo-resource-image-controls-a11y-css',
      'allo-resource-read-aloud-a11y-css',
      'allo-question-board-view-a11y-css',
      'allo-studio-response-a11y-css',
      'allo-audit-remediator-a11y-css',
    ]);
    expect(extraCss).toContain('[data-glossary-image-dialog="true"]');
    expect(extraCss).toContain('[data-resource-images]');
    expect(extraCss).toContain('.resource-read-aloud');
    expect(extraCss).toContain('[data-question-board-view="true"]');
    expect(extraCss).toContain('[data-studio-response-ui]');
    expect(extraCss).toContain('[data-audit-remediator="true"]');

    const views = [
      { name: 'GlossaryImageControls + GlossaryBatchImagesPanel', html: glossaryHtml },
      { name: 'ResourceImagesPanel + ResourceImageInput', html: resourceImagesHtml },
      { name: 'ResourceReadAloud (SharingCheck + Controls + LocalText)', html: readAloudHtml },
      { name: 'QuestionBoardStudent', html: qbStudentHtml },
      { name: 'QuestionBoardTeacher', html: qbTeacherHtml },
      { name: 'StudioResponse (Boundary + WorkConflict)', html: studioResponseHtml },
      { name: 'AuditRemediator', html: auditRemediatorHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);

  it('Wave 36C: Lane C 11 packet stylesheets & public tool-page.css meet forced-colors, reduced-motion, mirror parity, and live Chromium WCAG AA', async () => {
    const packetsCss = [
      'packets-check-print.css',
      'packets-math-practice-print.css',
      'packets-open.css',
      'packets-present-export.css',
      'packets-qr.css',
      'packets-read-along-print.css',
      'packets-read-along.css',
      'packets-sound-check.css',
      'packets-symbol-runner.css',
      'packets-vocab.css',
      'packets-voice.css',
    ];
    const tokenOnlyZeroHex = new Set([
      'packets-check-print.css',
      'packets-math-practice-print.css',
      'packets-open.css',
      'packets-read-along-print.css',
      'packets-sound-check.css',
      'packets-voice.css',
    ]);
    const mirrors = presentCopies(['desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/']);

    for (const f of packetsCss) {
      const css = readFileSync(resolve(process.cwd(), f), 'utf8');
      expect(css, `${f} forced-colors`).toMatch(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i);
      expect(css, `${f} reduced-motion`).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i);
      expect(css, `${f} zero outline:none`).not.toMatch(/outline\s*:\s*none/i);
      if (tokenOnlyZeroHex.has(f)) {
        const prePrint = /@media\s+print/i.test(css) ? css.slice(0, css.search(/@media\s+print/i)) : css;
        expect(prePrint.match(/#[0-9a-fA-F]{3,8}\b/g) || [], `${f} zero hex before print`).toEqual([]);
      }
      for (const m of mirrors) {
        expect(readFileSync(resolve(process.cwd(), m + f), 'utf8'), `${m}${f} mirror parity`).toBe(css);
      }
    }

    const toolCss = readFileSync(resolve(process.cwd(), 'tool-page.css'), 'utf8');
    expect(toolCss).toContain('.tool-page-crumbs li + li::before {\n    content: "/";\n    margin-right: 10px;\n    color: #64748b;\n}');
    expect(toolCss).toContain('.tool-page-crumbs li + li::before {\n        color: #94a3b8;\n    }');

    const b = await getBrowser();
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, bypassCSP: true });
    const page = await ctx.newPage();
    try {
      // Live Chromium check of tool-coaster-lab.html in light, dark, forced-colors, and reduced-motion
      const toolUrl = pathToFileURL(resolve(process.cwd(), 'tool-coaster-lab.html')).href;
      for (const mode of [
        { name: 'light', colorScheme: 'light', reducedMotion: 'no-preference', forcedColors: 'none' },
        { name: 'dark', colorScheme: 'dark', reducedMotion: 'no-preference', forcedColors: 'none' },
        { name: 'forced-reduced', colorScheme: 'light', reducedMotion: 'reduce', forcedColors: 'active' },
      ]) {
        await page.emulateMedia({ colorScheme: mode.colorScheme, reducedMotion: mode.reducedMotion, forcedColors: mode.forcedColors });
        await page.goto(toolUrl, { waitUntil: 'domcontentloaded' });
        await page.addScriptTag({ content: axe.source });
        const res = await page.evaluate(async () => {
          const axeRes = await window.axe.run(document.body, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
          });
          const sep = document.querySelector('.tool-page-crumbs li + li');
          const sepColor = sep ? getComputedStyle(sep, '::before').color : '';
          return {
            violations: axeRes.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length })),
            sepColor,
          };
        });
        expect(res.violations, `tool-coaster-lab [${mode.name}]`).toEqual([]);
        if (mode.name === 'light') expect(res.sepColor).toBe('rgb(100, 116, 139)');
        if (mode.name === 'dark') expect(res.sepColor).toBe('rgb(148, 163, 184)');
      }

      // Live Chromium check of offline packets shells under light, dark, and forced-colors + reduced-motion
      for (const htmlFile of ['packets-open.html', 'packets-read-along.html', 'packets-vocab.html']) {
        const url = pathToFileURL(resolve(process.cwd(), htmlFile)).href;
        for (const mode of [
          { name: 'light', colorScheme: 'light', reducedMotion: 'no-preference', forcedColors: 'none' },
          { name: 'dark', colorScheme: 'dark', reducedMotion: 'no-preference', forcedColors: 'none' },
          { name: 'forced-reduced', colorScheme: 'light', reducedMotion: 'reduce', forcedColors: 'active' },
        ]) {
          await page.emulateMedia({ colorScheme: mode.colorScheme, reducedMotion: mode.reducedMotion, forcedColors: mode.forcedColors });
          await page.goto(url, { waitUntil: 'domcontentloaded' });
          await page.addScriptTag({ content: axe.source });
          const violations = await page.evaluate(async () => {
            const axeRes = await window.axe.run(document.body, {
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
            });
            return axeRes.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length }));
          });
          expect(violations, `${htmlFile} [${mode.name}]`).toEqual([]);
        }
      }
    } finally {
      await ctx.close();
    }
  }, 120_000);
});
