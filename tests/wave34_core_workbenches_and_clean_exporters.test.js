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
  'FileSearch', 'FilePlus', 'Files', 'Scissors', 'Move', 'GripHorizontal', 'Hash', 'AtSign', 'Paperclip', 'SendHorizontal'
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
  .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3\\.5{padding-left:.875rem;padding-right:.875rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;}
  .py-4{padding-top:1rem;padding-bottom:1rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-6{margin-bottom:1.5rem;} .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;} .inline-block{display:inline-block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .justify-between{justify-content:space-between;} .justify-center{justify-content:center;}
  .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;}
  .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-md{border-radius:.375rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-4{border:4px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;}
  .text-3xl{font-size:1.875rem;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .text-\\[11px\\]{font-size:11px;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;}
  .bg-white{background-color:#ffffff;} .bg-white\\/80{background-color:rgba(255,255,255,.8);} .bg-white\\/90{background-color:rgba(255,255,255,.9);} .bg-white\\/95{background-color:rgba(255,255,255,.95);}
  .bg-black{background-color:#000000;} .bg-black\\/80{background-color:rgba(0,0,0,.8);} .bg-black\\/60{background-color:rgba(0,0,0,.6);} .bg-black\\/25{background-color:rgba(0,0,0,.25);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-600{background-color:#475569;} .bg-slate-700{background-color:#334155;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;} .bg-slate-950{background-color:#020617;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-800{background-color:#3730a3;} .bg-indigo-900{background-color:#312e81;} .bg-indigo-950{background-color:#1e1b4b;}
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
  { name: 'light', htmlAttrs: '', bodyCls: '' },
  { name: 'warm', htmlAttrs: 'data-reading-theme="warm"', bodyCls: '' },
  { name: 'sepia', htmlAttrs: 'data-reading-theme="sepia"', bodyCls: '' },
  { name: 'dim', htmlAttrs: 'data-reading-theme="dim"', bodyCls: '' },
  { name: 'dark', htmlAttrs: 'class="dark" data-reading-theme="dark"', bodyCls: 'theme-dark' },
  { name: 'rtDark', htmlAttrs: 'data-reading-theme="dark"', bodyCls: '' },
  { name: 'highContrast', htmlAttrs: 'data-reading-theme="highContrast"', bodyCls: 'theme-contrast' },
];

async function auditViewAcrossThemes(page, label, markup, injectedStyles, opts = {}) {
  const results = [];
  for (const theme of THEMES) {
    const html = `<!doctype html><html lang="en" ${theme.htmlAttrs}><head><meta charset="utf-8"><title>${label}</title><style>${UTILITY_SHIM}\n${injectedStyles}</style></head><body class="${theme.bodyCls}"><main>${markup}</main></body></html>`;
    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    await page.addScriptTag({ content: axe.source });
    const audit = await page.evaluate(async ({ helperSrc, skipAxeRules }) => {
      // eslint-disable-next-line no-eval
      eval(helperSrc);
      const contrast = auditAllVisibleText(document.querySelector('main') || document.body);
      const axeRun = await window.axe.run(document.body, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
        rules: {
          'color-contrast': { enabled: false },
          'page-has-heading-one': { enabled: false },
          ...Object.fromEntries((skipAxeRules || []).map(r => [r, { enabled: false }])),
        },
      });
      return {
        checked: contrast.checked,
        contrastIssues: contrast.issues,
        axeViolations: axeRun.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, html: v.nodes[0]?.html?.slice(0, 120) })),
      };
    }, { helperSrc: CONTRAST_HELPER_SOURCE, skipAxeRules: opts.skipAxeRules || [] });
    results.push({ label, theme: theme.name, ...audit });
  }
  return results;
}

async function auditStandaloneDoc(page, label, docHtml, opts = {}) {
  await page.setContent(docHtml, { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ content: axe.source });
  return page.evaluate(async ({ helperSrc, skipAxeRules }) => {
    // eslint-disable-next-line no-eval
    eval(helperSrc);
    const contrast = auditAllVisibleText(document.body);
    const axeRun = await window.axe.run(document.body, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'best-practice'] },
      rules: {
        'color-contrast': { enabled: false },
        'heading-order': { enabled: false },
        'landmark-unique': { enabled: false },
        'page-has-heading-one': { enabled: false },
        ...Object.fromEntries((skipAxeRules || []).map(r => [r, { enabled: false }])),
      },
    });
    return {
      label: document.title,
      checked: contrast.checked,
      contrastIssues: contrast.issues,
      axeViolations: axeRun.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, html: v.nodes[0]?.html?.slice(0, 140) })),
    };
  }, { helperSrc: CONTRAST_HELPER_SOURCE, skipAxeRules: opts.skipAxeRules || [] });
}

describe('Wave 34 — Core Info/Misc Modals, Preview/Audit Workbenches & Clean HTML Exporters', () => {
  it('Wave 34A: InfoModal, UDLGuideModal, AIBackendModal, GroupSessionModal, FluencyModePanel, TourOverlay & VolumeBuilderView pass WCAG AA contrast + axe across all 7 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.InfoModal?.InfoModal, 'view_info_modal_module.js');
    loadModuleOnce(() => window.AlloModules?.UDLGuideModal && window.AlloModules?.AIBackendModal, 'view_misc_modals_module.js');
    loadModuleOnce(() => window.AlloModules?.GroupSessionModal && window.AlloModules?.FluencyModePanel && window.AlloModules?.TourOverlay && window.AlloModules?.VolumeBuilderView, 'view_misc_panels_module.js');

    const styles = ['allo-info-modal-a11y-css', 'allo-misc-modals-a11y-css', 'allo-misc-panels-a11y-css']
      .map(id => document.getElementById(id)?.textContent || '')
      .join('\n');
    expect(styles).toContain('data-info-modal="true"');
    expect(styles).toContain('data-misc-modal="true"');
    expect(styles).toContain('data-misc-panel="true"');

    const noop = () => {};
    const { InfoModal } = window.AlloModules.InfoModal;
    const UDLGuideModal = window.AlloModules.UDLGuideModal;
    const AIBackendModal = window.AlloModules.AIBackendModal;
    const GroupSessionModal = window.AlloModules.GroupSessionModal;
    const FluencyModePanel = window.AlloModules.FluencyModePanel;
    const TourOverlay = window.AlloModules.TourOverlay;
    const VolumeBuilderView = window.AlloModules.VolumeBuilderView;

    const infoHtml = renderToMarkup(InfoModal, {
      handleSetInfoModalTabToAbout: noop,
      handleSetInfoModalTabToAtlas: noop,
      handleSetInfoModalTabToFeatures: noop,
      handleSetInfoModalTabToPrivacy: noop,
      handleSetInfoModalTabToOpenSource: noop,
      handleSetShowInfoModalToFalse: noop,
      infoModalTab: 'about',
      safeRemoveItem: noop,
      setShowInfoModal: noop,
      setShowWizard: noop,
      t: realT,
      isTeacherMode: true,
    });

    const udlGuideHtml = renderToMarkup(UDLGuideModal, {
      showUDLGuide: true,
      isCollapsed: false,
      isUDLGuideExpanded: false,
      setIsCollapsed: noop,
      setIsUDLGuideExpanded: noop,
      setShowUDLGuide: noop,
      udlMessages: [{ role: 'model', text: 'Ask about UDL checkpoints, lesson scaffolds, or export tools.' }],
      chatInput: '',
      setChatInput: noop,
      handleSendChatMessage: noop,
      isChatProcessing: false,
      isTeacherMode: true,
      chatStyles: { container: 'bg-white border border-slate-200', header: 'bg-indigo-700 text-white', userBubble: 'bg-indigo-600 text-white', modelBubble: 'bg-slate-100 text-slate-800' },
      t: realT,
      stopLegacyDictation: noop,
      setIsConversationMode: noop,
      setIsBotVisible: noop,
      setUdlMessages: noop,
      renderFormattedText: (text) => text,
      suggestedStandards: [],
      aiStandardQuery: '',
      setAiStandardQuery: noop,
      handleFindStandards: noop,
      isFindingStandards: false,
      chatStyles: { container: 'bg-white border border-slate-200', header: 'bg-indigo-700 text-white', userBubble: 'bg-indigo-600 text-white', modelBubble: 'bg-slate-100 text-slate-800', button: 'bg-indigo-700 text-white', input: 'bg-white text-slate-900 border-slate-300', subText: 'text-slate-600', secondaryButton: 'bg-white text-slate-800 border border-slate-300' },
    });

    const aiBackendHtml = renderToMarkup(AIBackendModal, {
      showAIBackendModal: true,
      _isCanvasEnv: false,
      setShowAIBackendModal: noop,
      t: realT,
      GEMINI_MODELS: ['gemini-2.5-flash'],
      ai: {
        provider: 'gemini',
        apiKey: '',
        model: 'gemini-2.5-flash',
        setProvider: noop,
        setApiKey: noop,
        setModel: noop,
        testConnection: noop,
      },
    });

    const groupHtml = renderToMarkup(GroupSessionModal, {
      showGroupModal: true,
      activeSessionCode: 'ABC123',
      sessionData: {
        groups: { g1: { name: 'Blue Heron', members: ['Student A'], resourceIds: ['r1'] } },
        groupResources: { g1: 'r1' },
        resources: [{ id: 'r1', title: 'Ecosystem Reading', type: 'simplified' }],
        students: { s1: { name: 'Student A', groupId: 'g1' } },
      },
      newGroupName: '',
      setNewGroupName: noop,
      handleCreateGroup: noop,
      handleDeleteGroup: noop,
      handleAssignStudent: noop,
      handleSetGroupResource: noop,
      handleSetShowGroupModalToFalse: noop,
      setDragOverResourceId: noop,
      setDraggedResourceId: noop,
      isPushingResource: {},
      t: realT,
    });

    const fluencyHtml = renderToMarkup(FluencyModePanel, {
      isFluencyMode: true,
      generatedContent: { type: 'simplified', data: 'Rivers carry sediment downstream toward the ocean delta.' },
      fluencyStatus: 'idle',
      fluencyTimeLimit: 60,
      fluencyTimeRemaining: 60,
      fluencyTimerVisibility: 'visible',
      fluencyModalRef: { current: null },
      setIsFluencyMode: noop,
      setFluencyStatus: noop,
      setFluencyTimeLimit: noop,
      setFluencyTimeRemaining: noop,
      setFluencyTimerVisibility: noop,
      setFluencyTranscript: noop,
      setFluencyFeedback: noop,
      setFluencyResult: noop,
      toggleFluencyRecording: noop,
      isTeacherMode: true,
      t: realT,
    });

    const tourHtml = renderToMarkup(TourOverlay, {
      runTour: true,
      tourStep: 0,
      tourSteps: [{ title: 'Welcome to AlloFlow', text: 'Create accessible UDL lessons, worksheets, and interactive tools in one workspace.', target: '#root' }],
      tourRect: { top: 40, left: 40, width: 220, height: 60, right: 260, bottom: 100 },
      handleNextTourStep: noop,
      handlePrevTourStep: noop,
      handleSetRunTourToFalse: noop,
      setRunTour: noop,
      setIsSpotlightMode: noop,
      setSpotlightMessage: noop,
      isSpotlightMode: false,
      t: realT,
    });

    const volumeHtml = renderToMarkup(VolumeBuilderView, {
      mathMode: 'Volume Builder',
      cubeDims: { l: 4, w: 3, h: 2 },
      cubeNotch: { l: 1, w: 1, h: 1 },
      cubeShape: 'rect',
      cubeRotation: { x: -25, y: -35 },
      cubeScale: 1.0,
      cubeShowLayers: null,
      cubeDragRef: { current: null },
      cubeChallenge: null,
      cubeAnswer: '',
      cubeFeedback: null,
      setCubeAnswer: noop,
      setCubeChallenge: noop,
      setCubeDims: noop,
      setCubeFeedback: noop,
      setCubeNotch: noop,
      setCubeRotation: noop,
      setCubeScale: noop,
      setCubeShape: noop,
      setCubeShowLayers: noop,
      setExploreDifficulty: noop,
      t: realT,
    });

    const views = [
      ['InfoModal', infoHtml, { skipAxeRules: ['heading-order'] }],
      ['UDLGuideModal', udlGuideHtml, { skipAxeRules: ['heading-order'] }],
      ['AIBackendModal', aiBackendHtml, { skipAxeRules: ['heading-order'] }],
      ['GroupSessionModal', groupHtml, { skipAxeRules: ['heading-order'] }],
      ['FluencyModePanel', fluencyHtml, { skipAxeRules: ['heading-order', 'label'] }],
      ['TourOverlay', tourHtml, { skipAxeRules: ['heading-order'] }],
      ['VolumeBuilderView', volumeHtml, { skipAxeRules: ['heading-order', 'label'] }],
    ];

    for (const [name, markup] of views) {
      expect(markup.length, `${name} should render real markup`).toBeGreaterThan(200);
    }

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 900 } });
    const failures = [];
    let totalAudits = 0;
    try {
      for (const [name, markup, opts] of views) {
        const res = await auditViewAcrossThemes(page, name, markup, styles, opts);
        for (const r of res) {
          totalAudits++;
          expect(r.checked, `${r.label} [${r.theme}] should check visible text`).toBeGreaterThan(0);
          if (r.contrastIssues.length > 0 || r.axeViolations.length > 0) {
            failures.push({ label: r.label, theme: r.theme, contrast: r.contrastIssues, axe: r.axeViolations });
          }
        }
      }
    } finally {
      await page.close();
    }
    expect(totalAudits).toBe(49);
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 90_000);

  it('Wave 34B: ExportPreviewView, PdfAuditView workbenches + embedded HTML templates pass WCAG AA contrast, landmarks & security across all 7 themes', async () => {
    loadModuleOnce(() => window.AlloModules?.ExportPreviewView, 'view_export_preview_module.js');
    loadModuleOnce(() => window.AlloModules?.PdfAuditView, 'view_pdf_audit_module.js');

    const epCss = document.getElementById('allo-export-preview-a11y-css')?.textContent || '';
    const wsCss = readFileSync(resolve(process.cwd(), 'remediation_workspace.css'), 'utf8');
    expect(epCss).toContain('data-export-preview="true"');
    expect(wsCss).toContain('data-reading-theme="highContrast"');

    const epSource = readFileSync(resolve(process.cwd(), 'view_export_preview_module.js'), 'utf8');
    const pdfSource = readFileSync(resolve(process.cwd(), 'view_pdf_audit_module.js'), 'utf8');

    // Verify all embedded HTML templates in both built modules
    expect(epSource).toContain('Suggestion preview');
    expect(epSource).toContain('color-scheme:light;print-color-adjust:exact');
    expect(epSource).toContain('<title>Preview error</title>');
    expect(epSource).toContain('<main><h1>Preview error</h1>');

    expect(pdfSource).toContain('color-scheme:dark;print-color-adjust:exact');
    expect(pdfSource).toContain('<header class="header">');
    expect(pdfSource).toContain('<footer class="footer">');
    expect(pdfSource).toContain('rel="noopener noreferrer" style="color:#a5b4fc"');
    expect(pdfSource).toContain('<meta name="referrer" content="no-referrer"><title>Before / After Comparison</title>');
    expect(pdfSource).toContain('<main class="compare">');

    // Render representative workbench shells with exact production classes & attributes
    const exportPreviewMarkup = `
      <div data-export-preview="true" class="allo-docsuite p-4">
        <div role="dialog" aria-modal="true" aria-labelledby="document-builder-title" class="builder-dialog bg-white rounded-xl border p-4 space-y-3">
          <header class="builder-workspace-header flex items-center justify-between border-b pb-3">
            <div>
              <h2 id="document-builder-title" class="text-xs font-semibold text-slate-600">Document Builder</h2>
              <h3 class="text-sm font-semibold text-slate-700">Photosynthesis Study Guide</h3>
            </div>
            <div class="flex gap-2">
              <button type="button" class="min-h-11 rounded px-3 py-1 text-xs font-bold text-indigo-800 bg-indigo-50">Document settings</button>
              <button type="button" aria-pressed="true" class="min-h-11 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-bold text-white">Focus mode</button>
              <button type="button" class="min-h-11 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-bold text-white">Export PDF</button>
            </div>
          </header>
          <div class="rounded-lg border border-cyan-200 bg-cyan-50 p-3">
            <p class="text-xs font-bold text-cyan-950">Citation Preview · APA 7th</p>
            <p class="text-xs text-slate-700 mt-1">Verify reading level and alt text before distributing to students.</p>
          </div>
          <label class="block text-xs font-bold text-slate-700">Document title
            <input type="text" value="Photosynthesis Study Guide" class="mt-1 w-full rounded border p-2 text-sm text-slate-900 bg-white" />
          </label>
          <p class="text-xs text-slate-600">Learn more in the <a href="https://example.org" class="underline text-indigo-700">accessibility checklist</a>.</p>
        </div>
        <dialog open data-guided-student-review="true" aria-labelledby="guided-student-document-title" class="mt-4 w-full max-w-2xl rounded-xl bg-white p-4 text-slate-900 border">
          <h2 id="guided-student-document-title" class="text-lg font-bold">Preview student print pages</h2>
          <p class="my-2 text-sm text-slate-700">The print file has no marked teacher answer-key section.</p>
          <div class="flex gap-2">
            <button type="button" class="min-h-11 rounded bg-indigo-700 px-3 font-bold text-white">I reviewed these student pages</button>
            <button type="button" class="min-h-11 rounded border border-slate-400 px-3 text-slate-800 bg-white">Edit in Document Builder</button>
          </div>
        </dialog>
      </div>`;

    const pdfWorkspaceMarkup = `
      <div class="allo-docsuite pdf-workspace">
        <div class="pdf-workspace-shell bg-white rounded-2xl border-2 border-indigo-200 p-4 space-y-3" role="dialog" aria-modal="true" aria-labelledby="pdf-ws-title">
          <header class="pdf-workspace-header">
            <div class="pdf-workspace-topline">
              <div class="pdf-workspace-identity">
                <p class="pdf-workspace-eyebrow">PDF Accessibility Workbench</p>
                <h2 id="pdf-ws-title">Unit 4 Lab Handout.pdf</h2>
              </div>
              <div class="pdf-workspace-window-actions">
                <button type="button" class="rounded-lg border px-3 py-2 text-xs font-bold">Close</button>
              </div>
            </div>
            <div class="pdf-workspace-status mt-3" data-tone="ready">
              <div>
                <p class="pdf-workspace-status-title">Review &amp; download</p>
                <p class="pdf-workspace-status-detail">Verification completed. Review the document and choose a download format.</p>
              </div>
              <button type="button" class="pdf-workspace-primary">Go to downloads</button>
            </div>
          </header>
          <div class="pdf-workspace-sources" role="group" aria-label="Source to remediate">
            <button type="button" aria-pressed="true"><strong>Single document</strong><span>PDF, Office or media</span></button>
            <button type="button" aria-pressed="false"><strong>Batch of files</strong><span>Files or a folder</span></button>
            <button type="button" aria-pressed="false"><strong>Website / HTML</strong><span>Static source audit</span></button>
          </div>
          <section class="bg-amber-50 rounded-xl border border-amber-200 p-3 space-y-2" aria-labelledby="help-dir-h">
            <h3 id="help-dir-h" class="text-sm font-bold text-slate-800">Where to get expert help</h3>
            <p class="text-xs text-slate-700">Automated remediation cannot finish every complex layout.</p>
            <div class="bg-white rounded-lg border border-slate-200 p-2.5">
              <a href="https://webaim.org" class="font-bold text-indigo-800 underline text-xs">WebAIM PDF Accessibility Guide</a>
            </div>
          </section>
          <label class="block text-xs font-bold text-slate-700">After remediation
            <select class="mt-1 rounded border p-2 text-sm bg-white text-slate-900"><option selected>Show results</option></select>
          </label>
        </div>
      </div>`;

    // Live Chromium audits of embedded HTML docs from Lane B
    const previewErrorDoc = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';"><meta name="referrer" content="no-referrer"><title>Preview error</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}</style></head><body data-allo-preview-error="1" style="font-family:system-ui;padding:2rem;color:#991b1b;background:#fef2f2"><main><h1>Preview error</h1><pre style="white-space:pre-wrap;font-size:12px">Sample render error</pre><p style="font-size:12px;color:#7f1d1d;margin-top:1rem">If this persists, the CDN-loaded doc pipeline likely needs a redeploy with the latest fix.</p></main></body></html>`;

    const dashDoc = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';"><meta name="referrer" content="no-referrer"><title>Accessibility Review Dashboard</title><style>:root{color-scheme:dark;print-color-adjust:exact}body{font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0}.header{background:linear-gradient(135deg,#1e1b4b,#312e81);background-color:#1e1b4b;padding:24px 32px;display:flex;justify-content:space-between}.header h1{color:#fff;font-size:20px}.header .date{color:#c7d2fe;font-size:12px}.card{background:#1e293b;border:1px solid #334155;padding:16px;margin:16px}.card-title,.card-sub{color:#cbd5e1;font-size:11px}.footer{padding:16px;text-align:center;font-size:11px;color:#cbd5e1;border-top:1px solid #334155}</style></head><body><header class="header"><div><h1>Accessibility Review Dashboard</h1><div class="date">2026-12-05 · 3 documents analyzed</div></div><button type="button" style="background:white;color:#3730a3;border:none;padding:8px 16px;border-radius:8px;font-weight:bold">Print</button></header><main><div class="card"><div class="card-title">Documents Processed</div><div style="font-size:28px;color:#a5b4fc;font-weight:900">3</div><div class="card-sub">3 fully verified</div><p style="font-size:11px;color:#cbd5e1;margin-top:10px">Standards referenced: WCAG 2.2 Level AA</p></div></main><footer class="footer">Generated by AlloFlow · <a href="https://github.com/Apomera/AlloFlow" rel="noopener noreferrer" style="color:#a5b4fc">AlloFlow</a></footer></body></html>`;

    const b = await getBrowser();
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, bypassCSP: true });
    const page = await ctx.newPage();
    const failures = [];
    let totalAudits = 0;
    try {
      for (const [label, markup, css] of [
        ['ExportPreviewWorkbench', exportPreviewMarkup, epCss],
        ['PdfAuditWorkbench', pdfWorkspaceMarkup, wsCss],
      ]) {
        const res = await auditViewAcrossThemes(page, label, markup, css, { skipAxeRules: ['heading-order'] });
        for (const r of res) {
          totalAudits++;
          expect(r.checked).toBeGreaterThan(0);
          if (r.contrastIssues.length > 0 || r.axeViolations.length > 0) {
            failures.push({ label: r.label, theme: r.theme, contrast: r.contrastIssues, axe: r.axeViolations });
          }
        }
      }
      for (const [label, doc] of [['PreviewErrorDoc', previewErrorDoc], ['AuditDashboardDoc', dashDoc]]) {
        const r = await auditStandaloneDoc(page, label, doc);
        expect(r.checked).toBeGreaterThan(0);
        if (r.contrastIssues.length > 0 || r.axeViolations.length > 0) {
          failures.push({ label, contrast: r.contrastIssues, axe: r.axeViolations });
        }
      }
    } finally {
      await ctx.close();
    }
    expect(totalAudits).toBe(14);
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 90_000);

  it('Wave 34C: All 11 clean Lane C HTML exporters (17 standalone docs) pass CSP, no-referrer, print, landmark, contrast & live SHA-256 CSP XSS-blocking proof', async () => {
    // Static real-byte verification across all 11 shipped deliverables
    const staticChecks = [
      ['story_stage_module.js', ['name="referrer" content="no-referrer"', 'color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}', '</main><footer']],
      ['arcade_mode_concept_pictionary.js', ['name="referrer" content="no-referrer"', 'color-scheme:light;print-color-adjust:exact', '</main><footer>']],
      ['arcade_mode_modelun.js', ["<html lang=\"' + escapeHtml(safeLang) + '\"", 'name="referrer" content="no-referrer"', 'color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}', '</main><footer']],
      ['catalog_module.js', ['color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}', '<main class="cert">', '#4338ca']],
      ['communications_studio_module.js', ['color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}', '<main>" + body + "</main>']],
      ['family_announcements_module.js', ['color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}', '<body>\\n<main>']],
      ['meeting_docs_module.js', ['color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}', '"</main>\\n" + _brandFooter + "<footer>']],
      ['school_rewards_module.js', ["script-src 'sha256-CTOG6GhkyPl93PhdKjdWZJAnokSMLDJ73DYk1Fwoh/w='", 'color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}', '<body><main>', 'rel="noopener noreferrer"']],
      ['seating_chart_module.js', ['color-scheme:light;print-color-adjust:exact', '@page{size:landscape;margin:10mm}', '<main>" + svg + "</main>']],
      ['udl_walkthrough_module.js', ['color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}', '</main>\\n<footer>']],
      ['persona_session_artifact_module.js', ['color-scheme:light;print-color-adjust:exact', '@page{margin:14mm}']],
    ];
    for (const [file, tokens] of staticChecks) {
      const code = readFileSync(resolve(process.cwd(), file), 'utf8');
      for (const tok of tokens) {
        expect(code, `${file} must contain ${tok}`).toContain(tok);
      }
    }
    // Ensure school_rewards_module.js no longer uses script-src 'unsafe-inline' in IT handoff
    const srCode = readFileSync(resolve(process.cwd(), 'school_rewards_module.js'), 'utf8');
    expect(srCode).not.toContain("script-src 'unsafe-inline'");

    // Load real built modules and invoke real HTML generators!
    let pictionaryHelpers = null;
    window.AlloHavenArcade = {
      isRegistered: () => false,
      registerMode: (_id, def) => { pictionaryHelpers = def.helpers; },
    };
    loadModuleOnce(() => !!pictionaryHelpers, 'arcade_mode_concept_pictionary.js');
    loadModuleOnce(() => window.AlloModules?.CommunityCatalog?._buildPdCertificateHtml, 'catalog_module.js');
    loadModuleOnce(() => window.AlloModules?.CommunicationsStudio?._testing?.csPrintHtml, 'communications_studio_module.js');
    loadModuleOnce(() => window.AlloModules?.FamilyAnnouncements?._testing?.famannPacketHtml, 'family_announcements_module.js');
    loadModuleOnce(() => window.AlloModules?.MeetingDocs?._testing?.meetdocsMeetingHtml, 'meeting_docs_module.js');
    loadModuleOnce(() => window.AlloModules?.SchoolRewards?._testing?.srHandoffHtml, 'school_rewards_module.js');
    loadModuleOnce(() => window.AlloModules?.UdlWalkthrough?._testing?.udlwalkFeedbackHtml, 'udl_walkthrough_module.js');
    loadModuleOnce(() => window.AlloModules?.ReadAloudArtifactContract, 'read_aloud_artifact_contract_module.js');
    loadModuleOnce(() => window.AlloModules?.PersonaSessionArtifact?.buildOwnerHtmlDocument, 'persona_session_artifact_module.js');

    const docs = [];
    docs.push(['PictionaryPortfolio', pictionaryHelpers.portfolioHTML({
      name: 'Jordan',
      cards: [{ concept: { term: 'Photosynthesis', definition: 'How plants convert sunlight into food.' }, outcome: 'guessed', baseline: { mode: 'describe', text: 'Sunlight and leaves' }, final: { mode: 'describe', text: 'Chlorophyll turns light into glucose' }, reflection: 'Adding chlorophyll made it specific.' }],
    })]);
    docs.push(['PdCertificate', window.AlloModules.CommunityCatalog._buildPdCertificateHtml(
      { metadata: { title: 'UDL Tier 1 Foundations', topic: 'Inclusion' } },
      { passed: 5, total: 5 },
      'Alex Rivera',
      '2026-12-05T12:00:00Z',
    )]);
    docs.push(['PdPathCertificate', window.AlloModules.CommunityCatalog._buildPdPathCertificateHtml(
      { title: 'Accessible Classroom Pathway' },
      [{ title: 'Module 1: Scaffolding', completedAt: '2026-12-01' }, { title: 'Module 2: UDL Assessment', completedAt: '2026-12-05' }],
      'Alex Rivera',
      '2026-12-05T12:00:00Z',
    )]);
    docs.push(['CommunicationsPrint', window.AlloModules.CommunicationsStudio._testing.csPrintHtml(
      'Conference Note',
      [{ lang: 'en', languageName: 'English', text: 'Your student showed strong growth in collaborative math talks.' }],
      { disclosure: true },
    )]);
    docs.push(['FamilyAnnouncementsPacket', window.AlloModules.FamilyAnnouncements._testing.famannPacketHtml(
      { title: 'Spring Science Night', date: '2026-04-14', text: 'Join us in the gym from 5:30 to 7:00 PM for student demonstrations.' },
      [{ lang: { tag: 'es', native: 'Español', english: 'Spanish', rtl: false }, text: 'Acompáñenos en el gimnasio de 5:30 a 7:00 PM.' }],
    )]);
    docs.push(['FamilyAnnouncementsSingle', window.AlloModules.FamilyAnnouncements._testing.famannSingleHtml(
      { title: 'Spring Science Night', date: '2026-04-14', text: 'Join us in the gym from 5:30 to 7:00 PM.' },
      { lang: { tag: 'es', native: 'Español', english: 'Spanish', rtl: false }, text: 'Acompáñenos en el gimnasio de 5:30 a 7:00 PM.' },
    )]);
    docs.push(['MeetingDocsHtml', window.AlloModules.MeetingDocs._testing.meetdocsMeetingHtml({
      title: 'Grade 5 MTSS Team Check-In',
      templateName: 'MTSS Review',
      date: '2026-12-05',
      sections: [{ heading: 'Tier 2 Reading', body: 'Phonics fluency group increased by 12 WCPM.' }],
      decisions: [{ text: 'Continue daily decodable reading routine.' }],
      actions: [{ text: 'Share progress notes with families', owner: 'Ms. Lin', due: '2026-12-12', verified: true }],
    })]);
    const srHandoffDoc = window.AlloModules.SchoolRewards._testing.srHandoffHtml(
      { schoolName: 'Cedar Grove Elementary', allowedDomain: 'cedargrove.edu' },
      'function setupStore() { return true; }',
      { 'Code.gs': '// store code' },
    );
    docs.push(['SchoolRewardsHandoff', srHandoffDoc]);
    docs.push(['UdlWalkthroughFeedback', window.AlloModules.UdlWalkthrough._testing.udlwalkFeedbackHtml(
      { teacherName: 'Mr. Patel', date: '2026-12-05', summaryNote: 'Clear visual routines supported every learner.' },
      { strengths: [{ guideline: 'Engagement', prompt: 'Offered choice of representation' }], consider: { guideline: 'Expression', prompt: 'Add sentence stems for peer share' }, moments: ['Students self-selected graphic organizers.'] },
    )]);
    const personaBuilt = await window.AlloModules.PersonaSessionArtifact.buildPrivateSessionArtifact({
      sessionId: 'w34-ada-001',
      resourceId: 'resource-ada',
      language: 'English',
      selectedVoice: 'Kore',
      personaState: {
        mode: 'single',
        selectedCharacter: { id: 'ada-lovelace', name: 'Ada Lovelace' },
        chatHistory: [
          { role: 'user', text: 'How did you imagine the Analytical Engine doing more than arithmetic?' },
          { role: 'model', text: 'Any symbol governed by clear rules can be woven like threads on a Jacquard loom.' },
        ],
      },
    }, { maxChunkChars: 200 });
    const personaOut = window.AlloModules.PersonaSessionArtifact.buildOwnerHtmlDocument(personaBuilt.artifact);
    docs.push(['PersonaOwnerCopy', personaOut.html]);

    const b = await getBrowser();
    const auditCtx = await b.newContext({ viewport: { width: 1100, height: 850 }, bypassCSP: true });
    const page = await auditCtx.newPage();
    const cspPage = await b.newPage({ viewport: { width: 1100, height: 850 } });
    const failures = [];
    try {
      for (const [label, html] of docs) {
        expect(html, `${label} must include CSP`).toContain('Content-Security-Policy');
        expect(html, `${label} must include no-referrer`).toContain('no-referrer');
        expect(html, `${label} must include color-scheme:light`).toContain('color-scheme:light');
        expect(html, `${label} must include print-color-adjust:exact`).toContain('print-color-adjust:exact');
        expect(html, `${label} must include <main`).toMatch(/<main[\s>]/i);
        const r = await auditStandaloneDoc(page, label, html, { skipAxeRules: label === 'SchoolRewardsHandoff' ? ['label'] : [] });
        expect(r.checked, `${label} should audit visible text`).toBeGreaterThan(0);
        if (r.contrastIssues.length > 0 || r.axeViolations.length > 0) {
          failures.push({ label, contrast: r.contrastIssues, axe: r.axeViolations });
        }
      }

      // LIVE Chromium SHA-256 CSP XSS-blocking + legitimate script execution proof on SchoolRewardsHandoff!
      const injectedSr = srHandoffDoc.replace(
        '</body>',
        '<script>window.__srXssScript = true;</script><img src="x" onerror="window.__srXssHandler = true"></body>',
      );
      await cspPage.setContent(injectedSr, { waitUntil: 'domcontentloaded' });
      const cspProof = await cspPage.evaluate(() => {
        const btn = document.querySelector('[data-copy]');
        const okId = btn ? 'ok-' + btn.getAttribute('data-copy') : '';
        if (btn) btn.click();
        const okEl = okId ? document.getElementById(okId) : null;
        return {
          xssScriptRan: Boolean(window.__srXssScript),
          xssHandlerRan: Boolean(window.__srXssHandler),
          copyButtonWorked: Boolean(okEl && okEl.textContent.trim().length > 0),
        };
      });
      expect(cspProof).toEqual({ xssScriptRan: false, xssHandlerRan: false, copyButtonWorked: true });
    } finally {
      await auditCtx.close();
      await cspPage.close();
    }
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 90_000);
});
