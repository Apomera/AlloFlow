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
  'FileCheck', 'FileCode', 'GraduationCap', 'Accessibility', 'Library', 'Clapperboard', 'Film', 'PlayCircle', 'Subtitles',
  'AlignJustify', 'Ear', 'MessageCircleQuestion', 'ScanLine', 'ScanSearch', 'Wrench', 'HardDrive', 'Database', 'Activity'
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
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,th,td,input,select,textarea,div,code,kbd,dt,dd');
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
  [data-reading-theme="warm"] body,[data-reading-theme="dim"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dark"] body{background:#0f172a;color:#f8fafc;}
  [data-reading-theme="highContrast"] body{background:#000000;color:#ffff00;}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
  .hidden{display:none;}
  .relative{position:relative;}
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
  .bg-black{background-color:#000000;} .bg-black\\/80{background-color:rgba(0,0,0,.8);} .bg-black\\/60{background-color:rgba(0,0,0,.6);} .bg-black\\/25{background-color:rgba(0,0,0,.25);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-600{background-color:#475569;} .bg-slate-700{background-color:#334155;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;} .bg-slate-950{background-color:#020617;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-800{background-color:#3730a3;} .bg-indigo-900{background-color:#312e81;} .bg-indigo-950{background-color:#1e1b4b;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-600{background-color:#059669;} .bg-emerald-700{background-color:#047857;} .bg-emerald-800{background-color:#065f46;}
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
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-600{background-color:#7c3aed;} .bg-violet-700{background-color:#6d28d9;} .bg-violet-800{background-color:#5b21b6;} .bg-violet-900{background-color:#4c1d95;}
  .from-purple-900{background-color:#312e81;} .from-indigo-600{background-color:#4f46e5;} .from-indigo-700{background-color:#4338ca;} .from-violet-600{background-color:#7c3aed;} .from-violet-700{background-color:#6d28d9;} .from-teal-600{background-color:#0d9488;} .from-green-700{background-color:#15803d;} .from-green-800{background-color:#166534;} .from-emerald-700{background-color:#047857;} .from-emerald-800{background-color:#065f46;}
  .text-white{color:#ffffff;} .text-black{color:#000000;} .text-slate-950{color:#020617;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#64748b;} .text-slate-300{color:#cbd5e1;} .text-slate-200{color:#e2e8f0;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;} .text-indigo-100{color:#e0e7ff;}
  .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;} .text-green-900{color:#14532d;} .text-green-800{color:#166534;} .text-green-700{color:#15803d;}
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

async function auditViewAcrossThemes(page, label, cssText, markup, extraCheck) {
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

    expect(res.checked, `${label} [${theme.name}] should inspect visible text`).toBeGreaterThan(1);
    expect(res.issues, `${label} [${theme.name}] contrast failures: ${JSON.stringify(res.issues)}`).toEqual([]);
    expect(res.axeViolations, `${label} [${theme.name}] axe violations: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
    if (typeof extraCheck === 'function') {
      await extraCheck(page, theme);
    }
  }
}

describe('Wave 33: Chrome Surfaces, Session Docks & Clean HTML Exporters Audit', () => {
  it('Wave 33A: all 7 Lane A chrome, nav, FAB & student/TTS views pass >=4.5:1 contrast & 0 axe violations across all 7 themes (49 live audits)', async () => {
    loadModuleOnce(() => window.AlloModules?.GlobalLevelUpModal, 'view_global_level_up_module.js');
    loadModuleOnce(() => window.AlloModules?.KokoroOfferModal, 'view_kokoro_offer_modal_module.js');
    loadModuleOnce(() => window.AlloModules?.UDLGuideButton, 'view_udl_guide_button_module.js');
    loadModuleOnce(() => window.AlloModules?.SidebarTabsNav, 'view_sidebar_tabs_nav_module.js');
    loadModuleOnce(() => window.AlloModules?.TeacherHistoryTab, 'view_teacher_history_tab_module.js');
    loadModuleOnce(() => window.AlloModules?.ClozeInteractionPanel, 'view_cloze_interaction_panel_module.js');
    loadModuleOnce(() => window.AlloModules?.FabStack, 'view_fab_stack_module.js');

    const { GlobalLevelUpModal } = window.AlloModules.GlobalLevelUpModal;
    const { KokoroOfferModal } = window.AlloModules.KokoroOfferModal;
    const { UDLGuideButton } = window.AlloModules.UDLGuideButton;
    const { SidebarTabsNav } = window.AlloModules.SidebarTabsNav;
    const { TeacherHistoryTab } = window.AlloModules.TeacherHistoryTab;
    const { ClozeInteractionPanel } = window.AlloModules.ClozeInteractionPanel;
    const { FabStack } = window.AlloModules.FabStack;

    const levelUpMarkup = renderToMarkup(GlobalLevelUpModal, {
      AnimatedNumber: ({ value }) => React.createElement('span', null, String(value)),
      ConfettiExplosion: () => null,
      adventureState: { level: 4, xp: 460 },
      handleSetShowGlobalLevelUpToFalse: () => {},
      t: realT,
    });

    const kokoroMarkup = renderToMarkup(KokoroOfferModal, {
      setShowKokoroOfferModal: () => {},
      setSelectedVoice: () => {},
      addToast: () => {},
    });

    const udlGuideClosed = renderToMarkup(UDLGuideButton, {
      handleToggleShowUDLGuide: () => {},
      showUDLGuide: false,
      t: realT,
      subtitle: 'Practical UDL scaffolds and tips',
    });
    const udlGuideOpen = renderToMarkup(UDLGuideButton, {
      handleToggleShowUDLGuide: () => {},
      showUDLGuide: true,
      t: realT,
      subtitle: 'Practical UDL scaffolds and tips',
    });

    const sidebarTabsMarkup = renderToMarkup(SidebarTabsNav, {
      activeSidebarTab: 'create',
      handleSetActiveSidebarTabToCreate: () => {},
      isHistoryPulsing: true,
      isTeacherMode: true,
      setActiveSidebarTab: () => {},
      setIsHistoryPulsing: () => {},
      t: realT,
    });

    const teacherHistoryMarkup = renderToMarkup(TeacherHistoryTab, {
      handleApplyRosterGroup: () => {},
      hasSourceOrAnalysis: true,
      rosterKey: {
        groups: [
          { id: 'g1', name: 'Red Foxes', grade: '5th Grade', language: 'Spanish', supports: ['visuals'] },
          { id: 'g2', name: 'Blue Owls', grade: '6th Grade', language: 'English', supports: ['glossary'] },
        ],
        students: [
          { id: 's1', name: 'Mina', groupId: 'g1' },
          { id: 's2', name: 'Devon', groupId: 'g2' },
        ],
      },
      setIsRosterKeyOpen: () => {},
      onDifferentiateByGroup: () => {},
      onQuickAddGroup: () => {},
      defaultGrade: '5th Grade',
      defaultLanguage: 'English',
      gradeOptions: ['4th Grade', '5th Grade', '6th Grade'],
      languageOptions: ['English', 'Spanish'],
      t: realT,
    });

    const clozeMarkup = renderToMarkup(ClozeInteractionPanel, {
      activeView: 'leveled',
      handleBankMouseDown: () => {},
      handleSetInteractionModeToRead: () => {},
      interactionMode: 'cloze',
      latestGlossary: {
        data: [
          { term: 'watershed', definition: 'Land area draining into a river.' },
          { term: 'runoff', definition: 'Rainwater flowing across land.' },
          { term: 'aquifer', definition: 'Underground water-bearing rock.' },
        ],
      },
      leveledTextLanguage: 'English',
      playSound: () => {},
      activityScope: 'watershed-demo',
      setClozeCompletedSet: () => {},
      setClozeInstanceSet: () => {},
      t: realT,
      wordBankPosition: { x: 24, y: 24 },
      wordBankRef: { current: null },
      completedBlankCount: 1,
    });

    const fabMarkup = renderToMarkup(FabStack, {
      activeView: 'leveled',
      addToast: () => {},
      focusMode: false,
      generatedContent: { type: 'simplified', title: 'Watershed Reading', data: 'Water travels downhill into streams.' },
      handleSetIsSyntaxGameToTrue: () => {},
      handleSetShowStudyTimerModalToTrue: () => {},
      handleToggleFocusMode: () => {},
      handleToggleIsFabExpanded: () => {},
      handleToggleReadingRuler: () => {},
      handleToggleShowSocraticChat: () => {},
      handleToggleVisualSupports: () => {},
      interactionMode: 'read',
      isCompareMode: false,
      isDictationMode: false,
      dictationStatus: 'idle',
      isFabExpanded: true,
      isFluencyMode: false,
      isLineFocusMode: true,
      isStudyTimerRunning: false,
      isTeacherMode: false,
      readingRuler: true,
      runTour: () => {},
      setFocusedParagraphIndex: () => {},
      setInteractionMode: () => {},
      setIsCompareMode: () => {},
      setIsDictationMode: () => {},
      setIsFluencyMode: () => {},
      setIsLineFocusMode: () => {},
      setRevisionData: () => {},
      setSelectionMenu: () => {},
      showSocraticChat: false,
      showVisualSupports: false,
      stopPlayback: () => {},
      studentProjectSettings: { showTimer: true, showSocratic: true },
      t: realT,
    });

    const injectedCss = Array.from(document.head.querySelectorAll('style'))
      .map(s => s.textContent || '')
      .join('\n');

    expect(injectedCss).toContain('[data-global-level-up="true"]');
    expect(injectedCss).toContain('[data-kokoro-offer-modal="true"]');
    expect(injectedCss).toContain('[data-udl-guide-button="true"]');
    expect(injectedCss).toContain('[data-sidebar-tabs-nav="true"]');
    expect(injectedCss).toContain('#ui-roster-strip');
    expect(injectedCss).toContain('[data-cloze-interaction-panel="true"]');
    expect(fabMarkup).toContain('alloflow-student-tools-panel');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 900 } });
    try {
      await auditViewAcrossThemes(page, 'GlobalLevelUpModal', injectedCss, levelUpMarkup);
      await auditViewAcrossThemes(page, 'KokoroOfferModal', injectedCss, kokoroMarkup);
      await auditViewAcrossThemes(page, 'UDLGuideButton (closed)', injectedCss, `${udlGuideClosed}<div id="udl-guide-panel" hidden></div>`);
      await auditViewAcrossThemes(page, 'UDLGuideButton (open)', injectedCss, `${udlGuideOpen}<div id="udl-guide-panel" role="region" aria-label="UDL guide panel"></div>`);
      await auditViewAcrossThemes(
        page,
        'SidebarTabsNav',
        injectedCss,
        `${sidebarTabsMarkup}<div id="sidebar-create-panel" role="tabpanel" aria-labelledby="tab-create"></div><div id="sidebar-history-panel" role="tabpanel" aria-labelledby="tab-history" hidden></div>`,
      );
      await auditViewAcrossThemes(page, 'TeacherHistoryTab', injectedCss, teacherHistoryMarkup);
      await auditViewAcrossThemes(page, 'ClozeInteractionPanel', injectedCss, clozeMarkup);
      await auditViewAcrossThemes(page, 'FabStack', injectedCss, fabMarkup);
    } finally {
      await page.close();
    }
  }, 90_000);

  it('Wave 33B: all 5 Lane B modules (8 view surfaces) pass >=4.5:1 contrast, QR quiet-zone preservation & 0 axe violations across all 7 themes (56 live audits)', async () => {
    loadModuleOnce(() => window.AlloModules?.LessonPlanView, 'view_lesson_plan_module.js');
    loadModuleOnce(() => window.AlloModules?.CanvasRecoveryDialogView, 'view_canvas_recovery_dialog_module.js');
    loadModuleOnce(() => window.AlloModules?.AiBackendSettingsView, 'view_cold_path_surfaces_module.js');
    loadModuleOnce(() => window.AlloModules?.LiveSessionDockView, 'view_live_session_dock_module.js');
    loadModuleOnce(() => window.AlloModules?.HomeworkQrDialogView, 'view_share_session_surfaces_module.js');

    const LessonPlanView = window.AlloModules.LessonPlanView;
    const CanvasRecoveryDialogView = window.AlloModules.CanvasRecoveryDialogView;
    const AiBackendSettingsView = window.AlloModules.AiBackendSettingsView;
    const LmsAuditBannerView = window.AlloModules.LmsAuditBannerView;
    const ReadThisPagePanelView = window.AlloModules.ReadThisPagePanelView;
    const LiveSessionDockView = window.AlloModules.LiveSessionDockView;
    const HomeworkQrDialogView = window.AlloModules.HomeworkQrDialogView;
    const ClassMailboxSetupView = window.AlloModules.ClassMailboxSetupView;

    const lessonPlanMarkup = renderToMarkup(LessonPlanView, {
      generatedContent: {
        id: 'lp-33',
        type: 'lesson-plan',
        title: 'Watershed Systems Lesson Plan',
        config: { sourceTopic: 'Watershed Systems', gradeLevel: '5th Grade' },
        data: {
          essentialQuestion: 'How do human choices shape local watershed quality?',
          objectives: ['Trace rainfall paths from hills to rivers', 'Propose two runoff filters'],
          successCriteria: ['I can label tributaries on a map', 'I can explain permeable vs impermeable ground'],
          materialsNeeded: ['Watershed trays', 'Spray bottles'],
          hook: 'Pour water over a crumpled paper ridge to watch streams form.',
          directInstruction: 'Model watershed boundaries using local river data.',
          guidedPractice: 'Groups test gravel vs clay surfaces.',
          independentPractice: 'Write a 3-sentence watershed action plan.',
          closure: 'Share one way schoolyards can reduce runoff.',
        },
      },
      isTeacherMode: true,
      isEditing: false,
      history: [],
      t: realT,
    });

    const recoveryMarkup = renderToMarkup(CanvasRecoveryDialogView, {
      ALLO_WORKSPACE_RECOVERY: {
        MAX_SNAPSHOTS: 6,
        retentionStatus: () => ({ days: 30, expiresSoon: false, label: '30 days remaining' }),
        totalBytes: () => 184320,
      },
      RefreshCw: window.RefreshCw,
      _alloFormatWorkspaceBytes: (b) => `${Math.round((Number(b) || 0) / 1024)} KB`,
      alloModelStatus: { kokoro: { cached: false }, whisper: { cached: false } },
      canvasRecoveryDialogMode: 'manager',
      canvasRecoveryStore: {
        snapshots: [
          { id: 'snap-1', label: 'Period 2 Watershed Unit', savedAt: '2026-12-05T14:20:00Z', resourceCount: 5, bytes: 184320, pinned: true },
        ],
      },
      canvasRecoveryVaultState: { protected: false, unlocked: false },
      closeCanvasRecoveryDialog: () => {},
      storageManagerInventory: { managed: [], deviceNamespaces: [] },
      pdfRemediationCacheEntries: [],
      t: realT,
    });

    const aiSettingsMarkup = renderToMarkup(AiBackendSettingsView, {
      GEMINI_MODELS: [{ id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' }],
      Settings: window.Settings,
      X: window.X,
      _isCanvasEnv: false,
      openCanvasRecoveryManager: () => {},
      setShowAIBackendModal: () => {},
      t: realT,
    });

    const lmsBannerMarkup = renderToMarkup(LmsAuditBannerView, {
      addToast: () => {},
      isPdfDocumentIntakeCurrent: () => true,
      lmsAuditFetchControllerRef: { current: null },
      lmsAuditUrls: ['https://school.example.org/files/watershed_handout.pdf'],
      setGenerationStep: () => {},
      setIsExtracting: () => {},
      setLmsAuditUrls: () => {},
      setPdfAuditResult: () => {},
      setPendingPdfBase64: () => {},
      setPendingPdfFile: () => {},
      startNewPdfAudit: () => {},
      t: realT,
    });

    const readPageMarkup = renderToMarkup(ReadThisPagePanelView, {
      Ear: window.Ear,
      _readThisPageItemAt: () => {},
      closeReadThisPage: () => {},
      focusNarrationEnabled: true,
      getReadableContent: () => [
        { type: 'heading', text: 'Watershed Basics' },
        { type: 'text', text: 'Every stream carries rain toward a shared river basin.' },
        { type: 'term', text: 'Permeable soil lets rainwater soak underground.' },
      ],
      readAllReadThisPage: () => {},
      rtpCurrentIndex: 0,
      rtpPanelRef: { current: null },
      rtpPlaybackState: 'idle',
      setFocusNarrationEnabled: () => {},
      stopReadThisPage: () => {},
      t: realT,
      theme: 'light',
    });

    const liveDockMarkup = renderToMarkup(LiveSessionDockView, {
      ALLOHAVEN_CLASSROOM_REWARD_REASONS: [{ id: 'kindness', label: 'Kindness', icon: '✨' }],
      ALLOHAVEN_RECOGNITION_CAPS: [10, 25, 50],
      CLASS_GOAL_TEMPLATES: [{ id: 'focus', label: 'Quiet Focus', target: 5 }],
      LIVE_SIGNAL_FRESH_MS: 60000,
      TEACHER_ONLY_TYPES: new Set(['lesson-plan']),
      _alloMbBridgeActive: () => false,
      _alloStudentSafeResources: (list) => list || [],
      activeSessionCode: 'WS-4821',
      activeSignals: [],
      activeView: 'leveled',
      addToast: () => {},
      broadcastInteractiveOrganizer: () => {},
      checklistMarks: {},
      classGoalDraft: { label: 'Quiet Focus', templateId: 'focus', tokens: 5, allowance: 1, mode: 'class', team: 'class', trackedMetric: 'none', trackedThreshold: 1 },
      classifyLiveRosterPresence: () => ({ status: 'active', label: 'Active now' }),
      clearSignal: () => {},
      dockCardStyle: { padding: '0.5rem 0.7rem', borderRadius: 10, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', textAlign: 'left' },
      dockGroupLabel: { fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#475569' },
      dockNow: Date.now(),
      evaluateClassGoalProgress: () => ({ current: 2, target: 5, pct: 40, met: false }),
      formatTime: () => '05:00',
      generatedContent: { id: 'r1', type: 'simplified', title: 'Watershed Reading' },
      getAlloHavenSessionRecognitionTokens: () => [],
      getDefaultTitle: (type) => String(type || 'Resource'),
      getFilteredHistory: () => [{ id: 'r1', type: 'simplified', title: 'Watershed Reading' }],
      getIconForType: () => null,
      getWordSoundsPortableAudioCoverage: () => ({ ready: 0, total: 0 }),
      handleAwardClassGoal: () => {},
      handleAwardIndependentGoal: () => {},
      handleRecognizeStudent: () => {},
      handleRecognizeStudents: () => {},
      handleRestoreView: () => {},
      handleSetGroupResource: () => {},
      handleSetIsZenModeToTrue: () => {},
      handleSetShowGroupModalToTrue: () => {},
      handleSetShowStudyTimerModalToTrue: () => {},
      handleSetStudentResource: () => {},
      handleSetStudentsResource: () => {},
      handleUpdateHavenRecognitionConfig: () => {},
      havenRecognitionConfig: { enabled: true, maxPerStudent: 25, reasons: ['kindness'] },
      havenRewardAmount: 5,
      havenRewardReasonId: 'kindness',
      havenRewardDraftsRef: { current: {} },
      history: [{ id: 'r1', type: 'simplified', title: 'Watershed Reading' }],
      liveActivitySnapshots: {},
      normalizeClassGoal: (g) => g,
      normalizeClassGoals: (g) => g || [],
      normalizeLiveOrganizerProgress: () => null,
      recentHavenRecognition: [],
      resolveClassGoalTeamUids: () => ['stu-1', 'stu-2'],
      resolveLiveStudentResourceTarget: () => ({ id: 'r1', label: 'Watershed Reading', source: 'class' }),
      resolveWordSoundsAudioDeliveryState: () => ({ status: 'ready', label: 'Audio ready' }),
      retryInteractiveOrganizerStudents: () => {},
      retryMailboxImagesForStudent: () => {},
      rosterEntries: [
        { uid: 'stu-1', name: 'Mina R.', groupName: 'Red Foxes', lastSeen: Date.now(), online: true },
        { uid: 'stu-2', name: 'Devon K.', groupName: 'Blue Owls', lastSeen: Date.now(), online: true },
      ],
      rosterKey: { groups: [{ id: 'g1', name: 'Red Foxes' }], students: [] },
      sessionData: { mode: 'synced', title: 'Watershed Live', participants: { 'stu-1': { name: 'Mina R.' } } },
      setActiveView: () => {},
      setChecklistMarks: () => {},
      setClassGoalDraft: () => {},
      setHavenRewardAmount: () => {},
      setHavenRewardReasonId: () => {},
      setIsWordSoundsMode: () => {},
      setLivePollPreset: () => {},
      setLiveSessionQaEnabled: () => {},
      setOpenChecklistGoalId: () => {},
      setPictionaryInitialMode: () => {},
      setPictionaryPreparedInteraction: () => {},
      setRosterKey: () => {},
      setShowHavenRewardAudit: () => {},
      setShowLiveDock: () => {},
      setShowLivePollingPanel: () => {},
      setShowPictionaryHost: () => {},
      setShowSessionModal: () => {},
      setWordSoundsAutoReview: () => {},
      signalMeta: () => ({ label: 'Need help', badge: '!' }),
      studyTimeLeft: 300,
      t: realT,
      toggleSessionMode: () => {},
      units: [],
      requestEndLiveSession: () => {},
    });

    const sampleQrSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" width="168" height="168"><rect width="21" height="21" fill="#ffffff"/><rect x="2" y="2" width="5" height="5" fill="#000000"/><rect x="14" y="2" width="5" height="5" fill="#000000"/><rect x="2" y="14" width="5" height="5" fill="#000000"/></svg>';
    const homeworkQrMarkup = renderToMarkup(HomeworkQrDialogView, {
      BookOpen: window.BookOpen,
      ClipboardList: window.ClipboardList,
      Copy: window.Copy,
      ExternalLink: window.ExternalLink,
      Printer: window.Printer,
      Share2: window.Share2,
      Trash2: window.Trash2,
      X: window.X,
      addToast: () => {},
      copyToClipboard: () => {},
      createSelfContainedHomeworkLink: () => {},
      hostPackOnMailbox: () => {},
      mbBusy: false,
      mbConfig: { connected: false },
      printQrSheet: () => {},
      qrShareError: '',
      qrShareModal: {
        title: 'Watershed Take-Home Pack',
        url: 'https://alloflow.example/hw#watershed-demo',
        code: 'HW-9042',
        resourceCount: 3,
      },
      qrShareSvg: sampleQrSvg,
      setQrShareModal: () => {},
      t: realT,
      testHomeworkAsStudent: () => {},
    });

    const mailboxMarkup = renderToMarkup(ClassMailboxSetupView, {
      closeMailboxSetup: () => {},
      ClipboardList: window.ClipboardList,
      Copy: window.Copy,
      ExternalLink: window.ExternalLink,
      Eye: window.Eye,
      EyeOff: window.EyeOff,
      FolderDown: window.FolderDown,
      Maximize: window.Maximize,
      Printer: window.Printer,
      Sparkles: window.Sparkles,
      X: window.X,
      copyToClipboard: () => {},
      mailboxScriptState: { status: 'ready', source: '// Apps Script ready' },
      mbAdminInput: '',
      mbBusy: false,
      mbConfig: null,
      mbMode: 'setup',
      mbNow: Date.now(),
      mbResumable: [],
      mbRoster: [],
      mbShowAdmin: false,
      mbStatus: '',
      mbUrlInput: '',
      setMbAdminInput: () => {},
      setMbMode: () => {},
      setMbPanelOpen: () => {},
      setMbShowAdmin: () => {},
      setMbUrlInput: () => {},
      t: realT,
    });

    const injectedCss = Array.from(document.head.querySelectorAll('style'))
      .map(s => s.textContent || '')
      .join('\n');

    expect(injectedCss).toContain('[data-lesson-plan="true"]');
    expect(injectedCss).toContain('[data-canvas-recovery-dialog="true"]');
    expect(injectedCss).toContain('data-cold-path-surface');
    expect(injectedCss).toContain('data-live-session-dock');
    expect(injectedCss).toContain('data-allo-qr-preserve');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1280, height: 900 } });
    try {
      await auditViewAcrossThemes(page, 'LessonPlanView', injectedCss, lessonPlanMarkup);
      await auditViewAcrossThemes(page, 'CanvasRecoveryDialogView', injectedCss, recoveryMarkup);
      await auditViewAcrossThemes(page, 'AiBackendSettingsView', injectedCss, aiSettingsMarkup);
      await auditViewAcrossThemes(page, 'LmsAuditBannerView', injectedCss, lmsBannerMarkup);
      await auditViewAcrossThemes(page, 'ReadThisPagePanelView', injectedCss, readPageMarkup);
      await auditViewAcrossThemes(page, 'LiveSessionDockView', injectedCss, liveDockMarkup);
      await auditViewAcrossThemes(page, 'HomeworkQrDialogView', injectedCss, homeworkQrMarkup, async (p, theme) => {
        const qrBg = await p.evaluate(() => {
          const qrBox = document.querySelector('[data-allo-qr-preserve="true"]');
          return qrBox ? getComputedStyle(qrBox).backgroundColor : null;
        });
        expect(qrBg, `HomeworkQrDialogView [${theme.name}] must keep white scannable QR quiet zone`).toBe('rgb(255, 255, 255)');
      });
      await auditViewAcrossThemes(page, 'ClassMailboxSetupView', injectedCss, mailboxMarkup);
    } finally {
      await page.close();
    }
  }, 120_000);

  it('Wave 33C: all 7 clean Lane C HTML exporters (22 docs) enforce CSP, no-referrer, landmarks, print styling & >=4.5:1 contrast in Chromium', async () => {
    // 1. Load real exporter modules & generate live HTML documents
    loadModuleOnce(() => window.AlloModules?.ExportHandlers, 'export_handlers_module.js');
    loadModuleOnce(() => window.AlloModules?.WordPractice, 'word_practice_module.js');
    loadModuleOnce(() => window.AlloSymbolRunnerCore, 'symbol_runner_core.js');
    loadModuleOnce(() => window.AlloModules?.AlloStudio, 'studio_module.js');
    loadModuleOnce(() => window.AlloModules?.ReportWriterUtils, 'report_writer_module.js');

    const slidesPreviewHtml = window.AlloModules.ExportHandlers.getSlidesPreviewHTML({
      sourceTopic: 'Watershed Systems',
      gradeLevel: '5th Grade',
      getExportableHistory: () => [
        { id: 'fc1', type: 'flashcards', title: 'Watershed Terms', data: { cards: [{ front: 'Tributary', back: 'A small river flowing into a larger river.' }] } },
      ],
      exportConfig: { includeTeacherKey: false, annotations: [] },
    });

    const wpMedia = window.AlloWordPracticeMedia;
    const sampleWordPack = {
      title: 'Watershed Vocabulary',
      words: [
        { word: 'watershed', phonemes: ['w', 'a', 't', 'er', 'sh', 'e', 'd'], definition: 'Land area where water drains into one river.', example: 'Rain falls across the watershed into streams.' },
        { word: 'aquifer', phonemes: ['a', 'kw', 'i', 'f', 'er'], definition: 'Underground rock layer storing groundwater.', example: 'Wells pump clean water from the aquifer.' },
        { word: 'runoff', phonemes: ['r', 'u', 'n', 'o', 'ff'], definition: 'Water that flows over land instead of soaking in.', example: 'Heavy storms create runoff along streets.' },
      ],
    };

    const wpDocs = [
      ['WP Flashcards', wpMedia.buildFlashcardsHtml(sampleWordPack)],
      ['WP Frayer', wpMedia.buildFrayerHtml(sampleWordPack)],
      ['WP SortingCards', wpMedia.buildSortingCardsHtml(sampleWordPack)],
      ['WP Worksheet', wpMedia.buildWorksheetHtml(sampleWordPack)],
      ['WP Bingo', wpMedia.buildBingoHtml(sampleWordPack)],
      ['WP LoopGame', wpMedia.buildLoopGameHtml(sampleWordPack)],
      ['WP WordWall', wpMedia.buildWordWallHtml(sampleWordPack)],
      ['WP WordSoundsWorksheet', wpMedia.buildWordSoundsWorksheetHtml({ title: 'Phonics Review', activities: ['mapping', 'counting'], items: [{ word: 'rain', phonemes: ['r', 'ai', 'n'] }, { word: 'ship', phonemes: ['sh', 'i', 'p'] }] })],
    ];
    const wpPlayerHtml = window.AlloModules.WordPractice.buildHtml(sampleWordPack, { mode: 'vocabulary' });

    const srCore = window.AlloSymbolRunnerCore;
    const srDocs = [
      ['SR RAN Sheet', srCore.buildPrintableRanSheetHtml({ modeId: 'confusable_letters', title: 'Letter Naming Grid', seed: 7 })],
      ['SR Flashcards', srCore.buildPrintableSymbolCardsHtml({ modeId: 'confusable_letters', title: 'Letter Cards' })],
      ['SR CCC Sheet', srCore.buildPrintableCccSheetHtml({ modeId: 'confusable_letters', title: 'Cover Copy Compare' })],
    ];

    const ST = window.AlloModules.AlloStudio;
    const studioDoc = ST.stCreateDoc('letter-portrait', 'Watershed Studio Sheet', 1700000000000);
    studioDoc.objects.push(
      {
        id: 't1',
        type: 'text',
        role: 'heading1',
        page: 0,
        frame: { x: 40, y: 40, w: 600, h: 60 },
        runs: [{ text: 'Watershed Investigation', style: { size: 24, bold: true, color: '#0f172a' } }],
      },
      {
        id: 't2',
        type: 'text',
        role: 'instructions',
        page: 0,
        frame: { x: 40, y: 110, w: 600, h: 50 },
        runs: [{ text: 'Read each prompt carefully and explain your reasoning.', style: { size: 14, color: '#1e293b' } }],
      },
      {
        id: 't3',
        type: 'text',
        role: 'heading2',
        page: 0,
        frame: { x: 40, y: 180, w: 600, h: 60 },
        runs: [{ text: '1. How does permeable soil help reduce polluted runoff?', style: { size: 15, color: '#0f172a' } }],
      },
      {
        id: 't4',
        type: 'text',
        role: 'body',
        page: 0,
        frame: { x: 40, y: 245, w: 600, h: 50 },
        runs: [{ text: 'Use at least two vocabulary terms in your response.', style: { size: 13, color: '#374151' } }],
      },
    );
    const studioWorksheetHtml = ST.stExportWorksheetHtml(studioDoc, { lang: 'en' });
    const studioSceneHtml = ST.stExportHtml(studioDoc, { lang: 'en' });
    // Preserve AlloStudio non-A4 @page contract (allostudio_a4_lang.test.js)
    expect(studioSceneHtml).not.toContain('@page');
    const studioA4Html = ST.stExportHtml(ST.stCreateDoc('a4-portrait', 'Watershed A4', 1700000000000), { lang: 'en' });
    expect(studioA4Html).toContain('@page { size: A4 portrait; margin: 0; }');

    const reportWriterHtml = window.AlloModules.ReportWriterUtils.buildReportPrintHtml({
      reportTitle: 'Psychoeducational Evaluation Report',
      studentName: 'Student A',
      studentAge: '10',
      studentGrade: '5th',
      reportSections: { Background: 'Student A demonstrates strong oral reasoning.' },
      scoreEntries: [{ assessment: 'WISC-V', subtest: 'VCI', score: 108, scoreType: 'standard' }],
    });

    // 2. Verify every live-generated doc has strict CSP, no-referrer, lang, <main>, print styling
    const liveHtmlDocs = [
      ['ExportHandlers Slides Preview', slidesPreviewHtml],
      ...wpDocs,
      ['WP Portable Player', wpPlayerHtml],
      ...srDocs,
      ['Studio Worksheet', studioWorksheetHtml],
      ['Studio Scene', studioSceneHtml],
      ['ReportWriter Clinical HTML', reportWriterHtml],
    ];

    for (const [name, html] of liveHtmlDocs) {
      expect(html, `${name} must declare lang`).toMatch(/<html\b[^>]*\blang=/i);
      expect(html, `${name} must include CSP meta`).toMatch(/http-equiv="Content-Security-Policy"/i);
      expect(html, `${name} must include default-src 'none'`).toContain("default-src 'none'");
      expect(html, `${name} must include base-uri 'none'`).toContain("base-uri 'none'");
      expect(html, `${name} must include form-action 'none'`).toContain("form-action 'none'");
      expect(html, `${name} must include no-referrer`).toContain('<meta name="referrer" content="no-referrer">');
      expect(html, `${name} must include viewport`).toMatch(/name="viewport"/i);
      expect(html, `${name} must include <main>`).toMatch(/<main\b/i);
    }

    // 3. Static real-byte verification for the remaining built docs (StoryForge 4 docs, MathFluency Teacher Report, AlloHaven Portfolio)
    const sfBuilt = readFileSync(resolve(process.cwd(), 'story_forge_module.js'), 'utf8');
    expect(sfBuilt).toContain('color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact');
    expect(sfBuilt).toContain('color-scheme:dark;-webkit-print-color-adjust:exact;print-color-adjust:exact');
    expect(sfBuilt).toContain('id="sf-slide-prev"');
    expect(sfBuilt).toContain('id="sf-slide-next"');
    expect(sfBuilt).not.toContain('onclick="go(-1)"');
    expect(sfBuilt).not.toContain('onclick="go(1)"');
    expect(sfBuilt).not.toContain('onclick="window.print()"');
    expect(sfBuilt).toContain('<footer class="footer">Created with StoryForge - AlloFlow</footer>');

    const mfBuilt = readFileSync(resolve(process.cwd(), 'math_fluency_module.js'), 'utf8');
    expect(mfBuilt).toContain('<nav class="mf-print-bar" aria-label="Print controls">');
    expect(mfBuilt).toContain("'+ '<meta name=\"referrer\" content=\"no-referrer\">'".replace("'+ '", ''));
    expect(mfBuilt).toContain(':root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}');
    // Symbol Runner embedded copy in math_fluency_module.js stays synchronized with symbol_runner_core.js
    const srCoreBytes = readFileSync(resolve(process.cwd(), 'symbol_runner_core.js'), 'utf8').replace(/\r\n/g, '\n');
    const embeddedCoreStart = mfBuilt.indexOf('// BEGIN EMBEDDED SYMBOL_RUNNER_CORE');
    const embeddedCoreEnd = mfBuilt.indexOf('// END EMBEDDED SYMBOL_RUNNER_CORE');
    expect(embeddedCoreStart).toBeGreaterThan(-1);
    const embeddedSlice = mfBuilt.slice(embeddedCoreStart, embeddedCoreEnd).replace(/\r\n/g, '\n');
    expect(embeddedSlice.split('<meta name="referrer" content="no-referrer">').length - 1).toBe(3);
    expect(embeddedSlice).toContain(':root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:12mm}');
    expect(srCoreBytes.split('<meta name="referrer" content="no-referrer">').length - 1).toBe(3);

    const ahBuilt = readFileSync(resolve(process.cwd(), 'allohaven_module.js'), 'utf8');
    const ahIdx = ahBuilt.indexOf('portfolioEscape(artifact.title');
    expect(ahIdx).toBeGreaterThan(-1);
    const ahSlice = ahBuilt.slice(Math.max(0, ahIdx - 1800), ahIdx + 620);
    // The portfolio page now carries the student's own language and text direction, with English as the fallback.
    expect(ahSlice).toMatch(/var docLang = [^;]*\? rawLang : 'en';/);
    expect(ahSlice).toContain(`'<!doctype html><html lang="' + portfolioEscape(docLang) + '" dir="' + docDir + '">`);
    expect(ahSlice).toContain('<meta name="referrer" content="no-referrer">');
    expect(ahSlice).toContain('color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact');
    expect(ahSlice).toContain('<main>');

    // 4. Live Chromium contrast + axe-core landmark/a11y audit across exported HTML documents + CSP3 hash enforcement
    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1024, height: 900 }, colorScheme: 'dark', bypassCSP: true });
    try {
      const chromiumDocs = [
        ['ExportHandlers Slides Preview', slidesPreviewHtml],
        ...wpDocs,
        ...srDocs,
        ['Studio Worksheet', studioWorksheetHtml],
        ['ReportWriter Clinical HTML', reportWriterHtml],
      ];

      for (const [name, html] of chromiumDocs) {
        await page.setContent(html, { waitUntil: 'load' });
        await page.addScriptTag({ content: axe.source });
        const audit = await page.evaluate(async (helperSrc) => {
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

        expect(audit.checked, `${name} should audit visible text`).toBeGreaterThan(2);
        expect(audit.issues, `${name} contrast failures: ${JSON.stringify(audit.issues)}`).toEqual([]);
        expect(audit.axeViolations, `${name} axe violations: ${JSON.stringify(audit.axeViolations)}`).toEqual([]);
      }

      // Live CSP3 'unsafe-hashes' proof in Chromium: injected inline <script> and unhashed onclick= MUST be blocked on WP Flashcards
      const cspPage = await b.newPage({ viewport: { width: 800, height: 600 } });
      try {
        const hostileFlashcards = wpDocs[0][1].replace(
          '</body>',
          '<script>window.__xssScriptRan=true;</script><button id="evil" onclick="window.__xssHandlerRan=true">Evil</button></body>',
        );
        await cspPage.setContent(hostileFlashcards, { waitUntil: 'load' });
        await cspPage.click('#evil');
        const xssState = await cspPage.evaluate(() => ({
          scriptRan: Boolean(window.__xssScriptRan),
          handlerRan: Boolean(window.__xssHandlerRan),
        }));
        expect(xssState).toEqual({ scriptRan: false, handlerRan: false });
      } finally {
        await cspPage.close();
      }
    } finally {
      await page.close();
    }
  }, 120_000);
});
