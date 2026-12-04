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

// Minimal icon stubs so AnnotationSuite renders realistic SVG elements
const makeIcon = (name) => function IconStub(props = {}) {
  const { size = 14, className = '', ...rest } = props;
  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2,
      className,
      'data-icon': name,
      'aria-hidden': 'true',
      ...rest,
    },
    React.createElement('circle', { cx: 12, cy: 12, r: 9 }),
  );
};
window.AlloIcons = new Proxy({}, { get: (_, k) => makeIcon(String(k)) });

let browser;
const activeRoots = [];

afterAll(async () => {
  while (activeRoots.length) {
    const { root, host } = activeRoots.pop();
    try { act(() => root.unmount()); } catch (_) {}
    try { host.remove(); } catch (_) {}
  }
  await browser?.close();
}, 60_000);

async function getBrowser() {
  if (!browser) browser = await chromium.launch({ headless: true });
  return browser;
}

function loadAnnotationSuite() {
  if (!window.AlloModules?.AnnotationSuite) {
    const code = readFileSync(resolve(process.cwd(), 'annotation_suite_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(code)();
  }
  return window.AlloModules.AnnotationSuite;
}

function loadSimplifiedView() {
  if (!window.AlloModules?.SimplifiedView) {
    const code = readFileSync(resolve(process.cwd(), 'view_simplified_module.js'), 'utf8');
    // eslint-disable-next-line no-new-func
    new Function(code)();
  }
  return window.AlloModules.SimplifiedView;
}

function renderToHtml(element, afterMount) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  act(() => {
    root.render(element);
  });
  if (typeof afterMount === 'function') {
    act(() => {
      afterMount(host);
    });
  }
  activeRoots.push({ root, host });
  return host.innerHTML;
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
  function contrastColors(fgStr, bgEl) {
    const fgRaw = parseRgba(fgStr) || [0, 0, 0, 1];
    const bg = effectiveBg(bgEl);
    const fg = blendOver(fgRaw, bg);
    const l1 = relLum(fg), l2 = relLum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function auditAllVisibleText(root) {
    const issues = [];
    let checked = 0;
    const nodes = root.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,label,summary,figcaption,li,strong,em,input,select,textarea,div');
    for (const el of nodes) {
      if (el.closest('[hidden]') || el.classList.contains('sr-only')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
      if (el.hasAttribute('data-anno-swatch') || el.hasAttribute('data-anno-width-bar') || el.hasAttribute('data-rubric-bar-fill')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      // Only audit elements with direct visible text (or form inputs/selects with value)
      const isFormControl = el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA';
      let directText = '';
      if (isFormControl) {
        if (el.type === 'checkbox' || el.type === 'range' || el.type === 'color' || el.type === 'file') continue;
        directText = (el.value || el.options?.[el.selectedIndex]?.text || '').trim();
      } else {
        for (const child of el.childNodes) {
          if (child.nodeType === 3) directText += child.nodeValue;
        }
        directText = directText.trim();
      }
      if (!directText || /^[•·✕×]$/.test(directText)) continue;
      // Skip emoji-only tokens
      if (!/[A-Za-z0-9]/.test(directText)) continue;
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
  .relative{position:relative;} .absolute{position:absolute;} .static{position:static;}
  .w-full{width:100%;} .w-80{width:20rem;} .w-72{width:18rem;} .w-60{width:15rem;} .w-6{width:1.5rem;} .w-2{width:.5rem;} .w-px{width:1px;}
  .h-6{height:1.5rem;} .h-4{height:1rem;} .h-2{height:.5rem;} .h-1\\.5{height:.375rem;} .h-3{height:.75rem;}
  .min-h-11{min-height:2.75rem;} .min-w-11{min-width:2.75rem;} .min-h-6{min-height:1.5rem;} .min-w-6{min-width:1.5rem;}
  .p-5{padding:1.25rem;} .p-4{padding:1rem;} .p-3{padding:.75rem;} .p-2\\.5{padding:.625rem;} .p-2{padding:.5rem;} .p-1\\.5{padding:.375rem;} .p-1{padding:.25rem;}
  .px-4{padding-left:1rem;padding-right:1rem;} .px-3{padding-left:.75rem;padding-right:.75rem;} .px-2\\.5{padding-left:.625rem;padding-right:.625rem;} .px-2{padding-left:.5rem;padding-right:.5rem;} .px-1\\.5{padding-left:.375rem;padding-right:.375rem;} .px-1{padding-left:.25rem;padding-right:.25rem;}
  .py-2{padding-top:.5rem;padding-bottom:.5rem;} .py-1\\.5{padding-top:.375rem;padding-bottom:.375rem;} .py-1{padding-top:.25rem;padding-bottom:.25rem;} .py-0\\.5{padding-top:.125rem;padding-bottom:.125rem;}
  .m-0{margin:0;} .mb-6{margin-bottom:1.5rem;} .mb-4{margin-bottom:1rem;} .mb-3{margin-bottom:.75rem;} .mb-2{margin-bottom:.5rem;} .mb-1{margin-bottom:.25rem;}
  .mt-4{margin-top:1rem;} .mt-3{margin-top:.75rem;} .mt-2{margin-top:.5rem;} .mt-1{margin-top:.25rem;} .mx-1{margin-left:.25rem;margin-right:.25rem;} .ml-auto{margin-left:auto;}
  .flex{display:flex;} .inline-flex{display:inline-flex;} .inline-block{display:inline-block;} .block{display:block;}
  .flex-col{flex-direction:column;} .flex-wrap{flex-wrap:wrap;} .flex-1{flex:1 1 0%;} .flex-grow{flex-grow:1;} .shrink-0{flex-shrink:0;}
  .items-center{align-items:center;} .items-start{align-items:flex-start;} .justify-between{justify-content:space-between;} .justify-center{justify-content:center;}
  .gap-3{gap:.75rem;} .gap-2{gap:.5rem;} .gap-1\\.5{gap:.375rem;} .gap-1{gap:.25rem;} .gap-x-3{column-gap:.75rem;} .gap-y-1{row-gap:.25rem;}
  .space-y-4>*+*{margin-top:1rem;} .space-y-3>*+*{margin-top:.75rem;} .space-y-2>*+*{margin-top:.5rem;} .space-y-1\\.5>*+*{margin-top:.375rem;} .space-y-1>*+*{margin-top:.25rem;}
  .rounded-2xl{border-radius:1rem;} .rounded-xl{border-radius:.75rem;} .rounded-lg{border-radius:.5rem;} .rounded-md{border-radius:.375rem;} .rounded{border-radius:.25rem;} .rounded-full{border-radius:9999px;}
  .border{border:1px solid #cbd5e1;} .border-2{border:2px solid #cbd5e1;} .border-t{border-top:1px solid #cbd5e1;} .border-b{border-bottom:1px solid #cbd5e1;} .border-l-4{border-left:4px solid #cbd5e1;}
  .text-2xl{font-size:1.5rem;} .text-lg{font-size:1.125rem;} .text-base{font-size:1rem;} .text-sm{font-size:.875rem;} .text-xs{font-size:.75rem;} .text-\\[11px\\]{font-size:11px;} .text-\\[10px\\]{font-size:10px;}
  .font-black{font-weight:900;} .font-bold{font-weight:700;} .font-semibold{font-weight:600;} .font-medium{font-weight:500;} .italic{font-style:italic;} .underline{text-decoration:underline;} .uppercase{text-transform:uppercase;} .font-mono{font-family:ui-monospace,monospace;} .font-serif{font-family:Georgia,serif;}
  .bg-white{background-color:#ffffff;} .bg-white\\/95{background-color:rgba(255,255,255,.95);} .bg-white\\/90{background-color:rgba(255,255,255,.9);}
  .bg-slate-50{background-color:#f8fafc;} .bg-slate-100{background-color:#f1f5f9;} .bg-slate-200{background-color:#e2e8f0;} .bg-slate-700{background-color:#334155;} .bg-slate-800{background-color:#1e293b;} .bg-slate-900\\/90{background-color:rgba(15,23,42,.9);}
  .bg-indigo-50{background-color:#eef2ff;} .bg-indigo-50\\/50{background-color:rgba(238,242,255,.5);} .bg-indigo-100{background-color:#e0e7ff;} .bg-indigo-200{background-color:#c7d2fe;} .bg-indigo-600{background-color:#4f46e5;} .bg-indigo-700{background-color:#4338ca;}
  .bg-emerald-50{background-color:#ecfdf5;} .bg-emerald-100{background-color:#d1fae5;} .bg-emerald-700{background-color:#047857;}
  .bg-green-50{background-color:#f0fdf4;} .bg-green-100{background-color:#dcfce7;} .bg-green-500{background-color:#22c55e;}
  .bg-amber-50{background-color:#fffbeb;} .bg-amber-100{background-color:#fef3c7;}
  .bg-yellow-100{background-color:#fef9c3;}
  .bg-orange-50{background-color:#fff7ed;} .bg-orange-100{background-color:#ffedd5;} .bg-orange-700{background-color:#c2410c;}
  .bg-blue-50{background-color:#eff6ff;} .bg-blue-400{background-color:#60a5fa;}
  .bg-sky-50{background-color:#f0f9ff;} .bg-sky-100{background-color:#e0f2fe;}
  .bg-red-50{background-color:#fef2f2;} .bg-red-100{background-color:#fee2e2;} .bg-red-400{background-color:#f87171;} .bg-red-500{background-color:#ef4444;} .bg-red-700{background-color:#b91c1c;}
  .bg-fuchsia-100{background-color:#fae8ff;}
  .border-slate-100{border-color:#f1f5f9;} .border-slate-200{border-color:#e2e8f0;} .border-slate-300{border-color:#cbd5e1;} .border-slate-400{border-color:#94a3b8;} .border-slate-700{border-color:#334155;}
  .border-indigo-100{border-color:#e0e7ff;} .border-indigo-200{border-color:#c7d2fe;} .border-indigo-300{border-color:#a5b4fc;}
  .border-emerald-100{border-color:#d1fae5;} .border-emerald-200{border-color:#a7f3d0;}
  .border-green-200{border-color:#bbf7d0;} .border-amber-200{border-color:#fde68a;} .border-yellow-200{border-color:#fef08a;}
  .border-orange-100{border-color:#ffedd5;} .border-orange-200{border-color:#fed7aa;}
  .border-red-100{border-color:#fee2e2;} .border-red-200{border-color:#fecaca;} .border-red-300{border-color:#fca5a5;}
  .border-fuchsia-300{border-color:#f0abfc;} .border-sky-200{border-color:#bae6fd;} .border-sky-300{border-color:#7dd3fc;}
  .text-white{color:#ffffff;} .text-slate-900{color:#0f172a;} .text-slate-800{color:#1e293b;} .text-slate-700{color:#334155;} .text-slate-600{color:#475569;} .text-slate-200{color:#e2e8f0;}
  .text-indigo-950{color:#1e1b4b;} .text-indigo-900{color:#312e81;} .text-indigo-800{color:#3730a3;} .text-indigo-700{color:#4338ca;} .text-indigo-600{color:#4f46e5;} .text-indigo-300{color:#a5b4fc;}
  .text-emerald-900{color:#064e3b;} .text-emerald-800{color:#065f46;} .text-emerald-700{color:#047857;}
  .text-green-900{color:#14532d;} .text-green-800{color:#166534;} .text-green-700{color:#15803d;} .text-green-300{color:#86efac;}
  .text-amber-950{color:#451a03;} .text-amber-900{color:#78350f;} .text-amber-800{color:#92400e;} .text-amber-700{color:#b45309;}
  .text-yellow-900{color:#713f12;} .text-yellow-300{color:#fde047;}
  .text-orange-900{color:#7c2d12;} .text-orange-800{color:#9a3412;} .text-orange-700{color:#c2410c;}
  .text-red-800{color:#991b1b;} .text-red-700{color:#b91c1c;}
  .text-fuchsia-800{color:#86198f;} .text-sky-800{color:#075985;} .text-teal-700{color:#0f766e;} .text-teal-300{color:#5eead4;} .text-blue-900{color:#1e3a8a;}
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

describe('Wave 26 — Annotation Suite & Simplified Reading WCAG/Theme QA', () => {
  it('Wave 26A: Annotation Suite live components pass >=4.5:1 contrast & 0 axe violations across all 7 themes', async () => {
    const Suite = loadAnnotationSuite();
    const annoCss = document.getElementById('alloflow-anno-suite-styles')?.textContent || '';
    expect(annoCss).toContain('[data-annotation-suite]');
    expect(annoCss).toContain('[data-allo-note-expanded="true"]');

    const sampleAnnotations = [
      { id: 'a1', kind: 'highlight', color: 'yellow', tag: 'Key Idea', text: 'Photosynthesis converts sunlight into stored chemical energy.', rects: [{ x: 12, y: 12, w: 280, h: 18 }], author: 'teacher', createdAt: '2026-12-03T12:00:00Z' },
      { id: 'a2', kind: 'highlight', color: 'blue', tag: 'Vocabulary', text: 'Chloroplasts absorb blue and red wavelengths efficiently.', rects: [{ x: 12, y: 38, w: 260, h: 18 }], author: 'student', authorName: 'Maya', createdAt: '2026-12-03T12:05:00Z' },
      { id: 'a3', kind: 'note', color: 'yellow', x: 10, y: 10, content: 'Remember to compare light-dependent reactions with the Calvin cycle.', author: 'teacher', createdAt: '2026-12-03T12:10:00Z' },
      { id: 'a4', kind: 'note', color: 'pink', x: 10, y: 10, content: 'Why do leaves turn orange in autumn when chlorophyll breaks down?', author: 'student', authorName: 'Maya', createdAt: '2026-12-03T12:15:00Z' },
      { id: 'a5', kind: 'voice', x: 10, y: 10, audioBase64: 'data:audio/webm;base64,AAAA', durationSec: 12, author: 'student', authorName: 'Maya', createdAt: '2026-12-03T12:20:00Z' },
    ];

    const html = renderToHtml(
      React.createElement(
        'main',
        { 'data-annotation-suite': 'true', className: 'space-y-4' },
        React.createElement('h1', { className: 'text-2xl font-bold' }, 'Annotation Suite QA Harness'),
        // Toolbars across active modes (note, highlight, voice, draw) using real `mode` prop
        React.createElement(
          'div',
          { className: 'flex flex-wrap items-center gap-1' },
          React.createElement(Suite.Toolbar, {
            mode: 'note', noteColor: 'yellow', isTeacher: true,
            onModeChange: () => {}, onPickNoteColor: () => {}, onPickNoteTemplate: () => {},
          }),
        ),
        React.createElement(
          'div',
          { className: 'flex flex-wrap items-center gap-1' },
          React.createElement(Suite.Toolbar, {
            mode: 'highlight', highlightColor: 'green', highlightScheme: 'close_reading', isTeacher: true,
            onModeChange: () => {}, onPickHighlightColor: () => {}, onPickHighlightScheme: () => {},
          }),
        ),
        React.createElement(
          'div',
          { className: 'flex flex-wrap items-center gap-1' },
          React.createElement(Suite.Toolbar, {
            mode: 'voice', isTeacher: true, onModeChange: () => {},
          }),
        ),
        React.createElement(
          'div',
          { className: 'flex flex-wrap items-center gap-1' },
          React.createElement(Suite.Toolbar, {
            mode: 'draw', drawColor: 'violet', drawWidth: 3, drawShape: 'freehand', isTeacher: true,
            onModeChange: () => {}, onPickDrawColor: () => {}, onPickDrawWidth: () => {}, onPickDrawShape: () => {},
          }),
        ),
        // Workspace chrome controls (Undo, List, Save, Import)
        React.createElement(
          'div',
          { className: 'flex flex-wrap items-center gap-2' },
          React.createElement('button', { type: 'button', 'data-anno-toolbar-btn': 'true', className: 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-white text-slate-700 border-slate-300' }, 'Undo'),
          React.createElement(
            'button',
            { type: 'button', 'data-anno-toolbar-btn': 'true', 'aria-pressed': 'true', className: 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-indigo-100 text-indigo-800 border-indigo-300' },
            React.createElement('span', null, 'List'),
            React.createElement('span', { 'data-anno-count-badge': 'true', className: 'text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-700 text-white' }, '5'),
          ),
          React.createElement('button', { type: 'button', 'data-anno-toolbar-btn': 'true', className: 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-white text-slate-700 border-slate-300' }, 'Save annotations'),
          React.createElement('button', { type: 'button', 'data-anno-toolbar-btn': 'true', className: 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-white text-slate-700 border-slate-300' }, 'Import'),
        ),
        // Sidebar
        React.createElement(Suite.Sidebar, {
          annotations: sampleAnnotations,
          isTeacher: true,
          onFocus: () => {},
          onDelete: () => {},
          onClose: () => {},
          onImport: () => {},
        }),
        // Expanded NoteBubbles across all 4 colors (using real `a` prop + click-open!)
        React.createElement(
          'div',
          { className: 'flex flex-wrap gap-3 relative', style: { minHeight: '220px' }, 'data-test-notes': 'true' },
          ['yellow', 'blue', 'pink', 'green'].map((color, idx) =>
            React.createElement(Suite.NoteBubble, {
              key: color,
              a: { id: 'nb-' + color, kind: 'note', color, x: idx * 270, y: 0, content: 'Color note ' + color + ' sample reflection text.', author: idx % 2 === 0 ? 'teacher' : 'student', authorName: 'Maya', createdAt: '2026-12-03T12:00:00Z' },
              onChange: () => {},
              onDelete: () => {},
            }),
          ),
        ),
        // Expanded VoiceNoteBubble + RecordingOverlay (using real `a` prop + click-open!)
        React.createElement(
          'div',
          { className: 'relative', style: { minHeight: '160px' }, 'data-test-voice': 'true' },
          React.createElement(Suite.VoiceNoteBubble, {
            a: { id: 'vn1', kind: 'voice', x: 0, y: 0, audioBase64: 'data:audio/webm;base64,AAAA', durationSec: 14, author: 'student', authorName: 'Maya', createdAt: '2026-12-03T12:20:00Z' },
            onDelete: () => {},
          }),
          React.createElement(Suite.RecordingOverlay, {
            x: 300, y: 0, elapsedSec: 8, onStop: () => {}, onCancel: () => {},
          }),
        ),
      ),
      (host) => {
        host.querySelectorAll('[data-test-notes] [data-allo-anno="true"][role="button"], [data-test-voice] [data-allo-anno="true"][role="button"]').forEach(el => el.click());
      },
    );
    expect(html).toContain('data-anno-sub-bar="true"');
    expect(html).toContain('data-allo-note-expanded="true"');
    expect(html).toContain('data-allo-voice-expanded="true"');

    const br = await getBrowser();
    const page = await br.newPage({ viewport: { width: 1280, height: 1400 } });
    let totalChecked = 0;
    try {
      for (const theme of THEMES) {
        await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttrs}><head><style>${UTILITY_SHIM}\n${annoCss}</style></head><body class="${theme.bodyCls}">${html}</body></html>`);
        // Open the Study Synthesis <details> drawer so its tags, recall cards, and export link are audited too
        await page.evaluate(() => {
          document.querySelectorAll('details').forEach(d => { d.open = true; });
        });
        await page.addScriptTag({ content: axe.source });
        const result = await page.evaluate(async (helper) => {
          // eslint-disable-next-line no-new-func
          const fn = new Function('root', helper + '; return auditAllVisibleText(root);');
          const contrast = fn(document.body);
          const axeRes = await window.axe.run(document.body, {
            rules: {
              // Live components include intentional duplicate demo toolbars in one test page
              'duplicate-id': { enabled: false },
              'duplicate-id-active': { enabled: false },
              'duplicate-id-aria': { enabled: false },
            },
          });
          return {
            checked: contrast.checked,
            issues: contrast.issues,
            axeViolations: axeRes.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, html: v.nodes[0]?.html?.slice(0, 120) })),
          };
        }, CONTRAST_HELPER_SOURCE);

        totalChecked += result.checked;
        expect(result.issues, `AnnotationSuite contrast issues in ${theme.name}: ${JSON.stringify(result.issues)}`).toEqual([]);
        expect(result.axeViolations, `AnnotationSuite axe violations in ${theme.name}: ${JSON.stringify(result.axeViolations)}`).toEqual([]);
      }
      expect(totalChecked).toBeGreaterThan(250);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 26B: Simplified Reading panels, dialogs, selection bar & edit box pass >=4.5:1 contrast, SVG >=3:1 & 0 axe violations across all 7 themes', async () => {
    loadSimplifiedView();
    const viewSource = readFileSync(resolve(process.cwd(), 'view_simplified_source.jsx'), 'utf8');
    // Verify Wave 26B source contracts
    expect(viewSource).toContain('data-teacher-tools-panel="true"');
    expect(viewSource).toContain('data-simplified-level-check="true"');
    expect(viewSource).toContain('data-simplified-rigor-check="true"');
    expect(viewSource).toContain('data-simplified-dialog="definition"');
    expect(viewSource).toContain('data-simplified-dialog="phonics"');
    expect(viewSource).toContain('data-simplified-dialog="revision"');
    expect(viewSource).toContain('data-simplified-selection-menu="true"');
    expect(viewSource).toContain('data-simplified-selection-bar="true"');
    expect(viewSource).toContain('data-simplified-selection-pill="true"');
    expect(viewSource).toContain('data-simplified-edit-box="true"');
    expect(viewSource).toContain('data-rubric-bar-fill="true"');
    expect(viewSource).toContain('<Plus size={12} className="text-green-300"');
    expect(viewSource).toContain("isAligned ? 'text-green-700' : 'text-slate-600'");

    const simplifiedCss = document.getElementById('allo-chunk-mood-css')?.textContent || '';
    expect(simplifiedCss).toContain('data-simplified-level-check="true"');
    expect(simplifiedCss).toContain('data-simplified-selection-bar="true"');

    // Realistic SimplifiedView DOM covering every panel, dialog, status bar, and tool
    const readerFixture = `
      <main data-adapted-reader="true" class="space-y-4">
        <div data-reading-card="true" class="rounded-xl border border-slate-200 bg-white p-5 border-l-4">
          <div data-reader-metadata="true" class="flex flex-wrap gap-2 mb-3">
            <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">Grade 6</span>
            <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">English</span>
            <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">240 words</span>
          </div>
          <h1 class="text-2xl font-bold text-slate-900 mb-2">Photosynthesis and Energy Flow</h1>
          <p class="text-base text-slate-800 mb-3">Plants capture light energy inside chloroplasts and convert carbon dioxide and water into glucose.</p>

          <div data-reader-primary-tools="true" class="flex flex-wrap gap-2 p-2 rounded-xl border border-slate-200 bg-slate-50 mb-3">
            <button type="button" aria-pressed="true" class="min-h-11 px-3 py-1.5 rounded-full bg-indigo-700 text-white text-xs font-bold">Read</button>
            <button type="button" aria-pressed="false" class="min-h-11 px-3 py-1.5 rounded-full border border-slate-300 bg-white text-slate-700 text-xs font-bold">Define</button>
            <button type="button" aria-pressed="false" class="min-h-11 px-3 py-1.5 rounded-full border border-slate-300 bg-white text-slate-700 text-xs font-bold">Listen</button>
            <button type="button" data-simplified-download-html="true" class="min-h-11 px-3 py-2 rounded-lg border border-indigo-300 bg-indigo-50 text-sm font-bold text-indigo-900">Reading Copy HTML</button>
          </div>

          <div data-reading-mode-status="true" role="status" class="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-900 mb-3">
            <strong>Define mode:</strong> Tap any word to see a student-friendly definition and syllables.
          </div>

          <div data-reader-display-panel="true" class="rounded-xl border border-slate-200 bg-white p-3 mb-3 flex flex-wrap gap-2">
            <span class="text-xs font-bold text-slate-700">Display options</span>
            <button type="button" aria-pressed="true" class="min-h-11 px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-bold">Comfortable</button>
            <button type="button" aria-pressed="false" class="min-h-11 px-3 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold">Paragraph focus</button>
          </div>

          <div data-reader-practice-panel="true" class="rounded-xl border border-slate-200 bg-white p-3 mb-3">
            <div data-cloze-word-card="true" class="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <label for="cloze-1" class="block text-sm font-bold text-slate-800 mb-1">Fill in the blank:</label>
              <input id="cloze-1" type="text" value="chloroplast" class="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900" />
            </div>
            <div data-a11y-overlay="nonmodal-status" class="mt-2">
              <div role="status" class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">Session complete! You filled all blanks accurately.</div>
            </div>
          </div>

          <section data-section-prompts="true" class="rounded-xl border border-slate-200 bg-slate-50 p-3 mb-3">
            <h2 class="text-sm font-bold text-slate-800 mb-1">Pause and check</h2>
            <p class="text-sm text-slate-700 mb-2">How does sunlight help plants build glucose?</p>
            <button type="button" data-section-think-toggle="true" class="min-h-11 text-sm font-semibold text-indigo-800 underline">Show hint</button>
          </section>

          <section data-adapted-word-help="true" class="rounded-xl border border-indigo-200 bg-white p-3 mb-3">
            <h2 class="text-sm font-bold text-indigo-900">Word Help List</h2>
            <p class="text-sm text-slate-700">Chloroplast: the plant cell part where photosynthesis takes place.</p>
          </section>

          <section data-teacher-setup="true" class="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
            <div data-reader-purpose="true" class="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p class="text-sm text-slate-700"><strong>UDL Goal:</strong> Support independent comprehension while preserving grade-level concepts.</p>
            </div>
            <div data-teacher-tools-panel="true" class="rounded-xl border border-indigo-200 bg-white p-3 space-y-3">
              <div class="flex flex-wrap gap-2">
                <button type="button" class="min-h-11 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-indigo-700 border border-slate-400">Duplicate</button>
                <button type="button" class="min-h-11 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-indigo-700 border border-slate-400">Check Level</button>
                <button type="button" class="min-h-11 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-indigo-700 border border-slate-400">Rigor Report</button>
              </div>
              <p data-word-pictures-prep-status="true" role="status" class="text-xs font-medium text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2">Prepared pictures for 4 key terms.</p>
              <div data-relevel="auto" role="status" class="flex flex-wrap items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
                <span class="font-bold uppercase">Re-leveled automatically</span>
                <span>Measured grade 8.4 to 6.2 (target Grade 6).</span>
                <button type="button" class="min-h-11 ml-auto rounded-full border border-indigo-300 bg-white px-3 py-1 text-xs font-bold text-indigo-700">Undo re-level</button>
              </div>
              <div data-complexity-status="within-target" class="flex flex-wrap items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-900">
                <span class="font-bold uppercase">Measured reading level</span>
                <span class="font-mono font-bold text-sm">6.2</span>
                <span class="font-semibold">Within the target range for Grade 6</span>
              </div>
              <div data-level-stale="true" role="status" class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <strong>Reading-level measurement needs refresh.</strong> Use Check Level before relying on a verdict.
              </div>
              <details data-teacher-reading-review="true" open class="rounded-xl border border-indigo-200 bg-white p-3 space-y-3">
                <summary class="min-h-11 py-2 text-sm font-bold text-indigo-900">Review and adjust text</summary>
                <div data-help-key="simplified_complexity_slider" class="bg-white p-3 rounded-lg border border-indigo-100">
                  <label class="block text-xs font-bold text-indigo-700 uppercase mb-2">Adjust Relative Complexity</label>
                  <button type="button" data-apply-complexity="true" class="min-h-11 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-bold text-white">Apply text change</button>
                </div>
                <div data-simplified-level-check="true" class="bg-indigo-50 border border-indigo-100 p-4 rounded-lg space-y-2">
                  <h3 class="font-bold text-indigo-900 text-sm flex justify-between">Level Analysis <span class="text-xs bg-indigo-200 text-indigo-900 px-2 py-0.5 rounded-full">Grade 6</span></h3>
                  <div class="bg-white p-3 rounded-lg border border-indigo-100 space-y-2">
                    <div class="flex justify-between text-xs"><span class="font-bold text-slate-700">Sentence Structure</span><span class="font-mono font-bold text-green-700">0</span></div>
                    <div class="relative h-2 bg-slate-100 rounded-full"><div data-rubric-bar-fill="true" class="bg-green-500 h-2 rounded-full" style="width:30%"></div></div>
                    <p class="text-xs text-slate-600 italic">Clear clauses match target grade.</p>
                  </div>
                  <div class="flex gap-2">
                    <span class="text-xs font-bold px-2 py-0.5 rounded border bg-green-100 text-green-800 border-green-200">Aligned</span>
                    <span class="text-xs font-bold px-2 py-0.5 rounded border bg-yellow-100 text-yellow-900 border-yellow-200">Slightly Complex</span>
                  </div>
                </div>
                <div data-simplified-rigor-check="true" class="bg-emerald-50 border border-emerald-100 p-4 rounded-lg space-y-2">
                  <h3 class="font-bold text-emerald-900 text-sm">Standards Rigor Check</h3>
                  <div class="flex gap-2">
                    <span class="text-xs font-bold px-2 py-0.5 rounded border bg-green-100 text-green-800 border-green-200">Aligned</span>
                    <span class="text-xs font-bold px-2 py-0.5 rounded border bg-orange-100 text-orange-900 border-orange-200">Needs Detail</span>
                  </div>
                  <p class="text-sm text-red-700 bg-red-50 p-2 rounded border border-red-100">Missing detail: include cellular respiration contrast.</p>
                  <div class="bg-white p-3 rounded border border-emerald-200">
                    <p class="text-xs font-bold text-emerald-700 uppercase">Suggestion</p>
                    <p class="text-sm text-slate-600 italic">Add one sentence linking glucose to ATP.</p>
                    <button type="button" class="min-h-11 text-xs font-bold bg-emerald-700 text-white px-3 py-1.5 rounded-full">Apply and Regenerate</button>
                  </div>
                </div>
              </details>
            </div>
          </section>

          <div data-simplified-edit-box="true" class="w-full bg-white border border-orange-200 rounded-lg mt-3">
            <div class="flex flex-wrap items-center gap-1 p-2 bg-orange-50 border-b border-orange-100">
              <button type="button" class="min-w-11 min-h-11 inline-flex items-center justify-center p-1.5 rounded text-orange-800 font-bold text-xs">H1</button>
              <button type="button" class="min-w-11 min-h-11 inline-flex items-center justify-center p-1.5 rounded text-orange-800 font-bold text-xs">H2</button>
              <button type="button" class="min-w-11 min-h-11 inline-flex items-center justify-center p-1.5 rounded text-orange-800 font-bold text-xs">H3</button>
            </div>
            <textarea aria-label="Edit simplified text" class="w-full bg-white p-4 text-lg text-slate-800">Plants convert sunlight into chemical energy.</textarea>
          </div>
        </div>

        <!-- Interactive Dialogs & Selection Bar -->
        <div class="flex flex-wrap gap-3">
          <div role="dialog" aria-label="Word Help Card" data-word-help-card="true" class="rounded-xl border-2 border-indigo-200 bg-white p-4 text-slate-900 w-80">
            <h2 class="text-lg font-bold text-indigo-900">Chloroplast</h2>
            <p class="text-xs font-semibold text-indigo-700">Word help from your teacher</p>
            <p class="text-base mt-1">Tiny structure inside plant cells that captures light.</p>
            <div class="mt-2 flex gap-2">
              <button type="button" class="min-h-11 rounded-lg border border-indigo-300 bg-white px-3 text-sm font-semibold text-indigo-900">Hear the word</button>
              <button type="button" data-word-help-card-more="true" class="min-h-11 px-1 text-sm text-indigo-800 underline">More about this word</button>
            </div>
          </div>

          <div role="dialog" aria-label="Definition Dialog" data-simplified-dialog="definition" class="bg-white p-4 rounded-xl border-2 border-indigo-200 w-80">
            <h2 class="font-bold text-indigo-900 text-lg">Glucose</h2>
            <p class="text-sm text-slate-800 bg-slate-50 p-2 rounded border border-slate-100 mt-2">A simple sugar that plants make for energy.</p>
            <div data-dictionary-panel="true" class="mt-2 bg-slate-50 p-2 rounded border border-slate-100">
              <a href="#dict" class="text-xs underline text-indigo-800">Wiktionary source</a>
            </div>
          </div>

          <div role="dialog" aria-label="Phonics Dialog" data-simplified-dialog="phonics" class="bg-white p-5 rounded-xl border-2 border-emerald-200 w-80">
            <h2 class="font-black text-emerald-900 text-2xl">Photosynthesis</h2>
            <div class="bg-emerald-50 p-3 rounded-lg border border-emerald-100 mt-2">
              <div class="text-xs font-bold text-emerald-700 uppercase">Phonetic Spelling</div>
              <div class="text-lg font-serif italic text-slate-700">/foh-toh-SIN-thuh-sis/</div>
            </div>
            <div class="bg-slate-50 p-3 rounded border border-slate-100 mt-2 flex gap-1">
              <span class="bg-white px-1.5 rounded border border-slate-400 text-sm font-bold text-slate-700">pho</span>
              <span class="bg-white px-1.5 rounded border border-slate-400 text-sm font-bold text-slate-700">to</span>
            </div>
          </div>

          <div role="dialog" aria-label="Revision Dialog" data-simplified-dialog="revision" class="bg-white p-4 rounded-xl border border-indigo-200 w-80">
            <h2 class="font-bold text-slate-700 text-xs uppercase">Simplified Revision</h2>
            <div class="text-base text-slate-800 bg-slate-50 p-3 rounded border border-slate-100 my-2">Plants use sunlight to make food inside their leaves.</div>
            <button type="button" class="min-h-11 w-full bg-indigo-600 text-white text-xs font-bold px-3 py-2 rounded-lg">Replace in Text</button>
          </div>

          <div role="dialog" aria-label="Selected Passage Menu" data-simplified-selection-menu="true" class="flex flex-col gap-1 items-center">
            <button type="button" data-selection-close="true" class="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900">Close</button>
            <div data-simplified-selection-pill="true" class="bg-slate-900/90 text-white text-xs px-2.5 py-0.5 rounded-full border border-slate-700">"carbon dioxide"</div>
            <div data-simplified-selection-bar="true" class="bg-slate-800 text-white rounded-2xl p-1 flex items-center gap-1">
              <button type="button" class="min-h-11 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">Explain</button>
              <button type="button" data-selection-add-term="true" class="min-h-11 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
                <svg data-add-term-icon="true" width="12" height="12" viewBox="0 0 24 24" class="text-green-300" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" /></svg>
                Add term
              </button>
            </div>
          </div>
        </div>
      </main>
    `;

    const br = await getBrowser();
    const page = await br.newPage({ viewport: { width: 1280, height: 1800 } });
    let totalChecked = 0;
    try {
      for (const theme of THEMES) {
        await page.setContent(`<!doctype html><html lang="en" ${theme.htmlAttrs}><head><style>${UTILITY_SHIM}\n${simplifiedCss}</style></head><body class="${theme.bodyCls}">${readerFixture}</body></html>`);
        await page.addScriptTag({ content: axe.source });
        const result = await page.evaluate(async (helper) => {
          // eslint-disable-next-line no-new-func
          const fn = new Function('root', helper + '; const c = auditAllVisibleText(root); const icon = document.querySelector("[data-add-term-icon]"); const iconRatio = icon ? contrastColors(getComputedStyle(icon).color, icon.closest("[data-simplified-selection-bar]")) : 0; return { ...c, iconRatio };');
          const res = fn(document.body);
          const axeRes = await window.axe.run(document.body);
          return {
            checked: res.checked,
            issues: res.issues,
            iconRatio: Number(res.iconRatio.toFixed(2)),
            axeViolations: axeRes.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, html: v.nodes[0]?.html?.slice(0, 120) })),
          };
        }, CONTRAST_HELPER_SOURCE);

        totalChecked += result.checked;
        expect(result.issues, `SimplifiedView contrast issues in ${theme.name}: ${JSON.stringify(result.issues)}`).toEqual([]);
        expect(result.iconRatio, `Add-term icon contrast in ${theme.name}`).toBeGreaterThanOrEqual(3.0);
        expect(result.axeViolations, `SimplifiedView axe violations in ${theme.name}: ${JSON.stringify(result.axeViolations)}`).toEqual([]);
      }
      expect(totalChecked).toBeGreaterThan(250);
    } finally {
      await page.close();
    }
  }, 60_000);

  it('Wave 26C: simplifiedBuildReadingHtml exports print-hardened CSP HTML passing >=4.5:1 & 0 axe violations across all 10 themes', async () => {
    const SimplifiedView = loadSimplifiedView();
    const buildReadingHtml = SimplifiedView.helpers?.buildReadingHtml;
    expect(typeof buildReadingHtml).toBe('function');

    const ALL_10_THEMES = ['default', 'warm', 'sepia', 'blue', 'green', 'rose', 'dyslexia', 'dim', 'dark', 'highContrast'];
    const br = await getBrowser();
    const ctx = await br.newContext({ viewport: { width: 900, height: 800 }, bypassCSP: true });
    const page = await ctx.newPage();
    let totalChecked = 0;

    try {
      for (const readingTheme of ALL_10_THEMES) {
        const exported = buildReadingHtml({
          title: 'Photosynthesis Reading Copy',
          text: 'Plants use light energy to build glucose from water and carbon dioxide.\n\nThis process releases oxygen into the atmosphere.',
          gradeLevel: 'Grade 6',
          language: 'English',
          readingTheme,
        });
        expect(exported).toContain("Content-Security-Policy");
        expect(exported).toContain('print-color-adjust:exact');
        expect(exported).toContain('@media print{:root{color-scheme:light}');
        expect(exported).not.toMatch(/opacity:\s*\.?[78]/);
        if (readingTheme === 'dark' || readingTheme === 'highContrast') {
          expect(exported).toContain('color-scheme:dark');
        } else {
          expect(exported).toContain('color-scheme:light');
        }

        await page.setContent(exported);
        await page.addScriptTag({ content: axe.source });
        const result = await page.evaluate(async (helper) => {
          // eslint-disable-next-line no-new-func
          const fn = new Function('root', helper + '; return auditAllVisibleText(root);');
          const contrast = fn(document.body);
          const axeRes = await window.axe.run(document.body);
          return {
            checked: contrast.checked,
            issues: contrast.issues,
            axeViolations: axeRes.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
          };
        }, CONTRAST_HELPER_SOURCE);

        totalChecked += result.checked;
        expect(result.issues, `Export HTML contrast issues in ${readingTheme}: ${JSON.stringify(result.issues)}`).toEqual([]);
        expect(result.axeViolations, `Export HTML axe violations in ${readingTheme}: ${JSON.stringify(result.axeViolations)}`).toEqual([]);
      }
      expect(totalChecked).toBeGreaterThanOrEqual(70);
    } finally {
      await ctx.close();
    }
  }, 60_000);
});
