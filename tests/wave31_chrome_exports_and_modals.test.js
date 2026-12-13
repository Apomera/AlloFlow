// @vitest-environment jsdom
import { afterAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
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
  'Smartphone', 'Monitor', 'FileDown', 'Upload', 'Bookmark', 'Link', 'Link2', 'Video', 'Music', 'Feather', 'Rocket', 'FlaskConical'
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
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,th,td,input,select,textarea,div,code');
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
  .w-full{width:100%;} .max-w-md{max-width:28rem;} .max-w-lg{max-width:32rem;} .max-w-2xl{max-width:42rem;} .max-w-3xl{max-width:48rem;}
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
  .bg-white{background-color:#ffffff;} .bg-white\\/80{background-color:rgba(255,255,255,.8);} .bg-white\\/90{background-color:rgba(255,255,255,.9);}
  .bg-black{background-color:#000000;} .bg-black\\/80{background-color:rgba(0,0,0,.8);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-900{background-color:#312e81;} .bg-indigo-950{background-color:#1e1b4b;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-700{background-color:#047857;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-600{background-color:#d97706;} .bg-amber-700{background-color:#b45309;} .bg-amber-800{background-color:#92400e;}
  .bg-yellow-50{background-color:#fefce8;} .bg-yellow-100{background-color:#fef9c3;} .bg-yellow-200{background-color:#fef08a;} .bg-yellow-700{background-color:#a16207;} .bg-yellow-800{background-color:#854d0e;}
  .bg-orange-50{background-color:#fff7ed;} .bg-orange-100{background-color:#ffedd5;} .bg-orange-700{background-color:#c2410c;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;} .bg-green-700{background-color:#15803d;}
  .bg-cyan-50{background-color:#ecfeff;} .bg-cyan-100{background-color:#cffafe;} .bg-cyan-700{background-color:#0e7490;}
  .bg-pink-50{background-color:#fdf2f8;} .bg-pink-100{background-color:#fce7f3;} .bg-pink-700{background-color:#be185d;}
  .bg-blue-700{background-color:#1d4ed8;} .bg-blue-600{background-color:#2563eb;} .bg-emerald-600{background-color:#059669;} .bg-violet-600{background-color:#7c3aed;} .bg-purple-600{background-color:#9333ea;} .bg-teal-600{background-color:#0d9488;} .bg-rose-600{background-color:#e11d48;} .bg-slate-700{background-color:#334155;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-700{background-color:#be123c;}
  .bg-teal-50{background-color:#f0fdfa;} .bg-teal-100{background-color:#ccfbf1;} .bg-teal-700{background-color:#0f766e;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-sky-100{background-color:#e0f2fe;} .bg-blue-50{background-color:#eff6ff;} .bg-blue-100{background-color:#dbeafe;}
  .bg-purple-50{background-color:#faf5ff;} .bg-purple-100{background-color:#f3e8ff;} .bg-purple-700{background-color:#7e22ce;} .bg-purple-900{background-color:#581c87;}
  .bg-violet-50{background-color:#f5f3ff;} .bg-violet-100{background-color:#ede9fe;} .bg-violet-700{background-color:#6d28d9;}
  .from-purple-900{background-color:#312e81;} .from-indigo-600{background-color:#4f46e5;}
  .text-white{color:#ffffff;} .text-black{color:#000000;} .text-slate-950{color:#020617;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;} .text-indigo-100{color:#e0e7ff;}
  .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;}
  .text-yellow-900{color:#713f12;} .text-yellow-800{color:#854d0e;} .text-yellow-700{color:#a16207;}
  .text-rose-900{color:#881337;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;}
  .text-teal-900{color:#134e4a;} .text-teal-800{color:#115e59;} .text-teal-700{color:#0f766e;}
  .text-sky-900{color:#0c4a6e;} .text-sky-800{color:#075985;} .text-blue-900{color:#1e3a8a;} .text-blue-800{color:#1e40af;} .text-blue-700{color:#1d4ed8;}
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

const EXPORT_THEMES = ['default', 'warm', 'sepia', 'blue', 'green', 'rose', 'dyslexia', 'dim', 'dark', 'highContrast'];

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

describe('Wave 31: Chrome, Launch Pad, Exporters & Fixed --allo-rt-ink Modals WCAG Audit', () => {
  it('Wave 31A: LaunchPad, HistoryPanel, ProjectSettings, FullPackRunView, PersonaWorkspace pass >=4.5:1 contrast & 0 axe violations across all 7 themes + HeaderBar HC contract', async () => {
    loadModuleOnce(() => window.AlloModules?.HeaderBar, 'view_header_module.js');
    loadModuleOnce(() => window.AlloModules?.LaunchPadView, 'view_launch_pad_module.js');
    loadModuleOnce(() => window.AlloModules?.HistoryPanel, 'view_history_panel_module.js');
    loadModuleOnce(() => window.AlloModules?.ProjectSettingsView, 'view_project_settings_module.js');
    loadModuleOnce(() => window.AlloModules?.FullPackRunView, 'view_full_pack_run_module.js');
    loadModuleOnce(() => window.AlloModules?.PersonaWorkspace, 'view_persona_workspace_module.js');

    const LaunchPadView = window.AlloModules.LaunchPadView;
    const HistoryPanel = window.AlloModules.HistoryPanel.HistoryPanel;
    const ProjectSettingsView = window.AlloModules.ProjectSettingsView;
    const FullPackRunView = window.AlloModules.FullPackRunView;
    const PersonaWorkspaceView = window.AlloModules.PersonaWorkspace.PersonaWorkspaceView;

    // HeaderBar High-Contrast Reading-Theme contract
    const headerSrc = readFileSync('view_header_source.jsx', 'utf8');
    expect(headerSrc).toContain('[data-reading-theme="highContrast"] .allo-premium-header');
    expect(headerSrc).toContain(':is(.theme-dark,html.dark,[data-reading-theme="dark"]) .allo-header-settings-dialog');

    const launchPadMarkup = renderToMarkup(LaunchPadView, {
      isOpen: true,
      currentUiLanguage: 'English',
      onSelectPathway: () => {},
      onSelectLanguage: () => {},
      onOpenSettings: () => {},
      onClose: () => {},
      t: realT,
    });

    const historyMarkup = renderToMarkup(HistoryPanel, {
      isTeacherMode: true,
      theme: 'light',
      history: [
        { id: 'h1', type: 'simplified', title: 'Wetlands Reading Guide', timestamp: Date.now() },
        { id: 'h2', type: 'quiz', title: 'Watershed Check-In Quiz', timestamp: Date.now() - 60000 }
      ],
      filteredHistory: [
        { id: 'h1', type: 'simplified', title: 'Wetlands Reading Guide', timestamp: Date.now() },
        { id: 'h2', type: 'quiz', title: 'Watershed Check-In Quiz', timestamp: Date.now() - 60000 }
      ],
      unitFilteredHistory: [
        { id: 'h1', type: 'simplified', title: 'Wetlands Reading Guide', timestamp: Date.now() },
        { id: 'h2', type: 'quiz', title: 'Watershed Check-In Quiz', timestamp: Date.now() - 60000 }
      ],
      units: [{ id: 'u1', name: 'Watershed Ecology' }],
      selectedUnitId: 'all',
      generatedContent: { id: 'h1' },
      isSelectMode: false,
      selectedExportIds: [],
      searchTerm: '',
      filterType: 'all',
      handleLoadHistoryItem: () => {},
      handleDeleteHistoryItem: () => {},
      getIconForType: () => React.createElement('span', { 'aria-hidden': 'true' }, '•'),
      getDefaultTitle: (type) => String(type || 'Resource'),
      getFilteredHistory: () => [
        { id: 'h1', type: 'simplified', title: 'Wetlands Reading Guide', timestamp: Date.now() },
        { id: 'h2', type: 'quiz', title: 'Watershed Check-In Quiz', timestamp: Date.now() - 60000 }
      ],
      setSearchTerm: () => {},
      setFilterType: () => {},
      setSelectedUnitId: () => {},
      t: realT,
    });

    const projectSettingsMarkup = renderToMarkup(ProjectSettingsView, {
      isTeacherMode: true,
      isParentMode: false,
      isIndependentMode: false,
      studentProjectSettings: { allowTTS: true, allowHints: true, allowDictionary: true },
      setStudentProjectSettings: () => {},
      handleSetIsProjectSettingsOpenToFalse: () => {},
      t: realT,
    });

    const fullPackMarkup = renderToMarkup(FullPackRunView, {
      isTeacherMode: true,
      hasSourceOrAnalysis: true,
      inputText: 'Wetlands act like natural sponges along rivers and coasts.',
      history: [{ id: 'a1', type: 'analysis', title: 'Watershed Analysis' }],
      fullPackRun: {
        status: 'completed',
        plan: [
          { type: 'simplified', label: 'Adapted Reading', status: 'done' },
          { type: 'quiz', label: 'Check-In Quiz', status: 'done' }
        ],
        completedCount: 2,
        totalCount: 2
      },
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'English',
      selectedLanguages: ['English'],
      resourceCount: '8',
      isAutoConfigEnabled: true,
      GUIDED_DELIVERY_GROUPS: [],
      Sparkles: window.Sparkles,
      Download: window.Download,
      Eye: window.Eye,
      EyeOff: window.EyeOff,
      Plus: window.Plus,
      RefreshCw: window.RefreshCw,
      Clock: window.Clock,
      AlertTriangle: window.AlertTriangle,
      ChevronDown: window.ChevronDown,
      Copy: window.Copy,
      Cpu: window.Cpu,
      ImageIcon: window.ImageIcon,
      StopCircle: window.StopCircle,
      Trash2: window.Trash2,
      ArrowUp: window.ArrowUp,
      ArrowDown: window.ArrowDown,
      ArrowRight: window.ArrowRight,
      handlePlanFullPack: () => {},
      handleApproveFullPack: () => {},
      t: realT,
    });

    const personaWorkspaceMarkup = renderToMarkup(PersonaWorkspaceView, {
      isTeacherMode: true,
      isProcessing: false,
      isGeneratingPersona: false,
      generatedContent: {
        id: 'pw-31',
        type: 'persona',
        title: 'Watershed Voices',
        data: [
          { name: 'Rachel Carson', role: 'Marine Biologist', era: '1962', bio: 'Author of Silent Spring and watershed conservation advocate.', suggestedQuestions: ['How do wetlands protect coastal ecosystems?'] },
          { name: 'Hydrologist Maya Lin', role: 'Civil Engineer', era: 'Present', bio: 'Designs urban rain gardens and permeable storm basins.', suggestedQuestions: ['How do rain gardens reduce storm runoff?'] }
        ]
      },
      personaState: { selectedCharacters: [] },
      personaTeacherEditor: {},
      ErrorBoundary: ({ children }) => children,
      History: window.History,
      Sparkles: window.Sparkles,
      MessageCircleQuestion: window.HelpCircle,
      CheckCircle2: window.CheckCircle2,
      Plus: window.Plus,
      RefreshCw: window.RefreshCw,
      Users: window.Users,
      handleOpenPersonaChat: () => {},
      handleStartPanelChat: () => {},
      t: realT,
    });

    const cssBundle = [
      'allo-project-settings-a11y-css',
      'allo-full-pack-run-a11y-css'
    ].map(id => document.getElementById(id)?.textContent || '').join('\n');

    expect(cssBundle).toContain('[data-project-settings="true"]');
    expect(cssBundle).toContain('[data-full-pack-run="true"]');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
    try {
      await auditViewAcrossThemes(page, 'LaunchPadView', cssBundle, launchPadMarkup);
      await auditViewAcrossThemes(page, 'HistoryPanel', cssBundle, historyMarkup);
      await auditViewAcrossThemes(page, 'ProjectSettingsView', cssBundle, projectSettingsMarkup);
      await auditViewAcrossThemes(page, 'FullPackRunView', cssBundle, fullPackMarkup);
      await auditViewAcrossThemes(page, 'PersonaWorkspaceView', cssBundle, personaWorkspaceMarkup);
    } finally {
      await page.close();
    }
  }, 120_000);

  it('Wave 31B: LessonTeachingScript & SessionModal live themes + 31 exported CSP HTML docs (Teaching Script, Socratic Study & Classroom Sheets, Gemini Bridge Print) pass contrast & 0 axe violations', async () => {
    loadModuleOnce(() => window.AlloModules?.LessonTeachingScriptView, 'view_lesson_teaching_script_module.js');
    loadModuleOnce(() => window.AlloModules?.SessionModal, 'view_session_modal_module.js');
    loadModuleOnce(() => window.AlloModules?.GeminiBridgeHelpers, 'view_gemini_bridge_module.js');
    loadModuleOnce(() => window.AlloModules?.SocraticRigor, 'socratic_rigor_module.js');

    const LessonTeachingScriptView = window.AlloModules.LessonTeachingScriptView;
    const SessionModal = window.AlloModules.SessionModal.SessionModal;

    const scriptVersion = {
      id: 'ts-v1',
      title: 'Watershed Filtration Lab Script',
      durationMinutes: 25,
      steps: [
        {
          id: 'st1',
          title: 'Engage & Observe',
          minutes: 10,
          teacherSays: 'Watch how muddy water slows down as it moves through root fibers.',
          studentDoes: 'Sketch two observations in their science notebook.',
          checkQuestion: 'What happens to sediment when water slows down?',
          possibleResponse: 'Heavier particles settle out near the roots.'
        }
      ]
    };

    const teachingScriptMarkup = renderToMarkup(LessonTeachingScriptView, {
      isTeacherMode: true,
      isParentMode: false,
      isIndependentMode: false,
      generatedContent: {
        id: 'lp-31',
        type: 'lesson-plan',
        title: 'Watershed Filtration Lab',
        data: { title: 'Watershed Filtration Lab', teachingScripts: [scriptVersion], activeTeachingScriptId: 'ts-v1' }
      },
      history: [],
      capabilities: { aiText: true },
      defaultSettings: { grade: '5th Grade', subject: 'Science' },
      scriptRun: {},
      t: realT,
    });

    window.__alloMakeQrSvg = () => Promise.resolve('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="120" height="120"><rect width="24" height="24" fill="#ffffff"/><rect x="4" y="4" width="6" height="6" fill="#000000"/></svg>');
    let sessionModalMarkup = '';
    {
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      try {
        await act(async () => {
          root.render(React.createElement(SessionModal, {
            activeSessionCode: 'FLOW-42',
            activeSessionAppId: 'alloflow-demo',
            connectedStudentCount: 14,
            mailboxJoinUrl: 'https://alloflow.app/join?code=FLOW-42',
            studentAiPolicy: 'off',
            handleSetShowSessionModalToFalse: () => {},
            copyToClipboard: () => {},
            t: realT,
          }));
          await Promise.resolve();
          await Promise.resolve();
        });
        sessionModalMarkup = host.innerHTML;
      } finally {
        try { act(() => root.unmount()); } catch (_) {}
        host.remove();
      }
    }

    const cssBundle = [
      'allo-teaching-script-a11y-css',
      'allo-session-modal-a11y-css',
      'allo-gemini-bridge-a11y-css'
    ].map(id => document.getElementById(id)?.textContent || '').join('\n');

    expect(cssBundle).toContain('[data-teaching-script-plan]');
    expect(cssBundle).toContain('[data-session-modal="true"]');
    expect(cssBundle).toContain('[data-gemini-bridge="true"]');

    // Static print-hardening & HC contracts
    const sessionModalSrc = readFileSync('view_session_modal_source.jsx', 'utf8');
    expect(sessionModalSrc).toContain("const heading = tr('mailbox.print_live', 'AlloFlow live session');");
    expect(sessionModalSrc).toContain('<main><h1>${escapeHtml(heading)}</h1>');
    expect(readFileSync('view_lesson_teaching_script_source.jsx', 'utf8')).toContain('readingTheme: activeTheme');

    const b = await getBrowser();
    const ctx = await b.newContext({ bypassCSP: true, viewport: { width: 1200, height: 900 } });
    const page = await ctx.newPage();
    try {
      await auditViewAcrossThemes(page, 'LessonTeachingScriptView', cssBundle, teachingScriptMarkup);
      await auditViewAcrossThemes(page, 'SessionModal', cssBundle, sessionModalMarkup);

      const docs = [];
      for (const theme of EXPORT_THEMES) {
        docs.push({
          name: `Teaching Script HTML [${theme}]`,
          html: window.AlloModules.LessonTeachingScriptView.helpers.buildScriptHtml(scriptVersion, { isDraft: true, grade: '5th Grade', subject: 'Science', readingTheme: theme })
        });
        docs.push({
          name: `Socratic Study Sheet HTML [${theme}]`,
          html: window.AlloModules.SocraticRigor.buildSocraticStudySheetHtml({
            studentName: 'Jordan',
            topic: 'Watershed Filtration',
            explanation: 'Wetland roots slow fast runoff so sediment settles before reaching rivers.',
            score: 90,
            proficiencyBand: 'Proficient',
            criteria: { accuracy: { score: 4, note: 'Clear mechanism.' }, clarity: { score: 4, note: 'Student-friendly wording.' } },
            feedback: 'Strong explanation grounded in lesson evidence.',
            nextStep: 'Add one example of an estuary habitat.',
            readingTheme: theme
          })
        });
        docs.push({
          name: `Socratic Classroom Sheets HTML [${theme}]`,
          html: window.AlloModules.SocraticRigor.buildClassroomStudySheetsHtml([
            {
              studentName: 'Jordan',
              topic: 'Watershed Filtration',
              explanation: 'Wetland roots slow fast runoff so sediment settles out.',
              score: 90,
              proficiencyBand: 'Proficient',
              criteria: { accuracy: { score: 4, note: 'Clear mechanism.' } }
            }
          ], { classLabel: 'Period 2 Science — Watersheds', readingTheme: theme })
        });
      }
      docs.push({
        name: 'Gemini Bridge Print HTML',
        html: window.AlloModules.GeminiBridgeHelpers.buildBridgeMessagePrintHtml({
          english: 'Your child designed a clear watershed model today and shared thoughtful questions.',
          translated: 'Su hijo diseñó hoy un modelo claro de cuenca hidrográfica y compartió buenas preguntas.',
          language: 'Spanish',
          languageName: 'Español',
          terms: [{ word: 'Watershed', definition: 'Land area that drains rainwater into a shared river.' }]
        }, { title: 'Classroom Bridge Message' })
      });

      for (const doc of docs) {
        expect(doc.html, `${doc.name} missing CSP`).toContain("default-src 'none'");
        expect(doc.html, `${doc.name} missing referrer`).toContain('name="referrer" content="no-referrer"');
        expect(doc.html, `${doc.name} missing <main>`).toMatch(/<main[\s>]/);
        expect(doc.html, `${doc.name} missing color-scheme`).toContain('color-scheme:');
        expect(doc.html, `${doc.name} missing print-color-adjust`).toContain('print-color-adjust:exact');
        expect(doc.html, `${doc.name} missing @media print`).toContain('@media print');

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

        expect(res.checked, `${doc.name} should inspect visible text`).toBeGreaterThan(3);
        expect(res.issues, `${doc.name} contrast issues: ${JSON.stringify(res.issues)}`).toEqual([]);
        expect(res.axeViolations, `${doc.name} axe violations: ${JSON.stringify(res.axeViolations)}`).toEqual([]);
      }
      expect(docs.length).toBe(31);
    } finally {
      await ctx.close();
    }
  }, 150_000);

  it('Wave 31C: zero --allo-rt-ink tokens remain repo-wide & all 5 fixed modals pass >=4.5:1 contrast & 0 axe violations across all 7 themes', async () => {
    const viewFiles = readdirSync(process.cwd()).filter(f => /^view_.*_source\.jsx$/.test(f));
    const offenders = viewFiles.filter(f => /--allo-rt-ink\b/.test(readFileSync(f, 'utf8')));
    expect(offenders, `Found broken --allo-rt-ink token in: ${offenders.join(', ')}`).toEqual([]);

    loadModuleOnce(() => window.AlloModules?.HintsModal, 'view_hints_modal_module.js');
    loadModuleOnce(() => window.AlloModules?.LearningHubModal, 'view_learning_hub_modal_module.js');
    loadModuleOnce(() => window.AlloModules?.StudentJoinPanel, 'view_student_join_panel_module.js');
    loadModuleOnce(() => window.AlloModules?.StudyTimerModal, 'view_study_timer_modal_module.js');
    loadModuleOnce(() => window.AlloModules?.VisualSupportsModal, 'view_visual_supports_modal_module.js');

    const HintsModal = window.AlloModules.HintsModal.HintsModal;
    const LearningHubModal = window.AlloModules.LearningHubModal.LearningHubModal;
    const StudentJoinPanel = window.AlloModules.StudentJoinPanel.StudentJoinPanel;
    const StudyTimerModal = window.AlloModules.StudyTimerModal.StudyTimerModal;
    const VisualSupportsModal = window.AlloModules.VisualSupportsModal.VisualSupportsModal;

    const hintsMarkup = renderToMarkup(HintsModal, {
      hintHistory: [
        { id: 'ht1', text: 'Break the watershed diagram into upstream, wetland, and estuary zones.', timestamp: Date.now() }
      ],
      history: [{ id: 'r1', type: 'simplified', title: 'Wetlands Reading' }],
      isGeneratingExtension: false,
      renderFormattedText: (s) => React.createElement('p', null, String(s || '')),
      handleApplyHint: () => {},
      handleGenerateLessonIdeas: () => {},
      handleSaveExtensionToHistory: () => {},
      handleSetShowHintsModalToFalse: () => {},
      t: realT,
    });

    const learningHubMarkup = renderToMarkup(LearningHubModal, {
      showLearningHub: true,
      isTeacherMode: true,
      userRole: 'teacher',
      setShowLearningHub: () => {},
      setShowStemLab: () => {},
      setShowStoryForge: () => {},
      setShowLitLab: () => {},
      setShowPoetTree: () => {},
      setShowSelHub: () => {},
      setShowResearchHub: () => {},
      setIsOpenGrooveOpen: () => {},
      setIsAlloHavenOpen: () => {},
      setIsLinguaPracticeOpen: () => {},
      setIsTestPrepHubOpen: () => {},
      setIsTimelineStudioOpen: () => {},
      setBridgeSendOpen: () => {},
      t: realT,
    });

    const studentJoinMarkup = renderToMarkup(StudentJoinPanel, {
      appId: 'alloflow-demo',
      isJoinPanelExpanded: true,
      joinCodeInput: 'FLOW42',
      joinAppIdInput: 'alloflow-demo',
      setJoinCodeInput: () => {},
      setJoinAppIdInput: () => {},
      joinClassSession: () => {},
      handleSetIsJoinPanelExpandedToFalse: () => {},
      handleSetIsJoinPanelExpandedToTrue: () => {},
      t: realT,
    });

    const studyTimerMarkup = renderToMarkup(StudyTimerModal, {
      studyDuration: 1500,
      studyTimeLeft: 900,
      customTimerMinutes: '25',
      studyTaskLabel: 'Read watershed passage and answer 2 check-in questions',
      isStudyTimerRunning: false,
      showTimerConfetti: false,
      formatTime: (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`,
      setCustomTimerMinutes: () => {},
      setIsStudyTimerRunning: () => {},
      setStudyDuration: () => {},
      setStudyTaskLabel: () => {},
      setStudyTimeLeft: () => {},
      handleSetShowStudyTimerModalToFalse: () => {},
      t: realT,
    });

    const visualSupportsMarkup = renderToMarkup(VisualSupportsModal, {
      showVisualSupports: true,
      vsTab: 'schedule',
      setShowVisualSupports: () => {},
      setVsTab: () => {},
      t: realT,
    });

    const cssBundle = [
      'allo-hints-modal-a11y-css',
      'allo-learning-hub-a11y-css',
      'allo-student-join-panel-a11y-css',
      'allo-study-timer-a11y-css',
      'allo-visual-supports-a11y-css'
    ].map(id => document.getElementById(id)?.textContent || '').join('\n');

    expect(cssBundle).toContain('[data-hints-modal="true"]');
    expect(cssBundle).toContain('[data-learning-hub-modal="true"]');
    expect(cssBundle).toContain('[data-student-join-panel="true"]');
    expect(cssBundle).toContain('[data-study-timer-modal="true"]');
    expect(cssBundle).toContain('[data-visual-supports-modal="true"]');

    const b = await getBrowser();
    const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
    try {
      await auditViewAcrossThemes(page, 'HintsModal', cssBundle, hintsMarkup);
      await auditViewAcrossThemes(page, 'LearningHubModal', cssBundle, learningHubMarkup);
      await auditViewAcrossThemes(page, 'StudentJoinPanel', cssBundle, studentJoinMarkup);
      await auditViewAcrossThemes(page, 'StudyTimerModal', cssBundle, studyTimerMarkup);
      await auditViewAcrossThemes(page, 'VisualSupportsModal', cssBundle, visualSupportsMarkup);
    } finally {
      await page.close();
    }
  }, 120_000);
});
