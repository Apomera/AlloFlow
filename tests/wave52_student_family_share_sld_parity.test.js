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
window.useState = React.useState;
window.useEffect = React.useEffect;
window.useRef = React.useRef;
window.useMemo = React.useMemo;
window.useCallback = React.useCallback;
window.useContext = React.useContext;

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
  'BookOpen', 'ClipboardList', 'Copy', 'ExternalLink', 'Eye', 'EyeOff', 'FolderDown', 'Maximize',
  'Printer', 'Share2', 'Sparkles', 'Trash2', 'X', 'Check', 'CheckCircle', 'AlertTriangle',
  'Volume2', 'VolumeX', 'Sliders', 'Send', 'Download', 'FileText', 'RefreshCw', 'Award',
  'ChevronDown', 'ChevronUp', 'ShieldCheck', 'Users', 'ArrowRight', 'Edit3', 'Save', 'Clock',
]) {
  window[iconName] = makeIcon(iconName);
  globalThis[iconName] = window[iconName];
}
window.sanitizeHtml = (s) => String(s || '');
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
window.AlloLanguageContext = React.createContext({ t: (k, p) => realT(k, p) || k, language: 'English' });
window.AlloThemeContext = React.createContext({ theme: 'light', colorOverlay: 'none' });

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

function renderToMarkup(element, afterRender = null) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  let html = '';
  try {
    act(() => {
      root.render(element);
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
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,legend,summary,figcaption,li,strong,em,b,th,td,input,select,textarea,div,code,kbd,dt,dd,output,small,pre');
    for (const el of nodes) {
      if (el.closest('[hidden]') || el.classList.contains('sr-only') || el.classList.contains('msld-hidden') || el.closest('[aria-hidden="true"]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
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
          text: directText.slice(0, 70),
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
  .theme-contrast{background:#000000;color:#ffffff;}
  ${RT_TOKENS}
  [data-reading-theme="warm"] body,[data-reading-theme="sepia"] body,[data-reading-theme="dim"] body{background:var(--allo-rt-bg);color:var(--allo-rt-fg);}
  [data-reading-theme="dark"] body{background:#0f172a;color:#f8fafc;}
  [data-reading-theme="highContrast"] body{background:#000000;color:#ffffff;}
  .fixed,.msld{position:static !important;height:auto !important;}
  .msld-shell{height:auto !important;}
  .msld-table-wrap{max-height:none !important;}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
  .hidden{display:none;}
  .relative{position:relative;} .sticky{position:static;}
  .w-full{width:100%;} .max-w-md{max-width:28rem;} .max-w-lg{max-width:32rem;} .max-w-xl{max-width:36rem;} .max-w-2xl{max-width:42rem;} .max-w-3xl{max-width:48rem;} .max-w-4xl{max-width:56rem;}
  .min-h-11,.min-h-\\[44px\\]{min-height:44px;} .min-w-11,.min-w-\\[44px\\]{min-width:44px;}
  .p-6{padding:1.5rem;} .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2{padding:.5rem;}
  .px-5{padding-left:1.25rem;padding-right:1.25rem;} .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;}
  .py-3{padding-top:.75rem;padding-bottom:.75rem;} .py-2\\.5{padding-top:.625rem;padding-bottom:.625rem;} .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .grid{display:grid;} .block{display:block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .items-center{align-items:center;} .items-start{align-items:flex-start;} .justify-between{justify-content:space-between;} .justify-center{justify-content:center;}
  .gap-4{gap:1rem;} .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;}
  .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;}
  .text-2xl{font-size:1.5rem;} .text-xl{font-size:1.25rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;}
  .bg-white{background-color:#ffffff;} .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;}
  .bg-slate-700{background-color:#334155;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900{background-color:#0f172a;} .bg-slate-950{background-color:#020617;}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;} .bg-indigo-950{background-color:#1e1b4b;}
  .bg-violet-100{background-color:#ede9fe;} .bg-violet-700{background-color:#6d28d9;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-600{background-color:#059669;} .bg-emerald-700{background-color:#047857;} .bg-emerald-800{background-color:#065f46;} .bg-emerald-950{background-color:#022c22;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-700{background-color:#15803d;} .bg-green-800{background-color:#166534;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;} .bg-amber-600{background-color:#d97706;} .bg-amber-700{background-color:#b45309;} .bg-amber-800{background-color:#92400e;} .bg-amber-950{background-color:#451a03;}
  .bg-rose-50{background-color:#fff1f2;} .bg-rose-100{background-color:#ffe4e6;} .bg-rose-600{background-color:#e11d48;} .bg-rose-700{background-color:#be123c;} .bg-rose-800{background-color:#9f1239;} .bg-rose-950{background-color:#4c0519;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-sky-700{background-color:#0369a1;} .bg-cyan-50{background-color:#ecfeff;} .bg-blue-50{background-color:#eff6ff;} .bg-orange-50{background-color:#fff7ed;} .bg-yellow-50{background-color:#fefce8;} .bg-red-50{background-color:#fef2f2;}
  .bg-black\\/40{background-color:rgba(0,0,0,.4);} .bg-slate-900\\/90{background-color:rgba(15,23,42,.9);}
  .text-white{color:#ffffff;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-500{color:#475569;} .text-slate-300{color:#cbd5e1;} .text-slate-200{color:#e2e8f0;} .text-slate-100{color:#f1f5f9;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;} .text-indigo-100{color:#e0e7ff;}
  .text-violet-900{color:#4c1d95;} .text-violet-800{color:#5b21b6;} .text-violet-700{color:#6d28d9;}
  .text-emerald-950{color:#022c22;} .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;} .text-emerald-100{color:#d1fae5;}
  .text-green-900{color:#14532d;} .text-green-800{color:#166534;} .text-green-700{color:#15803d;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;} .text-amber-100{color:#fef3c7;}
  .text-rose-900{color:#881337;} .text-rose-800{color:#9f1239;} .text-rose-700{color:#be123c;} .text-rose-600{color:#e11d48;} .text-rose-100{color:#ffe4e6;}
  .text-red-900{color:#7f1d1d;} .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;}
  .text-sky-900{color:#0c4a6e;} .text-sky-800{color:#075985;} .text-sky-700{color:#0369a1;} .text-cyan-900{color:#164e63;} .text-cyan-800{color:#155e75;}
`;

const THEMES = [
  { name: 'light', htmlClass: '', dataTheme: '', rt: '' },
  { name: 'dark', htmlClass: 'dark theme-dark', dataTheme: 'dark', rt: '' },
  { name: 'rtDark', htmlClass: '', dataTheme: '', rt: 'dark' },
  { name: 'highContrast', htmlClass: 'theme-contrast', dataTheme: 'high-contrast', rt: 'highContrast' },
  { name: 'warm', htmlClass: '', dataTheme: '', rt: 'warm' },
  { name: 'sepia', htmlClass: '', dataTheme: '', rt: 'sepia' },
  { name: 'dim', htmlClass: '', dataTheme: '', rt: 'dim' },
];

let cachedAppCss = '';
function getAppStylesCss() {
  if (cachedAppCss) return cachedAppCss;
  loadModuleOnce(() => Boolean(window.AlloModules?.AppStyles), 'app_styles_module.js');
  const AppStylesMod = window.AlloModules.AppStyles;
  const AppStylesComp = typeof AppStylesMod === 'function' ? AppStylesMod : (AppStylesMod.AppStyles || AppStylesMod.AppStylesStatic);
  const html = renderToMarkup(React.createElement(AppStylesComp, { theme: 'light', isHighContrast: false }));
  cachedAppCss = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((x) => x[1]).join('\n');
  return cachedAppCss;
}

function collectInjectedCss(ids) {
  return ids.map((id) => document.getElementById(id)?.textContent || '').filter(Boolean).join('\n');
}

const QR_SVG = '<svg role="img" aria-labelledby="w52-qr-title" viewBox="0 0 100 100" width="120" height="120"><title id="w52-qr-title">Homework assignment QR code</title><rect width="100" height="100" fill="#ffffff"/><rect x="10" y="10" width="28" height="28" fill="#000000"/><rect x="62" y="10" width="28" height="28" fill="#000000"/><rect x="10" y="62" width="28" height="28" fill="#000000"/><rect x="46" y="46" width="18" height="18" fill="#000000"/></svg>';

async function auditMarkupInTheme(page, title, markup, extraCss, theme) {
  const docHtml = `<!doctype html>
<html lang="en" class="${theme.htmlClass}" ${theme.dataTheme ? `data-theme="${theme.dataTheme}"` : ''} ${theme.rt ? `data-reading-theme="${theme.rt}"` : ''}>
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>${UTILITY_SHIM}</style>
<style>${getAppStylesCss()}</style>
<style>${extraCss}</style>
</head>
<body class="${theme.htmlClass}" ${theme.dataTheme ? `data-theme="${theme.dataTheme}"` : ''} ${theme.rt ? `data-reading-theme="${theme.rt}"` : ''}>
<main id="wave52-stage">${markup}</main>
</body>
</html>`;
  await page.setContent(docHtml, { waitUntil: 'load' });
  await page.addScriptTag({ content: axe.source });
  return page.evaluate(({ helperSrc }) => {
    // eslint-disable-next-line no-eval
    eval(helperSrc);
    const root = document.getElementById('wave52-stage');
    // eslint-disable-next-line no-undef
    const contrast = auditAllVisibleText(root);
    return window.axe.run(root, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
      rules: {
        region: { enabled: false },
        'page-has-heading-one': { enabled: false },
        'landmark-one-main': { enabled: false },
        'heading-order': { enabled: false },
        'nested-interactive': { enabled: false },
      },
    }).then((res) => ({
      checked: contrast.checked,
      contrastIssues: contrast.issues,
      axeViolations: res.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.slice(0, 4).map((n) => n.html.slice(0, 120)),
      })),
    }));
  }, { helperSrc: CONTRAST_HELPER_SOURCE });
}

describe('Wave 52 — Student Interaction, Family Announcements, Share Session Surfaces & Maine SLD Case Lab (70 live Chromium audits)', () => {
  it('Lane A: DraftFeedbackInterface (Writing & Revision), StudentSubmitModal & FamilyAnnouncements Compose — 28 live Chromium audits', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.StudentSubmitModal), 'student_interaction_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.FamilyAnnouncements?.FamilyAnnouncementsPanel), 'family_announcements_module.js');
    const { StudentSubmitModal, DraftFeedbackInterface } = window.AlloModules;
    const { FamilyAnnouncementsPanel } = window.AlloModules.FamilyAnnouncements;

    localStorage.setItem('alloflow_famann_draft_v1', JSON.stringify({
      title: 'Spring Science Fair Night',
      date: '2026-05-14',
      text: 'Families are invited to our Science Fair in the gymnasium from 5:30 PM to 7:00 PM. Interpreters will be available at the main entrance.',
      translations: { es: 'Las familias estan invitadas a nuestra Feria de Ciencias en el gimnasio de 5:30 PM a 7:00 PM.' },
    }));

    const views = [
      {
        name: 'DraftFeedbackInterface — Writing',
        markup: renderToMarkup(React.createElement(DraftFeedbackInterface, {
          status: 'writing',
          draftCount: 1,
          draftText: 'Plants convert sunlight, water, and carbon dioxide into sugar inside chloroplasts.',
          setDraftText: () => {},
          onSubmit: () => {},
          onCancel: () => {},
          rubricCriteria: ['Explain how sunlight drives glucose production', 'Cite one lab observation'],
        })),
      },
      {
        name: 'StudentSubmitModal',
        markup: renderToMarkup(React.createElement(StudentSubmitModal, {
          isOpen: true,
          onClose: () => {},
          onSubmit: () => {},
          currentNickname: 'River-Fox',
          submissionMethod: 'session',
          submissionContext: 'session',
          history: [
            { id: 'h1', title: 'Photosynthesis Reading', type: 'simplified', completed: true },
            { id: 'h2', title: 'Cell Organelles Quick Check', type: 'quiz', score: 4, total: 5 },
          ],
        })),
      },
      {
        name: 'DraftFeedbackInterface — Revision',
        markup: renderToMarkup(React.createElement(DraftFeedbackInterface, {
          status: 'revision',
          draftCount: 2,
          draftText: 'Chloroplasts absorb sunlight and convert water and carbon dioxide into glucose and oxygen.',
          setDraftText: () => {},
          onSubmit: () => {},
          onCancel: () => {},
          rubricCriteria: ['Explain how sunlight drives glucose production', 'Cite one lab observation'],
          gradingDetails: {
            passed: false,
            metCount: 1,
            totalCriteria: 2,
            summary: 'Strong explanation of light energy conversion; add one concrete measurement from your leaf-disk trial.',
            criteriaResults: [
              { criterion: 'Explain how sunlight drives glucose production', met: true, feedback: 'Clearly connects light energy, water, and CO2 to glucose.' },
              { criterion: 'Cite one lab observation', met: false, feedback: 'Include the number of floating leaf disks after 10 minutes.' },
            ],
          },
        })),
      },
      {
        name: 'FamilyAnnouncements — Compose',
        markup: renderToMarkup(React.createElement(FamilyAnnouncementsPanel, {
          onClose: () => {},
          t: () => '',
          addToast: () => {},
          callGemini: null,
        })),
      },
    ];

    const extraCss = collectInjectedCss(['allo-student-interaction-a11y-css', 'allo-famann-a11y-css']);
    expect(extraCss).toContain('[data-student-interaction="true"]');
    expect(extraCss).toContain('[data-famann-root="true"]');

    const br = await getBrowser();
    const ctx = await br.newContext({ viewport: { width: 1360, height: 1000 } });
    const page = await ctx.newPage();
    const failures = [];
    try {
      for (const v of views) {
        for (const theme of THEMES) {
          const res = await auditMarkupInTheme(page, `${v.name} [${theme.name}]`, v.markup, extraCss, theme);
          expect(res.checked, `${v.name} [${theme.name}] rendered visible text`).toBeGreaterThan(2);
          if (res.contrastIssues.length > 0 || res.axeViolations.length > 0) {
            failures.push({ view: v.name, theme: theme.name, contrast: res.contrastIssues.slice(0, 6), axe: res.axeViolations.slice(0, 4) });
          }
        }
      }
    } finally {
      await ctx.close();
    }
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 120_000);

  it('Lane B: FamilyAnnouncements Saved History, HomeworkQrDialogView & ClassMailboxSetupView — 21 live Chromium audits', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.FamilyAnnouncements?.FamilyAnnouncementsPanel), 'family_announcements_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.HomeworkQrDialogView), 'view_share_session_surfaces_module.js');
    const { FamilyAnnouncementsPanel } = window.AlloModules.FamilyAnnouncements;
    const { HomeworkQrDialogView, ClassMailboxSetupView } = window.AlloModules;

    localStorage.setItem('alloflow_famann_saved_v1', JSON.stringify([
      {
        id: 'ann-1',
        title: 'Field Trip Permission Reminder',
        date: '2026-05-10',
        text: 'Please return signed science museum forms by Thursday morning.',
        translations: { es: 'Por favor devuelva los formularios firmados antes del jueves por la manana.' },
        savedAt: Date.now() - 3600000,
      },
    ]));

    const noop = () => {};
    const iconPack = {
      BookOpen: makeIcon('BookOpen'), ClipboardList: makeIcon('ClipboardList'), Copy: makeIcon('Copy'),
      ExternalLink: makeIcon('ExternalLink'), Eye: makeIcon('Eye'), EyeOff: makeIcon('EyeOff'),
      FolderDown: makeIcon('FolderDown'), Maximize: makeIcon('Maximize'), Printer: makeIcon('Printer'),
      Share2: makeIcon('Share2'), Sparkles: makeIcon('Sparkles'), Trash2: makeIcon('Trash2'), X: makeIcon('X'),
    };

    const views = [
      {
        name: 'FamilyAnnouncements — Saved History',
        markup: renderToMarkup(React.createElement(FamilyAnnouncementsPanel, {
          onClose: noop,
          t: () => '',
          addToast: noop,
          callGemini: null,
        }), (host) => {
          const histBtn = [...host.querySelectorAll('button')].find((b) => /Saved|History/i.test(b.textContent || ''));
          if (histBtn) histBtn.click();
        }),
      },
      {
        name: 'HomeworkQrDialogView',
        markup: renderToMarkup(React.createElement(HomeworkQrDialogView, {
          ...iconPack,
          SharedAssignmentActivityPanel: () => null,
          addToast: noop,
          copyToClipboard: noop,
          createSelfContainedHomeworkLink: noop,
          homeworkQrDialogRef: React.createRef(),
          hostPackOnMailbox: noop,
          mbBusy: false,
          mbConfig: { url: 'https://script.google.com/macros/s/example/exec', v: 20 },
          printQrSheet: noop,
          qrShareError: false,
          qrShareModal: {
            type: 'assignment',
            title: 'Photosynthesis Lab Homework Pack',
            resourceCount: 3,
            resourceTitles: ['Simplified Reading', 'Vocabulary Flashcards', 'Exit Ticket Check'],
            aiPolicy: 'off',
            url: 'https://alloflow.edu/homework/photosynthesis-pack',
            expiresAt: Date.now() + 86400000 * 7,
            noQr: false,
          },
          qrShareSvg: QR_SVG,
          revokeHomeworkAssignment: noop,
          setQrShareModal: noop,
          t: () => '',
          testHomeworkAsStudent: noop,
        })),
      },
      {
        name: 'ClassMailboxSetupView',
        markup: renderToMarkup(React.createElement(ClassMailboxSetupView, {
          ...iconPack,
          addDirectionsToPack: noop,
          alloPersistMailboxConfig: noop,
          closeAllMailboxSessions: noop,
          connectMailbox: noop,
          copyMailboxScriptSource: noop,
          copyToClipboard: noop,
          deriveDirectionsDraft: noop,
          directionsDeriving: false,
          exportMailboxConfig: noop,
          importMailboxConfig: noop,
          mailboxScriptState: { status: 'ready' },
          mbAdminInput: '',
          mbBusy: false,
          mbConfig: { url: 'https://script.google.com/macros/s/example/exec', admin: 'admin-token', v: 20, latencyMs: 42 },
          mbDirectionsDraft: null,
          mbHwEvidence: {
            first: { uid: 's1', directionsId: 'd1', name: 'River-Sunrise', doneCount: 2, total: 3, xpEarned: 15, title: 'Lab Reflection', at: Date.now(), objectives: [{ done: true, confirmed: true, label: 'Read passage' }] },
          },
          mbLive: { code: 'BIO42', joinUrl: 'https://alloflow.edu/join/BIO42', aiPolicy: 'student-byok' },
          mbMode: 'sync',
          mbNow: Date.now(),
          mbQrSvg: QR_SVG,
          mbResumable: [],
          mbRoster: { first: { name: 'River-Sunrise', rtc: true, hand: true, at: Date.now() } },
          mbShowAdmin: false,
          mbStatus: 'Mailbox connected.',
          mbUrlInput: '',
          openStudentQrPreview: noop,
          printQrSheet: noop,
          requestEndLiveSession: noop,
          resumeMailboxLiveSession: noop,
          retryMailboxScriptSource: noop,
          rotateMailboxAdmin: noop,
          sendPackHome: noop,
          setMbAdminInput: noop,
          setMbConfig: noop,
          setMbDirectionsDraft: noop,
          setMbMode: noop,
          setMbPanelOpen: noop,
          setMbResumable: noop,
          setMbShowAdmin: noop,
          setMbStatus: noop,
          setMbUrlInput: noop,
          setShowDirectionsComposer: noop,
          setShowSessionModal: noop,
          shareFullPackToMailbox: noop,
          startMailboxLiveSession: noop,
          t: () => '',
        })),
      },
    ];

    const extraCss = collectInjectedCss(['allo-famann-a11y-css', 'allo-share-session-a11y-css']);
    expect(extraCss).toContain('[data-share-session-surface="true"]');

    const br = await getBrowser();
    const ctx = await br.newContext({ viewport: { width: 1360, height: 1000 } });
    const page = await ctx.newPage();
    const failures = [];
    try {
      for (const v of views) {
        for (const theme of THEMES) {
          const res = await auditMarkupInTheme(page, `${v.name} [${theme.name}]`, v.markup, extraCss, theme);
          expect(res.checked, `${v.name} [${theme.name}] rendered visible text`).toBeGreaterThan(5);
          if (res.contrastIssues.length > 0 || res.axeViolations.length > 0) {
            failures.push({ view: v.name, theme: theme.name, contrast: res.contrastIssues.slice(0, 6), axe: res.axeViolations.slice(0, 4) });
          }
        }
      }
    } finally {
      await ctx.close();
    }
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 120_000);

  it('Lane C: MaineSldPracticePanel (Case Record + State Requirements, Score Record Table, Form Reasoning) — 21 live Chromium audits', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.MaineSldPractice?.MaineSldPracticePanel), 'maine_sld_practice_module.js');
    const { MaineSldPracticePanel } = window.AlloModules.MaineSldPractice;

    const views = [
      {
        name: 'MaineSld — Case & State Requirements',
        markup: renderToMarkup(React.createElement(MaineSldPracticePanel, { onClose: () => {}, initialCaseId: 'alex', t: () => '' }), (host) => {
          const btn = [...host.querySelectorAll('button')].find((b) => /State requirements/i.test(b.textContent || ''));
          if (btn) btn.click();
        }),
      },
      {
        name: 'MaineSld — Score Record Table',
        markup: renderToMarkup(React.createElement(MaineSldPracticePanel, { onClose: () => {}, initialCaseId: 'alex', t: () => '' }), (host) => {
          const btn = [...host.querySelectorAll('button')].find((b) => /Score record/i.test(b.textContent || ''));
          if (btn) btn.click();
        }),
      },
      {
        name: 'MaineSld — Form Reasoning',
        markup: renderToMarkup(React.createElement(MaineSldPracticePanel, { onClose: () => {}, initialCaseId: 'alex', t: () => '' }), (host) => {
          const btn = [...host.querySelectorAll('button')].find((b) => /Form reasoning/i.test(b.textContent || ''));
          if (btn) btn.click();
        }),
      },
    ];

    const br = await getBrowser();
    const ctx = await br.newContext({ viewport: { width: 1360, height: 1000 } });
    const page = await ctx.newPage();
    const failures = [];
    try {
      for (const v of views) {
        for (const theme of THEMES) {
          const res = await auditMarkupInTheme(page, `${v.name} [${theme.name}]`, v.markup, '', theme);
          expect(res.checked, `${v.name} [${theme.name}] rendered visible text`).toBeGreaterThan(10);
          if (res.contrastIssues.length > 0 || res.axeViolations.length > 0) {
            failures.push({ view: v.name, theme: theme.name, contrast: res.contrastIssues.slice(0, 6), axe: res.axeViolations.slice(0, 4) });
          }
        }
      }
    } finally {
      await ctx.close();
    }
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 120_000);
});
