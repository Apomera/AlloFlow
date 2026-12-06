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
if (!window.ResizeObserver) {
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
}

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
  'Briefcase', 'Building2', 'ClipboardCheck', 'UserCheck', 'School', 'BookMarked', 'ArrowUpRight', 'Target', 'Gauge', 'Eraser', 'Paintbrush', 'Camera', 'VideoOff', 'Timer',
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
  if (inlinePortals) ReactDOM.createPortal = (node) => node;
  let html = '';
  try {
    act(() => { root.render(React.createElement(Comp, props)); });
    if (typeof afterRender === 'function') act(() => { afterRender(host); });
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
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,th,td,input,select,textarea,div,code,kbd,dt,dd,output,small,pre');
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
          cls: String(el.className || '').slice(0, 100),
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
  .relative{position:relative;} .fixed{position:static;}
  .w-full{width:100%;} .max-w-md{max-width:28rem;} .max-w-lg{max-width:32rem;} .max-w-2xl{max-width:42rem;} .max-w-3xl{max-width:48rem;} .max-w-4xl{max-width:56rem;} .max-w-7xl{max-width:80rem;}
  .min-h-11,.min-h-\\[44px\\]{min-height:2.75rem;} .min-w-11,.min-w-\\[44px\\]{min-width:2.75rem;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;} .p-1{padding:.25rem;}
  .px-6{padding-left:1.5rem;padding-right:1.5rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2{padding-left:.5rem;padding-right:.5rem;}
  .py-4{padding-top:1rem;padding-bottom:1rem;} .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .justify-between{justify-content:space-between;} .justify-center{justify-content:center;}
  .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1{gap:.25rem;}
  .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;}
  .text-3xl{font-size:1.875rem;} .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .uppercase{text-transform:uppercase;}
  .bg-white{background-color:#ffffff;} .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-700{background-color:#334155;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;} .bg-slate-950{background-color:#020617;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-800{background-color:#3730a3;} .bg-indigo-900{background-color:#312e81;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-600{background-color:#059669;} .bg-emerald-700{background-color:#047857;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-600{background-color:#d97706;} .bg-amber-700{background-color:#b45309;}
  .bg-red-50{background-color:#fef2f2;} .bg-red-600{background-color:#dc2626;} .bg-red-700{background-color:#b91c1c;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-600{background-color:#e11d48;} .bg-rose-700{background-color:#be123c;}
  .bg-blue-50{background-color:#eff6ff;} .bg-blue-600{background-color:#2563eb;} .bg-blue-700{background-color:#1d4ed8;}
  .bg-teal-50{background-color:#f0fdfa;} .bg-teal-600{background-color:#0d9488;} .bg-teal-700{background-color:#0f766e;}
  .bg-purple-50{background-color:#faf5ff;} .bg-purple-600{background-color:#9333ea;} .bg-purple-700{background-color:#7e22ce;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-600{background-color:#7c3aed;} .bg-violet-700{background-color:#6d28d9;}
  .from-indigo-50{background-color:#eef2ff;} .from-slate-900{background-color:#0f172a;} .from-indigo-600{background-color:#4f46e5;}
  .text-white{color:#ffffff;} .text-slate-950{color:#020617;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-300{color:#cbd5e1;} .text-slate-200{color:#e2e8f0;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-100{color:#e0e7ff;}
  .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;}
  .text-red-900{color:#7f1d1d;} .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;}
  .text-rose-900{color:#881337;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;}
  .text-teal-900{color:#134e4a;} .text-teal-800{color:#115e59;} .text-teal-700{color:#0f766e;}
  .text-blue-900{color:#1e3a8a;} .text-blue-800{color:#1e40af;} .text-blue-700{color:#1d4ed8;}
  .text-purple-900{color:#581c87;} .text-purple-800{color:#6b21a8;}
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
  return renderToMarkup(window.AlloModules.AppStyles.AppStyles, { baseFontSize: 16, lineHeight: 1.6, letterSpacing: 0, disableAnimations: false });
}

function collectInjectedCss(ids) {
  return ids.map((id) => document.getElementById(id)?.textContent || '').filter(Boolean).join('\n');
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
          <title>Wave 37 Live Chromium Audit</title>
          <style>${UTILITY_SHIM}</style>
          ${appStylesHtml}
          <style>
            ${extraCss}
            #stage > * { position: static !important; inset: auto !important; height: auto !important; max-height: none !important; }
            #stage [style*="position:fixed"], #stage [style*="position: fixed"] { position: static !important; inset: auto !important; max-height: none !important; }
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
        const result = await page.evaluate(async ({ html, theme, checkCanvasWhite, checkDarkStage }) => {
          const rootEl = document.documentElement;
          rootEl.className = theme.htmlClass;
          document.body.className = theme.bodyClass;
          if (theme.readingTheme) rootEl.setAttribute('data-reading-theme', theme.readingTheme);
          else rootEl.removeAttribute('data-reading-theme');

          const stage = document.getElementById('stage');
          stage.innerHTML = html;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

          const contrast = window.auditAllVisibleText(stage);
          let extraIssue = null;
          if (checkCanvasWhite) {
            const c = stage.querySelector('canvas');
            if (c) {
              const bg = getComputedStyle(c).backgroundColor;
              if (bg !== 'rgb(255, 255, 255)' && theme.name !== 'light') {
                extraIssue = `canvas bg not preserved white: ${bg}`;
              }
            }
          }
          if (checkDarkStage) {
            const r = stage.querySelector('[data-cg3d-root]');
            if (r) {
              const bg = getComputedStyle(r).backgroundColor;
              if (bg !== 'rgb(11, 16, 32)' && bg !== 'rgb(0, 0, 0)') {
                extraIssue = `cg3d stage bg unexpected: ${bg}`;
              }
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
            extraIssue,
            axeViolations: axeRes.violations.map((v) => ({
              id: v.id,
              impact: v.impact,
              nodes: v.nodes.slice(0, 3).map((n) => n.html.slice(0, 140)),
            })),
          };
        }, { html: view.html, theme, checkCanvasWhite: Boolean(view.checkCanvasWhite), checkDarkStage: Boolean(view.checkDarkStage) });

        if (result.checked < (view.minChecked || 2)) {
          failures.push(`${view.name} [${theme.name}]: checked too few text nodes (${result.checked})`);
        }
        if (result.extraIssue) {
          failures.push(`${view.name} [${theme.name}]: ${result.extraIssue}`);
        }
        if (result.contrastIssues.length > 0) {
          failures.push(`${view.name} [${theme.name}] contrast (${result.contrastIssues.length}): ${JSON.stringify(result.contrastIssues.slice(0, 6))}`);
        }
        if (result.axeViolations.length > 0) {
          failures.push(`${view.name} [${theme.name}] axe (${result.axeViolations.length}): ${JSON.stringify(result.axeViolations.slice(0, 4))}`);
        }
      }
    }
    return { totalAudits, failures };
  } finally {
    await page.close();
  }
}

describe('Wave 37 — Visual Mapping Studios, Classroom Games & Feedback/Media Overlays Parity', () => {
  it('Wave 37A: Lane A 5 visual mapping studios pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.Throughline), 'mind_map_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.KeyConceptMapView), 'key_concept_map_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.LearningWebExplorer), 'learning_web_explorer_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ConceptGraph3D), 'concept_graph_3d_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.VisualPanelGrid), 'visual_panel_module.js');

    const sampleGraph = {
      version: 'acg/v1',
      title: 'Ecosystem Energy Web',
      nodes: [
        { id: 'n1', label: 'Sunlight', kind: 'concept', summary: 'Primary energy input for producers.' },
        { id: 'n2', label: 'Photosynthesis', kind: 'process', summary: 'Converts light into stored chemical energy.' },
        { id: 'n3', label: 'Food Web', kind: 'system', summary: 'Transfers energy across trophic levels.' },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'n2', relation: 'powers', label: 'powers' },
        { id: 'e2', from: 'n2', to: 'n3', relation: 'supports', label: 'supports' },
      ],
    };

    const mindMapHtml = renderToMarkup(window.AlloModules.Throughline, {
      isOpen: true,
      onClose: () => {},
      history: [
        { id: 'h1', type: 'analysis', title: 'Unit Overview: Ecosystems', data: 'Producers and consumers.' },
        { id: 'h2', type: 'quiz', title: 'Energy Flow Check', data: { questions: [] } },
      ],
      t: realT,
    });

    const kcmHtml = renderToMarkup(window.AlloModules.KeyConceptMapView, {
      main: 'Photosynthesis',
      main_en: 'Photosynthesis',
      branches: [
        { title: 'Inputs', items: ['Sunlight', 'Water', 'Carbon dioxide'] },
        { title: 'Outputs', items: ['Glucose', 'Oxygen'] },
      ],
      BranchItem: ({ branch, b, item }) => {
        const node = branch || b || item || {};
        return React.createElement('div', { className: 'rounded-xl border border-slate-200 bg-white p-3 text-left' },
          React.createElement('div', { className: 'font-bold text-sm text-slate-900' }, node.title || String(node || '')),
          Array.isArray(node.items) && React.createElement('ul', { className: 'mt-1 list-disc pl-4 text-xs text-slate-700' },
            node.items.map((it, idx) => React.createElement('li', { key: idx }, typeof it === 'string' ? it : (it?.text || '')))
          )
        );
      },
      t: realT,
    });

    const lweHtml = renderToMarkup(window.AlloModules.LearningWebExplorer.View, {
      graph: sampleGraph,
      t: realT,
    });

    const cg3dHtml = renderToMarkup(window.AlloModules.ConceptGraph3D.View, {
      graph: sampleGraph,
      t: realT,
    });

    const vpHtml = renderToMarkup(window.AlloModules.VisualPanelGrid, {
      visualPlan: {
        title: 'Plant Cell Diagram',
        layout: 'labeled-diagram',
        panels: [
          {
            id: 'p1',
            title: 'Chloroplast Structure',
            caption: 'Light reactions happen in thylakoid stacks.',
            imageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
            altText: 'Diagram of a chloroplast',
            labels: [{ id: 'l1', text: 'Thylakoid', position: 'top-left', anchorX: 35, anchorY: 45 }],
          },
        ],
      },
      isTeacherMode: true,
      t: realT,
    });

    const extraCss = collectInjectedCss([
      'allo-mindmap-a11y-css',
      'allo-learning-web-a11y-css',
      'cg3d-a11y-css',
      'allo-visual-panel-a11y-css',
    ]);
    expect(extraCss).toContain('[role="dialog"][aria-label="Learning Web: Unit Path"]');
    expect(extraCss).toContain('.learning-web-explorer');
    expect(extraCss).toContain('[data-cg3d-root]');
    expect(extraCss).toContain('[data-visual-panel-grid]');

    const views = [
      { name: 'MindMap / Throughline', html: mindMapHtml },
      { name: 'KeyConceptMapView', html: kcmHtml },
      { name: 'LearningWebExplorer', html: lweHtml },
      { name: 'ConceptGraph3D', html: cg3dHtml, checkDarkStage: true },
      { name: 'VisualPanelGrid', html: vpHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);

  it('Wave 37B: Lane B 5 classroom games & live studios pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.LivePolling), 'live_polling_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ConceptPictionary), 'concept_pictionary_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.EscapeRoomDialogs), 'escape_room_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ConceptQuestTeacherControls), 'concept_quest_teacher_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ConceptQuestSolo), 'concept_quest_solo_module.js');

    const livePollHtml = renderToMarkup(window.AlloModules.LivePolling.HostPanel, {
      isOpen: true,
      onClose: () => {},
      sessionCode: 'DEMO42',
      enableSessionQa: true,
      roster: { g1: { displayName: 'Ava', online: true } },
      resources: [{ id: 'res-1', type: 'analysis', title: 'Plant Biology', data: 'Photosynthesis' }],
      t: realT,
    });

    const pictionaryHtml = renderToMarkup(window.AlloModules.ConceptPictionary.HostView, {
      isOpen: true,
      onClose: () => {},
      sessionCode: 'PIC99',
      host: {
        mode: 'pictionary',
        phase: 'lobby',
        guests: [{ id: 'g1', name: 'Sam', connected: true }],
        round: null,
        guesses: [],
        prompts: ['Photosynthesis', 'Chloroplast'],
        onStartRound: () => {},
        onEndRound: () => {},
      },
      generatedContent: { id: 'res-1', type: 'glossary', data: [{ term: 'Chloroplast', def: 'Site of photosynthesis' }] },
      t: realT,
    });

    const escapeHtml = renderToMarkup(window.AlloModules.EscapeRoomDialogs, {
      escapeRoomState: {
        showSettings: true,
        difficulty: 'normal',
        puzzleCount: 6,
        theme: 'mystery',
        isPreview: false,
        isGenerating: false,
      },
      setEscapeRoomState: () => {},
      handlers: {
        hasSavedEscapeRoom: () => false,
        hasEscapeRoomDraft: () => false,
        launchEscapeRoomWithSettings: () => {},
      },
      hasSourceOrAnalysis: true,
      isTeacherMode: true,
      t: realT,
    });

    const cqQuest = window.AlloModules.ConceptQuestEngine.createSession({
      title: 'Coral Reef Expedition',
      objective: 'Navigate together and apply photosynthesis concepts.',
      questions: [
        { id: 'q1', type: 'mcq', question: 'Which gas do plants absorb during photosynthesis?', options: ['Carbon dioxide', 'Nitrogen', 'Argon', 'Neon'], correctIndex: 0, concept: 'Photosynthesis', explanation: 'Leaves absorb CO2 through stomata.' },
        { id: 'q2', type: 'mcq', question: 'Where do light-dependent reactions happen?', options: ['Thylakoids', 'Nucleus', 'Ribosomes', 'Cell wall'], correctIndex: 0, concept: 'Chloroplast', explanation: 'Thylakoid membranes house chlorophyll.' },
      ],
    });
    const cqTeacherHtml = renderToMarkup(window.AlloModules.ConceptQuestTeacherControls, {
      sessionData: {
        status: 'active',
        roster: { p1: { displayName: 'Maya' }, p2: { displayName: 'Leo' } },
        escapeRoomState: {
          isActive: true,
          isPaused: false,
          conceptQuest: cqQuest,
          teamProgress: {
            All: {
              questVotes: { p1: cqQuest.rooms?.[0]?.exits?.[0] || 'r1' },
              questActions: {},
              questRoles: { p1: 'scholar', p2: 'guardian' },
            },
          },
        },
      },
      activeSessionCode: 'CQ123',
      appId: 'demo',
      addToast: () => {},
      t: realT,
    });

    const cqSoloHtml = renderToMarkup(window.AlloModules.ConceptQuestSoloQuestion, {
      item: {
        id: 'cq-q1',
        type: 'mcq',
        question: 'Which gas do plants absorb during photosynthesis?',
        options: ['Carbon dioxide', 'Nitrogen', 'Argon', 'Neon'],
        correctIndex: 0,
      },
      response: { choice: 0 },
      onChange: () => {},
      guideOpen: false,
      onGuideOpen: () => {},
      legend: 'Choose your answer',
      t: realT,
    });
    const cqSoloWrapped = `<section data-concept-quest-solo="true" class="rounded-2xl border border-slate-200 bg-white p-4">${cqSoloHtml}</section>`;

    const extraCss = collectInjectedCss([
      'live-polling-a11y-css',
      'allo-concept-pictionary-a11y-css',
      'escape-room-module-a11y',
      'allo-concept-quest-teacher-a11y-css',
      'allo-concept-quest-solo-a11y-css',
    ]);
    expect(extraCss).toContain('[data-live-polling-root]');
    expect(extraCss).toContain('[data-pictionary-surface]');
    expect(extraCss).toContain('[data-escape-room-surface]');
    expect(extraCss).toContain('[data-concept-quest-teacher="true"]');
    expect(extraCss).toContain('[data-concept-quest-solo="true"]');

    const views = [
      { name: 'LivePolling.HostPanel', html: livePollHtml },
      { name: 'ConceptPictionary.HostView', html: pictionaryHtml, checkCanvasWhite: true },
      { name: 'EscapeRoomDialogs', html: escapeHtml },
      { name: 'ConceptQuestTeacherControls', html: cqTeacherHtml },
      { name: 'ConceptQuestSoloQuestion', html: cqSoloWrapped },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);

  it('Wave 37C: Lane C 4 feedback, diagnostics & video overlays pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.ErrorReporter), 'error_reporter_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.TranslationFeedback), 'translation_feedback_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ItemCorrection), 'item_correction_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.VideoStudio), 'video_studio_module.js');

    // 1. ErrorReporter panel (requires educator posture so canReport() returns true)
    const prevPosture = window.__alloPendingCoachPosture;
    const prevRole = window.__alloActiveRole;
    const prevStudentView = window.__alloStudentView;
    window.__alloPendingCoachPosture = 'educator';
    window.__alloActiveRole = 'educator';
    window.__alloStudentView = false;
    window.AlloModules.ErrorReporter.record('error', 'Sample diagnostics warning for theme audit', '', 'wave37-test', 0, 0);
    window.AlloModules.ErrorReporter.openPanel('errors');
    const errPanel = document.getElementById('allo-err-panel');
    const errBadge = document.getElementById('allo-err-badge');
    const errHtml = `<div>${errBadge ? errBadge.outerHTML : ''}${errPanel ? errPanel.outerHTML : ''}</div>`;
    if (errPanel) errPanel.remove();
    if (errBadge) errBadge.remove();
    window.__alloPendingCoachPosture = prevPosture;
    window.__alloActiveRole = prevRole;
    window.__alloStudentView = prevStudentView;

    // 2. TranslationFeedback modal
    window.AlloModules.TranslationFeedback.openModal({
      key: 'common.save',
      current: 'Guardar cambios',
      language: 'Spanish',
    });
    const tfbOverlay = document.getElementById('allo-tfb-overlay');
    const tfbHtml = tfbOverlay ? tfbOverlay.outerHTML : '';
    if (tfbOverlay) tfbOverlay.remove();

    // 3. ItemCorrection modal
    window.AlloModules.ItemCorrection.openModal({
      packId: 'bio-cell-1',
      packTitle: 'Cell Organelles Practice',
      itemId: 'item-4',
      prompt: 'Which organelle converts glucose into usable ATP energy?',
      reviewTier: 'source-reviewed',
      currentAnswer: 'Mitochondria',
    });
    const icOverlay = document.getElementById('allo-ic-overlay');
    const icHtml = icOverlay ? icOverlay.outerHTML : '';
    window.AlloModules.ItemCorrection.closeModal();

    // 4. VideoStudio modal
    const videoStudioHtml = renderToMarkup(window.AlloModules.VideoStudio, {
      isOpen: true,
      onClose: () => {},
      generatedContent: { id: 'vid-1', type: 'simplified', title: 'Water Cycle Lesson', data: '<p>Evaporation lifts water vapor.</p>' },
      t: realT,
    });

    const extraCss = collectInjectedCss([
      'allo-err-a11y-css',
      'allo-tfb-a11y-style',
      'allo-ic-a11y-style',
      'vs-a11y-css',
    ]);
    expect(extraCss).toContain('#allo-err-panel');
    expect(extraCss).toContain('#allo-tfb-overlay');
    expect(extraCss).toContain('#allo-ic-overlay');
    expect(extraCss).toContain('.vs-root');

    const views = [
      { name: 'ErrorReporter Panel + Badge', html: errHtml },
      { name: 'TranslationFeedback Modal', html: tfbHtml },
      { name: 'ItemCorrection Modal', html: icHtml },
      { name: 'VideoStudio', html: videoStudioHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);
});
