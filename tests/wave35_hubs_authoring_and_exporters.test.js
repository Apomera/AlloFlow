// @vitest-environment jsdom
import { afterAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { learningDocument, learningHTML } from '../lesson_board_sharing.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(MODULES_DIR, 'react'));
const ReactDOM = require(resolve(MODULES_DIR, 'react-dom'));
const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
const TestUtils = require(resolve(MODULES_DIR, 'react-dom/test-utils'));
const { makeBoard } = require(resolve(process.cwd(), 'dev-tools/fixtures/lesson_board.cjs'));
const act = React.act || TestUtils.act;

window.React = React;
window.ReactDOM = ReactDOM;
globalThis.React = React;
globalThis.ReactDOM = ReactDOM;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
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
  'Briefcase', 'Building2', 'ClipboardCheck', 'UserCheck', 'School', 'BookMarked', 'Compass', 'ArrowUpRight'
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
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,th,td,input,select,textarea,div,code,kbd,dt,dd,output,small');
    for (const el of nodes) {
      if (el.closest('[hidden]') || el.classList.contains('sr-only') || el.classList.contains('lb-visually-hidden') || el.closest('[aria-hidden="true"]')) continue;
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
          <title>Wave 35 Live Chromium Audit</title>
          <style>${UTILITY_SHIM}</style>
          ${appStylesHtml}
          <style>
            ${extraCss}
            /* Override fixed fullscreen overlays into scrollable flow so all controls stay in viewport for measurement */
            #stage > * { position: static !important; inset: auto !important; height: auto !important; max-height: none !important; }
            #stage [class*="fixed"][class*="inset-0"] { position: static !important; inset: auto !important; max-height: none !important; }
            #stage .allo-reading-settings { position: static !important; max-height: none !important; }
            #stage .lb-overlay, #stage .lb-backdrop { position: static !important; inset: auto !important; }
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
        const result = await page.evaluate(async ({ html, theme, checkBrandPreview }) => {
          const rootEl = document.documentElement;
          rootEl.className = theme.htmlClass;
          document.body.className = theme.bodyClass;
          if (theme.readingTheme) rootEl.setAttribute('data-reading-theme', theme.readingTheme);
          else rootEl.removeAttribute('data-reading-theme');

          const stage = document.getElementById('stage');
          stage.innerHTML = html;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

          const contrast = window.auditAllVisibleText(stage);
          const axeRes = await window.axe.run(stage, {
            rules: {
              'color-contrast': { enabled: false },
              'region': { enabled: false },
              'page-has-heading-one': { enabled: false },
              'heading-order': { enabled: false },
              'landmark-one-main': { enabled: false },
              'aria-dialog-name': { enabled: false },
            },
          });
          const serious = axeRes.violations
            .filter((v) => v.impact === 'critical' || v.impact === 'serious')
            .map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 2).map((n) => n.html.slice(0, 120)) }));

          let brandPreviewBg = null;
          if (checkBrandPreview) {
            const previewHeader = stage.querySelector('[data-brand-preview="true"] [style*="background"]');
            if (previewHeader) brandPreviewBg = getComputedStyle(previewHeader).backgroundColor;
          }
          return { checked: contrast.checked, issues: contrast.issues, serious, brandPreviewBg };
        }, { html: view.html, theme, checkBrandPreview: Boolean(view.checkBrandPreview) });

        if (result.checked === 0) {
          failures.push({ view: view.name, theme: theme.name, kind: 'empty', detail: 'checked 0 visible text nodes' });
        }
        if (result.issues.length > 0) {
          failures.push({ view: view.name, theme: theme.name, kind: 'contrast', issues: result.issues.slice(0, 6) });
        }
        if (result.serious.length > 0) {
          failures.push({ view: view.name, theme: theme.name, kind: 'axe', serious: result.serious });
        }
        if (view.checkBrandPreview && theme.name === 'light') {
          view._lightPreviewBg = result.brandPreviewBg;
        }
        if (view.checkBrandPreview && view._lightPreviewBg && result.brandPreviewBg !== view._lightPreviewBg) {
          failures.push({
            view: view.name,
            theme: theme.name,
            kind: 'brand-preview-drift',
            detail: `Expected brand preview bg ${view._lightPreviewBg}, got ${result.brandPreviewBg}`,
          });
        }
      }
    }

    return { totalAudits, failures };
  } finally {
    await page.close();
  }
}

describe('Wave 35A — Lane A Modals, Language/Font Pickers, QuickStart, Brand & Admin Hubs (Live Chromium 7-Theme Audit)', () => {
  it('renders all 6 Lane A deliverables (8 surfaces) with zero WCAG AA contrast or axe failures across 7 themes and preserves brand preview', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.UIModalsModule), 'ui_modals_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.UILanguageSelector), 'ui_language_selector_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.UIFontLibrary), 'ui_font_library_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.QuickStartWizard), 'quickstart_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.BrandProfile), 'brand_profile_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.BrandProfileEditor), 'brand_profile_editor_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.AdminHub?.AdminHubPanel), 'admin_hub_module.js');

    const { RoleSelectionModal, StudentEntryModal, StudentWelcomeModal, UILanguageSelector, QuickStartWizard, BrandProfileEditor, AdminHub } = window.AlloModules;

    const roleHtml = renderToMarkup(RoleSelectionModal, {
      onSelect: () => {},
      onGateRequired: () => {},
      onStartVoiceAccess: () => {},
    });
    const entryHtml = renderToMarkup(StudentEntryModal, {
      isOpen: true,
      onClose: () => {},
      onConfirm: () => {},
    });
    const welcomeHtml = renderToMarkup(StudentWelcomeModal, {
      isOpen: true,
      onClose: () => {},
      onUpload: () => {},
    });
    const langHtml = renderToMarkup(UILanguageSelector, { compact: false }, (host) => {
      const btn = host.querySelector('button[aria-haspopup]');
      if (btn) btn.click();
    });

    // Render live UIFontLibrary Reading Settings panel via __alloOpenReadingSettings()
    window.__alloReadingSettings = {
      get: () => ({ font: 'inter', textScale: 1, lineSpacing: 1.5, letterSpacing: 0, readingTheme: 'default', bionic: false, reduceMotion: false }),
      set: () => {},
      reset: () => {},
      subscribe: () => () => {},
    };
    const triggerBtn = document.createElement('button');
    triggerBtn.textContent = 'Aa';
    document.body.appendChild(triggerBtn);
    if (typeof window.__alloOpenReadingSettings === 'function') {
      window.__alloOpenReadingSettings(triggerBtn);
    }
    const rsPanel = document.querySelector('.allo-reading-settings');
    expect(rsPanel, 'Reading settings panel should open').toBeTruthy();
    const rsHtml = rsPanel.outerHTML;
    if (typeof window.__alloCloseReadingSettings === 'function') window.__alloCloseReadingSettings();
    triggerBtn.remove();

    const quickStartHtml = renderToMarkup(QuickStartWizard, {
      isOpen: true,
      onClose: () => {},
      onComplete: () => {},
      canContinueGuided: true,
      onUpload: () => {},
      onLookupStandards: () => {},
      onCallGemini: async () => '',
      addToast: () => {},
    });

    const brandHtml = renderToMarkup(BrandProfileEditor, {
      onClose: () => {},
      t: realT,
    });

    const adminHubHtml = renderToMarkup(AdminHub.AdminHubPanel, {
      onClose: () => {},
      t: realT,
      openTool: () => {},
      addToast: () => {},
      onOpenSchoolRewards: () => {},
    });

    const extraCss = collectInjectedCss([
      'allo-ui-modal-a11y-css',
      'allo-ui-language-selector-a11y-css',
      'alloflow-ui-font-library-css',
      'allo-reading-settings-css',
      'allo-quickstart-a11y-css',
      'allo-brand-profile-editor-a11y-css',
      'allo-admin-hub-a11y-css',
    ]);
    expect(extraCss.length).toBeGreaterThan(2000);

    const views = [
      { name: 'RoleSelectionModal', html: roleHtml },
      { name: 'StudentEntryModal', html: entryHtml },
      { name: 'StudentWelcomeModal', html: welcomeHtml },
      { name: 'UILanguageSelector', html: langHtml },
      { name: 'UIFontLibrary_ReadingSettings', html: rsHtml },
      { name: 'QuickStartWizard', html: quickStartHtml },
      { name: 'BrandProfileEditor', html: brandHtml, checkBrandPreview: true },
      { name: 'AdminHubPanel', html: adminHubHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(56);
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 180_000);
});

describe('Wave 35B — Lane B Authoring & Accessibility Tools (Live Chromium 7-Theme Audit)', () => {
  it('renders AltText, ImageAssetEditor, LargeFileTranscriptionModal, and LessonBoard with zero contrast or axe failures across 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.AltTextModule), 'alt_text_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ImageAssetEditorModule), 'image_asset_editor_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.LargeFileModule), 'large_file_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.LessonBoardModule), 'lesson_board_module.js');

    const { ImageAltField, ClassroomImagePicker, ImageAssetEditor, LargeFileTranscriptionModal, LessonBoardSetup } = window.AlloModules;

    const altFieldHtml = renderToMarkup(ImageAltField, {
      id: 'w35-alt',
      value: 'Diagram showing water evaporating from a lake into clouds',
      onChange: () => {},
      source: 'teacher',
      decorative: false,
      onDecorativeChange: () => {},
      onRegenerate: () => {},
      label: 'Image alt text',
      t: realT,
    });
    const pickerHtml = renderToMarkup(ClassroomImagePicker, {
      initialQuery: 'water cycle',
      language: 'English',
      onChoose: () => {},
      t: realT,
    });

    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAE0lEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC';
    const editorHtml = renderToMarkup(ImageAssetEditor, {
      sourceDataUrl: tinyPng,
      initialSettings: { mode: 'crop', aspect: '16:9', zoom: 110, focalX: 50, focalY: 50 },
      onApply: () => {},
      onCancel: () => {},
      title: 'Frame classroom image',
      t: realT,
    });
    expect(editorHtml, 'ImageAssetEditor should render full framing editor, not error fallback').toContain('data-image-asset-editor="true"');

    const largeFileHtml = renderToMarkup(LargeFileTranscriptionModal, {
      isOpen: true,
      file: { name: 'biology-lecture-unit4.mp3', size: 32 * 1024 * 1024, type: 'audio/mpeg' },
      onClose: () => {},
      onConfirm: () => {},
      geminiAvailable: true,
      progress: 2,
      totalChunks: 4,
      status: 'Transcribing chunk 2 of 4',
      isProcessing: false,
      t: realT,
    });

    const lessonBoardHtml = renderToMarkup(LessonBoardSetup, {
      inputText: 'The water cycle moves water through evaporation, condensation, and precipitation.',
      language: 'English',
      user: { uid: 'w35-test' },
      appId: 'w35-app',
      onClose: () => {},
      t: realT,
    }, (host) => {
      const sampleBtn = host.querySelector('[data-board-sample]');
      if (sampleBtn) sampleBtn.click();
      const soloBtn = host.querySelector('[data-board-play-solo]');
      if (soloBtn) soloBtn.click();
    });
    expect(lessonBoardHtml, 'LessonBoard should render inside .lb container').toContain('class="lb lb-dialog"');

    // Grab ALL LessonBoard style tags injected by addBoardStyle (including the main 20KB .lb stylesheet)
    const lbStyles = Array.from(document.querySelectorAll('style[data-lesson-board-style]'))
      .map((el) => el.textContent || '')
      .join('\n');
    expect(lbStyles, 'Main 20KB LessonBoard .lb stylesheet must be injected').toContain('--allo-rt-bg');

    const extraCss = [
      collectInjectedCss([
        'allo-alt-text-a11y-css',
        'allo-image-asset-editor-a11y-css',
        'large-file-module-a11y',
      ]),
      lbStyles,
    ].join('\n');
    expect(extraCss.length).toBeGreaterThan(2000);

    const views = [
      { name: 'AltText_FieldAndPicker', html: `<div>${altFieldHtml}${pickerHtml}</div>` },
      { name: 'ImageAssetEditor', html: editorHtml },
      { name: 'LargeFileTranscriptionModal', html: largeFileHtml },
      { name: 'LessonBoardSolo', html: lessonBoardHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(28);
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 180_000);
});

describe('Wave 35C — Lane C Clean HTML Exporters, SHA-256 CSP XSS Proof & Monochrome Contrast (Live Chromium Audit)', () => {
  const openedDoms = [];
  afterAll(() => {
    while (openedDoms.length) {
      try { openedDoms.pop().window.close(); } catch (_) {}
    }
  });

  function mountPacketMaker(htmlFile) {
    const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
    const html = read(htmlFile);
    const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/' + htmlFile,
    });
    openedDoms.push(dom);
    const w = dom.window;
    const d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    const NodeBlob = globalThis.Blob;
    w.Blob = function MockBlob(parts, opts) {
      const normalized = Array.isArray(parts)
        ? parts.map((p) => (ArrayBuffer.isView(p) ? Buffer.from(p.buffer, p.byteOffset, p.byteLength) : p))
        : [];
      return new NodeBlob(normalized, opts);
    };
    if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto });
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    const downloads = [];
    const blobs = new Map();
    let dlSeq = 0;
    w.URL.createObjectURL = (blob) => {
      const u = `blob:https://packets.test/w35-${++dlSeq}`;
      blobs.set(u, blob);
      return u;
    };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {
      if (this.download && blobs.has(this.href)) {
        downloads.push({ name: this.download, blob: blobs.get(this.href) });
      }
    };
    for (const src of headScripts) {
      w.eval(read(src));
    }
    if (d.readyState === 'loading') {
      d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    }
    return { dom, w, d, downloads };
  }

  it('passes static security, SHA-256 CSP, monochrome, and live Chromium audits on all 9 generated HTML docs plus live CSP XSS-blocking proof', async () => {
    // 1. Real-byte static checks across all 6 Lane C exporter deliverables + standalone bundle
    const eeMod = readFileSync(resolve(process.cwd(), 'educator_evaluation_module.js'), 'utf8');
    const eeStandalone = readFileSync(resolve(process.cwd(), 'educator_evaluation_standalone.js'), 'utf8');
    const eeSrc = readFileSync(resolve(process.cwd(), 'educator_evaluation_source.jsx'), 'utf8');
    const formMatch = eeSrc.match(/const AE_PACKET_FORM_JS = (\[[\s\S]*?\]\.join\(''\));/);
    expect(formMatch).toBeTruthy();
    // eslint-disable-next-line no-new-func
    const formJs = new Function('return ' + formMatch[1])();
    const expectedSha = 'sha256-' + createHash('sha256').update(formJs, 'utf8').digest('base64');

    for (const [label, bytes] of [
      ['educator_evaluation_module.js', eeMod],
      ['educator_evaluation_standalone.js', eeStandalone],
    ]) {
      expect(bytes, label + ' must NOT contain script-src unsafe-inline').not.toContain("script-src 'unsafe-inline'");
      expect(bytes, label + ' must contain exact SHA-256 hash').toContain(expectedSha);
      expect(bytes, label + ' color-scheme:light').toContain('color-scheme:light');
      expect(bytes, label + ' print-color-adjust:exact').toContain('print-color-adjust:exact');
    }

    const lbMod = readFileSync(resolve(process.cwd(), 'lesson_board_module.js'), 'utf8');
    expect(lbMod).toContain('color-scheme:light');
    expect(lbMod).toContain('print-color-adjust:exact');

    for (const pktFile of ['packets-compile.js', 'packets-life-skills.js', 'packets-manipulatives.js', 'packets-stem-lab.js']) {
      const txt = readFileSync(resolve(process.cwd(), pktFile), 'utf8');
      expect(txt, pktFile + ' no-referrer').toContain('<meta name="referrer" content="no-referrer">');
      expect(txt, pktFile + ' color-scheme: light').toContain('color-scheme: light');
      expect(txt, pktFile + ' print-color-adjust: exact').toContain('print-color-adjust: exact');
      expect(txt, pktFile + ' zero #808080 text').not.toMatch(/color:\s*#808080/i);
    }

    // 2. Generate real Lesson Board learning summary HTML
    const board = makeBoard();
    const lbModel = learningDocument(board, {
      turn: 1,
      steps: {
        t0: { targetId: 'heater', phase: 'done', answers: { solo: { value: '1', correct: true } } },
      },
    }, { uid: 'solo', role: 'solo' }, { name: 'Jordan Rivera' });
    const lbHtml = learningHTML(lbModel);

    // 3. Generate all 3 real Educator Evaluation HTML exports by mounting EducatorEvaluationPanel and capturing Blob downloads
    loadModuleOnce(() => Boolean(window.AlloModules?.EducatorEvaluation?.EducatorEvaluationPanel), 'educator_evaluation_module.js');
    const capturedDownloads = [];
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    const origAnchorClick = HTMLAnchorElement.prototype.click;
    const blobMap = new Map();
    let seq = 0;
    URL.createObjectURL = (blob) => {
      const u = `blob:w35-ee-${++seq}`;
      blobMap.set(u, blob);
      return u;
    };
    URL.revokeObjectURL = () => {};
    HTMLAnchorElement.prototype.click = function () {
      if (this.download && blobMap.has(this.href)) {
        capturedDownloads.push({ name: this.download, blob: blobMap.get(this.href) });
      }
    };

    // Seed an educator evaluation workspace in localStorage with published walkthrough + observation + finalized ratings
    const seedWs = window.AlloModules.EducatorEvaluation._testing.aeNormalizeWorkspace({
      config: { organization: 'Pine Valley School District', academicYear: '2026-27', framework: 'pa_act13' },
      teachers: [{
        id: 't-w35',
        name: 'Jordan Rivera',
        code: 'T-01',
        assignment: 'Grade 7 Science',
        evaluator: 'Dr. Patel',
        educatorStatement: { text: 'Focused on inquiry-based lab discussions and multilingual scaffolds.' },
        ratings: { domains: { d1: 3, d2: 3, d3: 4, d4: 3 }, building: 85, teacher: 88, lea: 90 },
        annualRationales: { d1: 'Clear objectives', d2: 'Supportive climate', d3: 'Strong questioning', d4: 'Consistent family outreach' },
        finalizedAt: '2026-05-20T15:00:00.000Z',
        finalScore: 3.25,
      }],
      walkthroughs: [{
        id: 'w-1',
        teacherId: 't-w35',
        date: '2026-03-14',
        durationMin: 15,
        announced: 'unannounced',
        subject: 'Earth Science',
        evidence: 'Students used sentence frames to compare evaporation data.',
        interpretation: 'High participation across all lab tables.',
        componentTags: ['3b'],
        publishedAt: '2026-03-15T10:00:00.000Z',
      }],
      observations: [{
        id: 'o-1',
        teacherId: 't-w35',
        observedAt: '2026-04-02',
        evidence: 'Structured lab rotation with clear formative checks.',
        evidencePublishedAt: '2026-04-03T12:00:00.000Z',
        evaluatorSignedAt: '2026-04-10T12:00:00.000Z',
        ratings: { d1: 3, d2: 3, d3: 4, d4: 3 },
        rationales: { d3: 'Effective probing questions.' },
      }],
      spms: [],
      comments: [],
    });

    const eeHost = document.createElement('div');
    document.body.appendChild(eeHost);
    const eeRoot = ReactDOMClient.createRoot(eeHost);
    const readBlobText = (blob) => new Promise((res, rej) => {
      if (blob && typeof blob.text === 'function') { blob.text().then(res, rej); return; }
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result || ''));
      fr.onerror = rej;
      fr.readAsText(blob);
    });

    let growthHtml = '';
    let summaryHtml = '';
    let packetHtml = '';
    try {
      localStorage.setItem('allo_educator_evaluation_workspace_v1', JSON.stringify(seedWs));
      localStorage.setItem('allo_educator_evaluation_onboarding_v1', 'local');
      act(() => {
        eeRoot.render(React.createElement(window.AlloModules.EducatorEvaluation.EducatorEvaluationPanel, {
          onClose: () => {},
          t: realT,
        }));
      });
      const clickBtnByText = (re) => {
        const btns = Array.from(eeHost.querySelectorAll('button'));
        const found = btns.find((b) => re.test((b.textContent || '').trim()));
        if (found) act(() => { found.click(); });
        return Boolean(found);
      };
      // Switch to Audit & export tab (scan all tab buttons to be resilient to copy tweaks)
      const tabs = Array.from(eeHost.querySelectorAll('[role="tab"], .ae-tab'));
      for (const tab of tabs) {
        if (/audit|export|report/i.test((tab.textContent || '').trim())) {
          act(() => { tab.click(); });
          break;
        }
      }
      clickBtnByText(/growth snapshot/i);
      clickBtnByText(/workflow summary/i);
      clickBtnByText(/educator packet/i);

      if (capturedDownloads.length < 3) {
        for (const tab of tabs) {
          act(() => { tab.click(); });
          if (!capturedDownloads.some((d) => d.name.startsWith('growth-snapshot-'))) clickBtnByText(/growth snapshot/i);
          if (!capturedDownloads.some((d) => d.name.startsWith('evaluation-summary-'))) clickBtnByText(/workflow summary/i);
          if (!capturedDownloads.some((d) => d.name.startsWith('evaluation-packet-'))) clickBtnByText(/educator packet/i);
        }
      }

      for (const dl of capturedDownloads) {
        const txt = await readBlobText(dl.blob);
        if (dl.name.startsWith('growth-snapshot-')) growthHtml = txt;
        if (dl.name.startsWith('evaluation-summary-')) summaryHtml = txt;
        if (dl.name.startsWith('evaluation-packet-')) packetHtml = txt;
      }
    } finally {
      try { act(() => eeRoot.unmount()); } catch (_) {}
      eeHost.remove();
      localStorage.removeItem('allo_educator_evaluation_workspace_v1');
      localStorage.removeItem('allo_educator_evaluation_onboarding_v1');
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
      HTMLAnchorElement.prototype.click = origAnchorClick;
    }

    expect(growthHtml, 'Growth snapshot HTML exported').toContain('<!doctype html>');
    expect(summaryHtml, 'Evaluation workflow summary HTML exported').toContain('<!doctype html>');
    expect(packetHtml, 'Educator packet HTML exported').toContain('<!doctype html>');
    expect(packetHtml).toContain(expectedSha);
    expect(packetHtml).not.toContain("script-src 'unsafe-inline'");

    // 4. Generate all 5 real Packet HTML documents from the 4 clean packet makers
    const buildAndDownload = async (htmlFile, { clickSample = false, extraDownloadId = null } = {}) => {
      const m = mountPacketMaker(htmlFile);
      if (clickSample) {
        const sampleBtn = m.d.querySelector('#sample-list button');
        expect(sampleBtn, htmlFile + ' sample button').toBeTruthy();
        sampleBtn.click();
      }
      const next1 = m.d.getElementById('next-1');
      if (next1) next1.click();
      const next2 = m.d.getElementById('next-2');
      if (next2) next2.click();
      // Enable Teacher Answer Key + Self-Reflection if checkboxes exist
      for (const cbId of ['f-ws-key', 'f-ws-reflect']) {
        const cb = m.d.getElementById(cbId);
        if (cb && cb.type === 'checkbox') {
          cb.checked = true;
          cb.dispatchEvent(new m.w.Event('change', { bubbles: true }));
        }
      }
      const wsBtn = m.d.getElementById('download-worksheet');
      expect(wsBtn, htmlFile + ' #download-worksheet').toBeTruthy();
      wsBtn.click();
      const wsDl = m.downloads[m.downloads.length - 1];
      expect(wsDl, htmlFile + ' worksheet download').toBeTruthy();
      const wsHtml = await wsDl.blob.text();
      let extraHtml = '';
      if (extraDownloadId) {
        const extraBtn = m.d.getElementById(extraDownloadId);
        expect(extraBtn, htmlFile + ' #' + extraDownloadId).toBeTruthy();
        extraBtn.click();
        const extraDl = m.downloads[m.downloads.length - 1];
        expect(extraDl, htmlFile + ' extra download').toBeTruthy();
        extraHtml = await extraDl.blob.text();
      }
      return { wsHtml, extraHtml };
    };

    const { wsHtml: lsHtml } = await buildAndDownload('packets-life-skills.html');
    expect(lsHtml, 'Life Skills printable HTML').toContain('ws-key-note');

    const { wsHtml: manipHtml } = await buildAndDownload('packets-manipulatives.html');
    expect(manipHtml, 'Manipulatives printable HTML').toContain('ws-key-note');

    const { wsHtml: stemWsHtml, extraHtml: stemCerHtml } = await buildAndDownload('packets-stem-lab.html', { extraDownloadId: 'download-cer' });
    expect(stemWsHtml, 'STEM Lab printable HTML').toContain('ws-key-note');
    expect(stemCerHtml, 'STEM CER Lab Report HTML').toContain('cer-hint');

    const { wsHtml: compileHtml } = await buildAndDownload('packets-compile.html', { clickSample: true });
    expect(compileHtml, 'Compile printable HTML').toContain('<!doctype html>');

    // Strict monochrome check on all 5 packet printable HTML docs
    for (const [label, docHtml] of [
      ['packets-compile', compileHtml],
      ['packets-life-skills', lsHtml],
      ['packets-manipulatives', manipHtml],
      ['packets-stem-lab worksheet', stemWsHtml],
      ['packets-stem-lab CER', stemCerHtml],
    ]) {
      const styleM = docHtml.match(/<style>([\s\S]*?)<\/style>/i);
      expect(styleM, label + ' <style>').toBeTruthy();
      const hexes = (styleM[1].match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
      for (const h of hexes) {
        expect(['#000000', '#ffffff', '#808080'], `${label} disallowed hex ${h}`).toContain(h);
      }
      expect(docHtml, label + ' no-referrer').toContain('<meta name="referrer" content="no-referrer">');
    }

    // 5. Live Chromium contrast, axe, and landmark audit on ALL 9 generated standalone HTML documents
    const docs = [
      { name: 'lesson_board_learning_html', html: lbHtml, expectFooterOutsideMain: true },
      { name: 'educator_eval_growth_snapshot', html: growthHtml },
      { name: 'educator_eval_workflow_summary', html: summaryHtml },
      { name: 'educator_eval_packet', html: packetHtml },
      { name: 'packets_compile_html', html: compileHtml },
      { name: 'packets_life_skills_html', html: lsHtml },
      { name: 'packets_manipulatives_html', html: manipHtml },
      { name: 'packets_stem_lab_worksheet_html', html: stemWsHtml },
      { name: 'packets_stem_lab_cer_html', html: stemCerHtml },
    ];

    const b = await getBrowser();
    const auditCtx = await b.newContext({ bypassCSP: true, viewport: { width: 1280, height: 900 } });
    const docFailures = [];
    try {
      const page = await auditCtx.newPage();
      for (const doc of docs) {
        await page.setContent(doc.html, { waitUntil: 'load' });
        await page.addScriptTag({ content: axe.source });
        await page.addScriptTag({ content: CONTRAST_HELPER_SOURCE });
        const res = await page.evaluate(async ({ expectFooterOutsideMain }) => {
          const contrast = window.auditAllVisibleText(document.body);
          const axeRes = await window.axe.run(document, {
            rules: { 'color-contrast': { enabled: false } },
          });
          const serious = axeRes.violations
            .filter((v) => v.impact === 'critical' || v.impact === 'serious')
            .map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 2).map((n) => n.html.slice(0, 120)) }));
          const hasMain = Boolean(document.querySelector('main'));
          const hasNoReferrer = Boolean(document.querySelector('meta[name="referrer"][content="no-referrer"]'));
          const footerOutsideMain = expectFooterOutsideMain
            ? Boolean(document.querySelector('body > footer') && !document.querySelector('main footer'))
            : true;
          return { checked: contrast.checked, issues: contrast.issues, serious, hasMain, hasNoReferrer, footerOutsideMain };
        }, { expectFooterOutsideMain: Boolean(doc.expectFooterOutsideMain) });

        if (res.checked === 0) docFailures.push({ doc: doc.name, kind: 'empty' });
        if (!res.hasMain) docFailures.push({ doc: doc.name, kind: 'missing-main' });
        if (!res.hasNoReferrer) docFailures.push({ doc: doc.name, kind: 'missing-no-referrer' });
        if (!res.footerOutsideMain) docFailures.push({ doc: doc.name, kind: 'footer-inside-main' });
        if (res.issues.length > 0) docFailures.push({ doc: doc.name, kind: 'contrast', issues: res.issues.slice(0, 6) });
        if (res.serious.length > 0) docFailures.push({ doc: doc.name, kind: 'axe', serious: res.serious });
      }
      await page.close();
    } finally {
      await auditCtx.close();
    }
    expect(docFailures, JSON.stringify(docFailures, null, 2)).toEqual([]);

    // 6. Live Chromium STRICT CSP (bypassCSP: false) XSS-blocking proof on Educator Evaluation Packet
    const strictCtx = await b.newContext({ bypassCSP: false, viewport: { width: 1280, height: 900 } });
    try {
      const strictPage = await strictCtx.newPage();
      const cspViolations = [];
      strictPage.on('console', (msg) => {
        if (/Content Security Policy|Refused to execute inline script/i.test(msg.text())) {
          cspViolations.push(msg.text());
        }
      });
      // Inject an unauthorized XSS script tag right before </body>
      const tamperedPacket = packetHtml.replace('</body>', '<script>window.__wave35XssExecuted = true;</script></body>');
      await strictPage.setContent(tamperedPacket, { waitUntil: 'load' });
      // Click #ae-send with no statement/acknowledgement to prove the legitimate SHA-256-pinned script STILL runs!
      await strictPage.click('#ae-send');
      const cspOutcome = await strictPage.evaluate(() => ({
        xssExecuted: window.__wave35XssExecuted === true,
        statusText: (document.getElementById('ae-status') || {}).textContent || '',
      }));
      expect(cspOutcome.xssExecuted, 'Unauthorized inline script MUST be blocked by SHA-256 CSP').toBe(false);
      expect(cspOutcome.statusText).toContain('Add a statement, a reflection, or choose at least one record acknowledgement first.');
      expect(cspViolations.length, 'Chromium should log a CSP violation for the injected XSS script').toBeGreaterThan(0);
      await strictPage.close();
    } finally {
      await strictCtx.close();
    }
  }, 180_000);
});
