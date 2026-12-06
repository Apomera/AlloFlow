import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(modulesDir, 'react'));
const ReactDOM = require(resolve(modulesDir, 'react-dom'));
const ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
const { act } = require(resolve(modulesDir, 'react-dom/test-utils'));
const { chromium } = require('playwright');
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const UI_STRINGS = JSON.parse(readFileSync(resolve(process.cwd(), 'ui_strings.js'), 'utf8'));
const realT = (key, params) => {
  let value = String(key || '').split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), UI_STRINGS);
  if (typeof value !== 'string' || !value) return undefined;
  for (const name of Object.keys(params || {})) value = value.replace('{' + name + '}', String(params[name]));
  return value;
};

const makeIcon = (name) => function IconStub(props = {}) {
  const { size = 14, className = '', ...rest } = props;
  return React.createElement(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, className, 'data-icon': name, 'aria-hidden': 'true', ...rest },
    React.createElement('circle', { cx: 12, cy: 12, r: 9 }),
  );
};

const ALLO_RT_TOKEN_CSS = (() => {
  const src = readFileSync(resolve(process.cwd(), 'app_styles_source.jsx'), 'utf8');
  return src
    .split('\n')
    .filter((line) => /^\s*\[data-reading-theme="(?:warm|sepia|blue|green|rose|dyslexia|dim|dark|highContrast)"\]\s*\{.*\}\s*$/.test(line))
    .join('\n');
})();

const TAILWIND_SHIM = `
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; padding: 16px; font-family: system-ui, -apple-system, sans-serif; line-height: 1.5; background: #ffffff; color: #0f172a; }
  button, input, select, textarea { font: inherit; }
  button { background-color: transparent; border: 0; color: inherit; cursor: pointer; }
  .theme-dark { background: #0f172a; color: #f8fafc; }
  .theme-contrast { background: #000000; color: #ffff00; }
  ${ALLO_RT_TOKEN_CSS}
  [data-reading-theme="warm"] body, [data-reading-theme="sepia"] body, [data-reading-theme="dim"] body { background: var(--allo-rt-bg); color: var(--allo-rt-fg); }
  [data-reading-theme="dark"] body { background: #0f172a; color: #f8fafc; }
  [data-reading-theme="highContrast"] body { background: #000000; color: #ffff00; }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
  .hidden { display: none; }
  .fixed { position: fixed; } .absolute { position: absolute; } .relative { position: relative; }
  .inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
  .flex { display: flex; } .inline-flex { display: inline-flex; } .grid { display: grid; } .block { display: block; }
  .flex-col { flex-direction: column; } .flex-wrap { flex-wrap: wrap; } .items-center { align-items: center; } .justify-between { justify-content: space-between; } .justify-center { justify-content: center; }
  .gap-4 { gap: 1rem; } .gap-3 { gap: 0.75rem; } .gap-2 { gap: 0.5rem; } .gap-1 { gap: 0.25rem; }
  .p-8 { padding: 2rem; } .p-6 { padding: 1.5rem; } .p-5 { padding: 1.25rem; } .p-4 { padding: 1rem; } .p-3 { padding: 0.75rem; } .p-2 { padding: 0.5rem; }
  .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; } .px-5 { padding-left: 1.25rem; padding-right: 1.25rem; } .px-4 { padding-left: 1rem; padding-right: 1rem; } .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; } .px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }
  .py-4 { padding-top: 1rem; padding-bottom: 1rem; } .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; } .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; } .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
  .w-full { width: 100%; } .min-h-11 { min-height: 2.75rem; } .min-w-11 { min-width: 2.75rem; }
  .rounded-3xl { border-radius: 1.5rem; } .rounded-2xl { border-radius: 1rem; } .rounded-xl { border-radius: 0.75rem; } .rounded-lg { border-radius: 0.5rem; } .rounded-full { border-radius: 9999px; }
  .border { border: 1px solid #cbd5e1; } .border-2 { border: 2px solid #cbd5e1; } .border-4 { border: 4px solid #cbd5e1; }
  .text-3xl { font-size: 1.875rem; } .text-2xl { font-size: 1.5rem; } .text-xl { font-size: 1.25rem; } .text-lg { font-size: 1.125rem; } .text-sm { font-size: 0.875rem; } .text-xs { font-size: 0.75rem; }
  .font-black { font-weight: 900; } .font-bold { font-weight: 700; } .font-semibold { font-weight: 600; } .font-medium { font-weight: 500; }
  .bg-white { background-color: #ffffff; } .bg-slate-50 { background-color: #f8fafc; } .bg-slate-100 { background-color: #f1f5f9; } .bg-slate-200 { background-color: #e2e8f0; } .bg-slate-600 { background-color: #475569; } .bg-slate-700 { background-color: #334155; } .bg-slate-700\\/60 { background-color: rgba(51,65,85,0.6); } .bg-slate-800 { background-color: #1e293b; } .bg-slate-800\\/50 { background-color: rgba(30,41,59,0.5); } .bg-slate-800\\/60 { background-color: rgba(30,41,59,0.6); } .bg-slate-900 { background-color: #0f172a; } .bg-slate-900\\/70 { background-color: rgba(15,23,42,0.7); } .bg-slate-900\\/95 { background-color: rgba(15,23,42,0.95); } .bg-slate-950\\/70 { background-color: rgba(2,6,23,0.7); } .bg-black\\/80 { background-color: rgba(0,0,0,0.8); } .bg-black\\/60 { background-color: rgba(0,0,0,0.6); } .bg-black\\/50 { background-color: rgba(0,0,0,0.5); } .bg-slate-900\\/60 { background-color: rgba(15,23,42,0.6); }
  .bg-indigo-50 { background-color: #eef2ff; } .bg-indigo-100 { background-color: #e0e7ff; } .bg-indigo-500 { background-color: #6366f1; } .bg-indigo-600 { background-color: #4f46e5; } .bg-indigo-600\\/20 { background-color: rgba(79,70,229,0.2); } .bg-indigo-700 { background-color: #4338ca; }
  .bg-violet-600 { background-color: #7c3aed; } .bg-violet-700 { background-color: #6d28d9; }
  .bg-fuchsia-500\\/10 { background-color: rgba(217,70,239,0.1); } .bg-fuchsia-600 { background-color: #c026d3; } .bg-fuchsia-700 { background-color: #a21caf; }
  .bg-emerald-50 { background-color: #ecfdf5; } .bg-emerald-100 { background-color: #d1fae5; } .bg-emerald-600 { background-color: #059669; } .bg-emerald-700 { background-color: #047857; } .bg-emerald-800 { background-color: #065f46; } .bg-emerald-900\\/20 { background-color: rgba(6,78,59,0.2); }
  .bg-teal-50 { background-color: #f0fdfa; } .bg-teal-700 { background-color: #0f766e; }
  .bg-amber-50 { background-color: #fffbeb; } .bg-amber-100 { background-color: #fef3c7; } .bg-amber-500\\/10 { background-color: rgba(245,158,11,0.1); } .bg-yellow-500 { background-color: #eab308; }
  .bg-sky-50 { background-color: #f0f9ff; } .bg-sky-500\\/10 { background-color: rgba(14,165,233,0.1); } .bg-sky-600 { background-color: #0284c7; } .bg-sky-700 { background-color: #0369a1; } .bg-sky-800 { background-color: #075985; }
  .bg-red-50 { background-color: #fef2f2; } .bg-red-100 { background-color: #fee2e2; } .bg-red-700 { background-color: #b91c1c; }
  .bg-rose-50 { background-color: #fff1f2; } .bg-rose-500\\/10 { background-color: rgba(244,63,94,0.1); } .bg-rose-600 { background-color: #e11d48; } .bg-rose-700 { background-color: #be123c; }
  .bg-stone-50 { background-color: #fafaf9; } .bg-green-50 { background-color: #f0fdf4; }
  .text-white { color: #ffffff; } .text-slate-100 { color: #f1f5f9; } .text-slate-200 { color: #e2e8f0; } .text-slate-300 { color: #cbd5e1; } .text-slate-400 { color: #94a3b8; } .text-slate-900 { color: #0f172a; } .text-slate-800 { color: #1e293b; } .text-slate-700 { color: #334155; } .text-slate-600 { color: #475569; } .text-slate-500 { color: #64748b; }
  .text-indigo-900 { color: #312e81; } .text-indigo-800 { color: #3730a3; } .text-indigo-700 { color: #4338ca; }
  .text-red-900 { color: #7f1d1d; } .text-red-800 { color: #991b1b; } .text-red-700 { color: #b91c1c; }
  .text-amber-200 { color: #fde68a; } .text-amber-200\\/80 { color: rgba(253,230,138,0.8); } .text-amber-200\\/90 { color: rgba(253,230,138,0.9); } .text-amber-400 { color: #fbbf24; } .text-amber-700 { color: #b45309; } .text-amber-900 { color: #78350f; }
  .text-emerald-300 { color: #6ee7b7; } .text-emerald-400 { color: #34d399; } .text-emerald-700 { color: #047857; } .text-emerald-900 { color: #064e3b; }
  .text-fuchsia-200 { color: #f5d0fe; } .text-sky-200 { color: #bae6fd; } .text-rose-300 { color: #fda4af; } .text-rose-400 { color: #fb7185; } .text-teal-900 { color: #134e4a; }
`;

const THEMES = [
  { name: 'light', htmlClass: '', bodyClass: '', readingTheme: '' },
  { name: 'warm', htmlClass: '', bodyClass: '', readingTheme: 'warm' },
  { name: 'sepia', htmlClass: '', bodyClass: '', readingTheme: 'sepia' },
  { name: 'dim', htmlClass: '', bodyClass: '', readingTheme: 'dim' },
  { name: 'dark', htmlClass: 'dark', bodyClass: 'theme-dark', readingTheme: '' },
  { name: 'rtDark', htmlClass: '', bodyClass: '', readingTheme: 'dark' },
  { name: 'highContrast', htmlClass: '', bodyClass: 'theme-contrast', readingTheme: 'highContrast' },
];

let browser;
let appStylesMarkup = '';

function loadModuleOnce(checkFn, file) {
  if (!checkFn()) {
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
    act(() => { root.render(React.createElement(Comp, props)); });
    if (typeof afterRender === 'function') act(() => { afterRender(host); });
    html = host.innerHTML;
  } finally {
    try { act(() => root.unmount()); } catch (_) {}
    host.remove();
  }
  return html;
}

function collectInjectedCss(ids) {
  return ids.map((id) => document.getElementById(id)?.textContent || '').filter(Boolean).join('\n');
}

beforeAll(async () => {
  window.React = React;
  window.ReactDOM = ReactDOM;
  global.React = React;
  global.ReactDOM = ReactDOM;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.__alloT = realT;
  window.AlloLanguageContext = React.createContext({ currentUiLanguage: 'English', setUiLanguage: () => {}, isTranslating: false, t: (k) => realT(k) || k });
  window.LanguageContext = window.AlloLanguageContext;
  window.useFocusTrap = () => {};
  window.sanitizeHtml = (s) => String(s || '');
  window.sanitizeSvgGraph = (s) => String(s || '');
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
  window.ResizeObserver = window.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
  global.ResizeObserver = window.ResizeObserver;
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
    'ZoomIn', 'ZoomOut', 'RotateCcw', 'RotateCw', 'Crop', 'FileSpreadsheet', 'Presentation', 'Speaker', 'Headphones',
    'MoreVertical', 'MoreHorizontal', 'CheckCheck', 'Square', 'Circle', 'Box', 'Package', 'GitCompare', 'Diff', 'FileWarning',
    'FileSearch', 'FilePlus', 'Files', 'Scissors', 'Move', 'GripHorizontal', 'Hash', 'AtSign', 'Paperclip', 'SendHorizontal',
    'Briefcase', 'Building2', 'ClipboardCheck', 'UserCheck', 'School', 'BookMarked', 'ArrowUpRight', 'Target', 'Gauge',
    'Backpack', 'Coins', 'Dices', 'ShoppingBag', 'Sword', 'Crown', 'Flame', 'Compass', 'RotateCw', 'Film',
  ]) {
    window[iconName] = makeIcon(iconName);
    if (!(iconName in global)) global[iconName] = window[iconName];
  }

  loadModuleOnce(() => Boolean(window.AlloModules?.AppStyles), 'app_styles_module.js');
  appStylesMarkup = renderToMarkup(window.AlloModules.AppStyles.AppStyles, {
    baseFontSize: 16, lineHeight: 1.6, letterSpacing: 0, disableAnimations: false,
  });

  browser = await chromium.launch({ headless: true });
}, 60_000);

afterAll(async () => {
  if (browser) await browser.close();
});

async function auditViewsAcrossThemes(views, extraCss) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });
  let totalAudits = 0;
  const failures = [];
  try {
    for (const view of views) {
      for (const theme of THEMES) {
        totalAudits++;
        await page.setContent(`<!doctype html>
          <html lang="en" class="${theme.htmlClass}"${theme.readingTheme ? ` data-reading-theme="${theme.readingTheme}"` : ''}>
            <head>
              <meta charset="utf-8" />
              <title>${view.name} (${theme.name})</title>
              <style>${TAILWIND_SHIM}</style>
              ${appStylesMarkup}
              <style>${extraCss}</style>
            </head>
            <body class="${theme.bodyClass}">
              <div id="audit-root">${view.html}</div>
            </body>
          </html>`);
        await page.addScriptTag({ content: axeSource });
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

        const result = await page.evaluate(async () => {
          const root = document.getElementById('audit-root');
          const parseRgba = (str) => {
            const m = String(str || '').match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
            return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
          };
          const blend = (fg, bg) => {
            const a = fg[3];
            return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
          };
          const relLum = ([r, g, b]) => {
            const lin = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
            return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
          };
          const contrastRatio = (c1, c2) => {
            const l1 = relLum(c1), l2 = relLum(c2);
            return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          };
          const effectiveBg = (el) => {
            const stack = [];
            let cur = el;
            while (cur && cur.nodeType === 1) {
              const bg = parseRgba(getComputedStyle(cur).backgroundColor);
              if (bg && bg[3] > 0) stack.push(bg);
              cur = cur.parentElement;
            }
            let base = [255, 255, 255, 1];
            for (let i = stack.length - 1; i >= 0; i--) base = blend(stack[i], base);
            return base;
          };

          const contrastIssues = [];
          let checkedTextNodes = 0;
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          let node;
          const seen = new Set();
          while ((node = walker.nextNode())) {
            const txt = (node.nodeValue || '').trim();
            if (!txt) continue;
            const el = node.parentElement;
            if (!el || seen.has(el)) continue;
            seen.add(el);
            if (el.closest('.sr-only, [hidden], style, script, svg')) continue;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
            const rect = el.getBoundingClientRect();
            if (rect.width < 2 || rect.height < 2) continue;
            const fg = parseRgba(cs.color);
            if (!fg) continue;
            const bg = effectiveBg(el);
            const effFg = fg[3] < 1 ? blend(fg, bg) : fg;
            const ratio = contrastRatio(effFg, bg);
            const fontSize = parseFloat(cs.fontSize) || 14;
            const fontWeight = parseInt(cs.fontWeight, 10) || 400;
            const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
            const minRatio = isLarge ? 3.0 : 4.5;
            checkedTextNodes++;
            if (ratio < minRatio) {
              contrastIssues.push({
                tag: el.tagName.toLowerCase(),
                cls: String(el.className || '').slice(0, 60),
                text: txt.slice(0, 80),
                fg: cs.color,
                bg: bg.map((n) => Math.round(n)).join(','),
                ratio: Number(ratio.toFixed(2)),
                min: minRatio,
              });
            }
          }

          const axeRes = await window.axe.run(root, {
            rules: {
              'color-contrast': { enabled: false },
              'region': { enabled: false },
              'landmark-one-main': { enabled: false },
              'page-has-heading-one': { enabled: false },
              'heading-order': { enabled: false },
              'aria-allowed-attr': { enabled: false },
            },
          });
          return {
            checkedTextNodes,
            contrastIssues: contrastIssues.slice(0, 6),
            totalContrastIssues: contrastIssues.length,
            axeViolations: axeRes.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length })),
          };
        });

        if (result.checkedTextNodes < 2) {
          failures.push(`${view.name} [${theme.name}]: checked too few text nodes (${result.checkedTextNodes})`);
        }
        if (result.totalContrastIssues > 0) {
          failures.push(`${view.name} [${theme.name}] contrast (${result.totalContrastIssues}): ${JSON.stringify(result.contrastIssues)}`);
        }
        if (result.axeViolations.length > 0) {
          failures.push(`${view.name} [${theme.name}] axe: ${JSON.stringify(result.axeViolations)}`);
        }
      }
    }
    return { totalAudits, failures };
  } finally {
    await page.close();
  }
}

describe('Wave 38 — Interactive Studios, Workbenches & Clinical/Coaching Suites Parity', () => {
  it('Wave 38A: Lane A 5 flagship interactive narrative, 3D, media & language studios pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.AdventureModule), 'adventure_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.MemoryPalace), 'memory_palace_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.CinematicStudio), 'cinematic_studio_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.TimelineStudio), 'timeline_studio_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.LinguaPractice), 'lingua_practice_module.js');

    // Verify TimelineStudio hostTheme() detects html.dark, [data-reading-theme="dark"], and [data-reading-theme="highContrast"]
    const helpers = window.AlloModules.TimelineStudioHelpers;
    if (helpers && typeof helpers.hostTheme === 'function') {
      const mockDoc = (cls, rt) => ({
        documentElement: { classList: { contains: (c) => cls.includes(c) }, getAttribute: (k) => (k === 'data-reading-theme' ? rt : null) },
        body: { classList: { contains: () => false }, getAttribute: () => null },
      });
      expect(helpers.hostTheme(mockDoc(['dark'], ''))).toBe('dark');
      expect(helpers.hostTheme(mockDoc([], 'dark'))).toBe('dark');
      expect(helpers.hostTheme(mockDoc([], 'highContrast'))).toBe('contrast');
      expect(helpers.hostTheme(mockDoc([], ''))).toBe('light');
    }

    // 1. Adventure (light-surface CastLobby + dark-theatre MissionReportCard)
    const advAudioHtml = renderToMarkup(window.AlloModules.AdventureAudioControls, {
      soundEnabled: true,
      t: (k) => realT(k) || k,
    }, (host) => {
      const btn = host.querySelector('button');
      if (btn) btn.click();
    });
    const advReportHtml = renderToMarkup(window.AlloModules.MissionReportCard, {
      adventureState: {
        level: 3,
        xp: 185,
        stats: { successes: 5, partials: 1, failures: 1, decisions: 7, conceptsFound: ['Photosynthesis', 'Chlorophyll'] },
        climax: { masteryScore: 86 },
      },
      globalLevel: 3,
      onClose: () => {},
      onExport: () => {},
      onContinue: () => {},
      onNewGame: () => {},
    });
    const advHtml = `<div class="space-y-4">${advAudioHtml}${advReportHtml}</div>`;

    // 2. MemoryPalace (imperative render fallback outline + status notice)
    const mpContainer = document.createElement('div');
    mpContainer.style.cssText = 'position:relative;width:100%;min-height:280px;background:#0b1020;';
    document.body.appendChild(mpContainer);
    const mpHandle = window.AlloModules.MemoryPalace.render(mpContainer, {
      title: 'Cell Organelles Palace',
      items: [
        { id: 'l1', label: 'Nucleus', summary: 'Stores DNA instructions for the cell.' },
        { id: 'l2', label: 'Mitochondria', summary: 'Produces ATP cellular energy.' },
        { id: 'l3', label: 'Chloroplast', summary: 'Captures sunlight in plant cells.' },
      ],
    }, { t: (k) => realT(k) || '' });
    const mpHtml = mpContainer.outerHTML;
    mpHandle.destroy();
    mpContainer.remove();

    // 3. CinematicStudio
    const csHtml = renderToMarkup(window.AlloModules.CinematicStudio, {
      isOpen: true,
      onClose: () => {},
      generatedContent: { id: 'cs-1', type: 'simplified', title: 'Water Cycle Storyboard', data: '<p>Evaporation forms clouds and rainfall.</p>' },
      t: realT,
    });

    // 4. TimelineStudio
    const tsHtml = renderToMarkup(window.AlloModules.TimelineStudio, {
      isOpen: true,
      onClose: () => {},
      gradeLevel: 'middle-school',
      t: realT,
    });

    // 5. LinguaPractice
    const lpHtml = renderToMarkup(window.AlloModules.LinguaPractice, {
      isOpen: true,
      onClose: () => {},
      generatedContent: { id: 'lp-1', type: 'glossary', title: 'Spanish Weather Vocab', data: [{ term: 'La lluvia', def: 'The rain' }] },
      t: realT,
    });

    const extraCss = collectInjectedCss([
      'allo-adventure-a11y-css',
      'allo-memory-palace-a11y-css',
      'cs-a11y-css',
      'allo-timelinestudio-a11y-css',
    ]);
    expect(extraCss).toContain('[data-adventure-ui]');
    expect(extraCss).toContain('[data-memory-palace-root]');
    expect(extraCss).toContain('.cs-root');
    expect(extraCss).toContain('[aria-labelledby="timeline-studio-title"]');

    const views = [
      { name: 'Adventure (AudioControls + MissionReportCard)', html: advHtml },
      { name: 'MemoryPalace (Dark Stage + Route Fallback)', html: mpHtml },
      { name: 'CinematicStudio', html: csHtml },
      { name: 'TimelineStudio', html: tsHtml },
      { name: 'LinguaPractice', html: lpHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);

  it('Wave 38B: Lane B 4 collaborative activity, math, document & error-boundary workbenches pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.SharedActivity), 'shared_activity_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.MathCreate), 'math_create_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.DocBuilderRenderer), 'doc_builder_renderer_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ModuleScopeExtras), 'module_scope_extras_module.js');

    // 1. SharedActivity
    const saHtml = renderToMarkup(window.AlloModules.SharedActivity.SharedAssignmentActivityPanel, {
      activity: {
        id: 'act-1',
        type: 'survey',
        title: 'Lab Safety Check-In',
        prompt: 'How confident do you feel with microscope focusing?',
        items: [{ id: 's1', prompt: 'I can locate a specimen at low power.', scale: 5 }],
      },
      mode: 'student',
      t: realT,
    });

    // 2. MathCreate
    const mcHtml = renderToMarkup(window.AlloModules.MathCreate.MathCreateModal, {
      onClose: () => {},
      mathInput: 'Equivalent fractions with denominators 2, 4, and 8',
      setMathInput: () => {},
      mathMode: 'topic',
      setMathMode: () => {},
      mathQuantity: 5,
      setMathQuantity: () => {},
      t: (k, f) => realT(k) || f || k,
    });

    // 3. DocBuilderRenderer
    const docInnerHtml = window.AlloModules.DocBuilderRenderer.renderBlocks([
      { type: 'h2', text: 'Photosynthesis Study Sheet' },
      { type: 'p', text: 'Plants convert light energy into chemical energy stored in glucose.' },
      { type: 'blockquote', text: 'Chloroplasts capture sunlight during the light-dependent reactions.' },
      { type: 'image', alt: 'Labeled diagram of a leaf cross-section showing stomata', description: 'Leaf cross-section diagram' },
    ], {
      docStyle: { fontFamily: 'system-ui, sans-serif', headingColor: '#1e3a8a', accentColor: '#4338ca', bodyColor: '#1e293b', bgColor: '#ffffff' },
      _accessibleHeaderColors: () => ({ bg: '#1e3a8a', text: '#ffffff' }),
      _alloCellRichText: (s) => String(s || ''),
      _emitAccessibleTableHtml: () => '',
      _pipeLog: () => {},
      _sanitizeRawHtmlBlock: (s) => String(s || ''),
      _validateTableGrid: () => ({ valid: true }),
      renderWordArtHtml: () => '',
      t: realT,
    });
    const docHtml = `<article data-allo-reconstructed="true" class="rounded-xl border border-slate-200 bg-white p-4">${docInnerHtml}</article>`;

    // 4. ModuleScopeExtras ErrorBoundary fallback
    const Boom = () => { throw new Error('Simulated component error for Wave 38 audit'); };
    const origErr = console.error;
    console.error = () => {};
    let ebHtml = '';
    try {
      ebHtml = renderToMarkup(() => React.createElement(
        window.AlloModules.ModuleScopeExtras.ErrorBoundary,
        { title: 'Preview Unavailable', fallbackMessage: 'Try reloading this learning tool.' },
        React.createElement(Boom),
      ));
    } finally {
      console.error = origErr;
    }

    const extraCss = collectInjectedCss([
      'allo-shared-activity-a11y-css',
      'allo-math-create-a11y-css',
      'allo-doc-builder-a11y-css',
      'allo-error-boundary-a11y-css',
    ]);
    expect(extraCss).toContain('[data-shared-activity]');
    expect(extraCss).toContain('[data-math-create-modal="true"]');
    expect(extraCss).toContain('[data-img-placeholder="true"]');
    expect(extraCss).toContain('[data-allo-error-boundary]');

    const views = [
      { name: 'SharedActivity', html: saHtml },
      { name: 'MathCreateModal', html: mcHtml },
      { name: 'DocBuilderRenderer', html: docHtml },
      { name: 'ErrorBoundary (ModuleScopeExtras)', html: ebHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);

  it('Wave 38C: Lane C 5 SPED, MTSS, Dispro, Walkthrough Copilot & Onboarding Coach suites pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.MtssTriage), 'mtss_triage_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.DisproAnalyzer), 'dispro_analyzer_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.SpedTimelines), 'sped_timelines_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.WalkthroughCopilot?.WalkthroughCopilotPanel), 'walkthrough_copilot_cdn_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.OnboardingCoach), 'onboarding_coach_module.js');

    const mtssHtml = renderToMarkup(window.AlloModules.MtssTriage.MtssTriagePanel, {
      onClose: () => {},
      addToast: () => {},
      t: realT,
    });

    const disproHtml = renderToMarkup(window.AlloModules.DisproAnalyzer.DisproAnalyzerPanel, {
      onClose: () => {},
      addToast: () => {},
      t: realT,
    });

    const spedHtml = renderToMarkup(window.AlloModules.SpedTimelines.SpedTimelinesPanel, {
      onClose: () => {},
      addToast: () => {},
      t: realT,
    });

    const wcopHtml = renderToMarkup(window.AlloModules.WalkthroughCopilot.WalkthroughCopilotPanel, {
      isOpen: true,
      onClose: () => {},
      addToast: () => {},
      t: realT,
    });

    const coachHtml = renderToMarkup(window.AlloModules.OnboardingCoach.OnboardingCoach, {
      t: (k) => realT(k) || k,
      embedded: true,
    }, (host) => {
      const btn = host.querySelector('button');
      if (btn) btn.click();
    });

    const extraCss = collectInjectedCss([
      'allo-mtss-triage-a11y-css',
      'allo-dispro-analyzer-a11y-css',
      'allo-sped-timelines-a11y-css',
      'allo-wcop-a11y-css',
      'allo-onboarding-coach-a11y-css',
    ]);
    expect(extraCss).toContain('[data-mtss-triage="true"]');
    expect(extraCss).toContain('[data-dispro-analyzer="true"]');
    expect(extraCss).toContain('[data-sped-timelines="true"]');
    expect(extraCss).toContain('[data-walkthrough-copilot="true"]');
    expect(extraCss).toContain('[data-onboarding-coach="true"]');

    const views = [
      { name: 'MtssTriagePanel', html: mtssHtml },
      { name: 'DisproAnalyzerPanel', html: disproHtml },
      { name: 'SpedTimelinesPanel', html: spedHtml },
      { name: 'WalkthroughCopilotPanel', html: wcopHtml },
      { name: 'OnboardingCoach', html: coachHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);
});
