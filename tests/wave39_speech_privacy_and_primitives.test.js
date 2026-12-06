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
  .sr-only, .rhe-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
  .hidden { display: none; }
  .fixed { position: fixed; } .absolute { position: absolute; } .relative { position: relative; }
  .inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
  .flex { display: flex; } .inline-flex { display: inline-flex; } .grid { display: grid; } .block { display: block; }
  .flex-col { flex-direction: column; } .flex-wrap { flex-wrap: wrap; } .items-center { align-items: center; } .justify-between { justify-content: space-between; } .justify-center { justify-content: center; }
  .gap-4 { gap: 1rem; } .gap-3 { gap: 0.75rem; } .gap-2 { gap: 0.5rem; } .gap-1 { gap: 0.25rem; }
  .p-6 { padding: 1.5rem; } .p-5 { padding: 1.25rem; } .p-4 { padding: 1rem; } .p-3 { padding: 0.75rem; } .p-2 { padding: 0.5rem; }
  .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; } .px-5 { padding-left: 1.25rem; padding-right: 1.25rem; } .px-4 { padding-left: 1rem; padding-right: 1rem; } .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; } .px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }
  .py-12 { padding-top: 3rem; padding-bottom: 3rem; } .py-4 { padding-top: 1rem; padding-bottom: 1rem; } .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; } .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; } .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
  .w-full { width: 100%; } .min-h-11 { min-height: 2.75rem; } .min-w-11 { min-width: 2.75rem; }
  .rounded-3xl { border-radius: 1.5rem; } .rounded-2xl { border-radius: 1rem; } .rounded-xl { border-radius: 0.75rem; } .rounded-lg { border-radius: 0.5rem; } .rounded { border-radius: 0.25rem; } .rounded-full { border-radius: 9999px; }
  .border { border: 1px solid #cbd5e1; } .border-2 { border: 2px solid #cbd5e1; }
  .text-2xl { font-size: 1.5rem; } .text-xl { font-size: 1.25rem; } .text-lg { font-size: 1.125rem; } .text-base { font-size: 1rem; } .text-sm { font-size: 0.875rem; } .text-xs { font-size: 0.75rem; }
  .font-black { font-weight: 900; } .font-bold { font-weight: 700; } .font-semibold { font-weight: 600; } .font-medium { font-weight: 500; }
  .bg-white { background-color: #ffffff; } .bg-slate-50 { background-color: #f8fafc; } .bg-slate-50\\/80 { background-color: rgba(248,250,252,0.8); } .bg-slate-100 { background-color: #f1f5f9; } .bg-slate-200 { background-color: #e2e8f0; } .bg-slate-800 { background-color: #1e293b; } .bg-slate-900 { background-color: #0f172a; }
  .bg-indigo-50 { background-color: #eef2ff; } .bg-indigo-50\\/50 { background-color: rgba(238,242,255,0.5); } .bg-indigo-100 { background-color: #e0e7ff; } .bg-indigo-600 { background-color: #4f46e5; } .bg-indigo-700 { background-color: #4338ca; }
  .bg-emerald-50 { background-color: #ecfdf5; } .bg-emerald-50\\/70 { background-color: rgba(236,253,245,0.7); } .bg-emerald-100 { background-color: #d1fae5; } .bg-emerald-700 { background-color: #047857; }
  .bg-teal-50 { background-color: #f0fdfa; } .bg-teal-700 { background-color: #0f766e; }
  .bg-amber-50 { background-color: #fffbeb; } .bg-amber-50\\/80 { background-color: rgba(255,251,235,0.8); } .bg-amber-100 { background-color: #fef3c7; }
  .bg-sky-50 { background-color: #f0f9ff; } .bg-sky-700 { background-color: #0369a1; }
  .bg-red-50 { background-color: #fef2f2; } .bg-red-100 { background-color: #fee2e2; } .bg-red-700 { background-color: #b91c1c; }
  .bg-rose-50 { background-color: #fff1f2; } .bg-rose-700 { background-color: #be123c; }
  .text-white { color: #ffffff; } .text-slate-950 { color: #020617; } .text-slate-900 { color: #0f172a; } .text-slate-800 { color: #1e293b; } .text-slate-700 { color: #334155; } .text-slate-600 { color: #475569; } .text-slate-500 { color: #64748b; }
  .text-indigo-950 { color: #1e1b4b; } .text-indigo-900 { color: #312e81; } .text-indigo-800 { color: #3730a3; } .text-indigo-700 { color: #4338ca; }
  .text-amber-950 { color: #451a03; } .text-amber-900 { color: #78350f; } .text-emerald-900 { color: #064e3b; } .text-emerald-700 { color: #047857; } .text-red-900 { color: #7f1d1d; } .text-red-700 { color: #b91c1c; }
  .alloflow-skeleton { background-color: #e2e8f0; border-radius: 6px; }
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
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
  window.ResizeObserver = window.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
  global.ResizeObserver = window.ResizeObserver;
  window.AlloIcons = new Proxy({}, { get: (_, k) => makeIcon(String(k)) });
  for (const iconName of [
    'Eye', 'EyeOff', 'Copy', 'ImageIcon', 'CheckCircle', 'CheckCircle2', 'CheckSquare', 'Pencil', 'Globe', 'RefreshCw',
    'Sparkles', 'ChevronDown', 'ChevronUp', 'ChevronRight', 'ChevronLeft', 'ExternalLink', 'FileText', 'AlertTriangle', 'AlertCircle',
    'ClipboardList', 'Volume2', 'VolumeX', 'Mic', 'MicOff', 'Plus', 'Trash2', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'Undo2', 'Redo2',
    'X', 'XCircle', 'Loader2', 'Ban', 'Send', 'Check', 'BookOpen', 'Brain', 'Download', 'Filter', 'MessageSquare',
    'Users', 'Search', 'Printer', 'HelpCircle', 'Award', 'Clock', 'Cpu', 'Save', 'Info', 'Languages', 'Lightbulb', 'Lock', 'Unlock',
    'Pause', 'Play', 'Settings', 'Share2', 'Shield', 'ShieldCheck', 'ShieldAlert', 'Star', 'StopCircle', 'Tag', 'Wifi', 'WifiOff', 'Zap',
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
            if (el.closest('.sr-only, .rhe-sr-only, [hidden], style, script, svg')) continue;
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

describe('Wave 39 — Speech/Clinical Suites, Privacy/Governance Dialogs & Shared Primitives Parity', () => {
  it('Wave 39A: Lane A 4 speech, Live AAC, Research Educator & Maine SLD clinical suites pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    let registeredEducatorView = null;
    window.ResearchHub = {
      registerEducatorView: (def) => { registeredEducatorView = def; },
      auditJournal: () => ({
        score: 82,
        lane: 'scientific',
        loopBacks: 2,
        aiCalls: 3,
        flags: [],
        metrics: { evidenceCount: 4, claimCount: 2, revisionCount: 3 },
      }),
    };

    loadModuleOnce(() => Boolean(window.AlloModules?.SpeechSetup), 'speech_setup_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.LiveAac), 'live_aac_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.ResearchHubEducator), 'research_hub_educator_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.MaineSldPractice), 'maine_sld_practice_module.js');

    // 1. SpeechSetup (SpeechSetupPanel + ReadinessCard + DictationStudio)
    const ssPanelHtml = renderToMarkup(window.AlloModules.SpeechSetup.SpeechSetupPanel, {
      isOpen: true, onClose: () => {}, t: realT,
    });
    const ssCardHtml = renderToMarkup(window.AlloModules.SpeechSetup.ReadinessCard, {
      t: realT, onOpenSetup: () => {},
    });
    const ssStudioHtml = renderToMarkup(window.AlloModules.SpeechSetup.DictationStudio, {
      value: 'Plants absorb sunlight and carbon dioxide to make glucose.',
      onChange: () => {},
      onApplyToSource: () => {},
      t: realT,
    });
    const speechHtml = `<div class="space-y-4">${ssPanelHtml}${ssCardHtml}${ssStudioHtml}</div>`;

    // 2. LiveAac (LiveAacBoardDialog + MailboxImageStatus)
    const aacPayload = {
      package: {
        title: 'Science Lab Core Board',
        gridColumns: 3,
        pages: [{
          id: 'p1',
          title: 'Core Words',
          cells: [
            { id: 'c1', label: 'I want', speak: 'I want', kind: 'pronoun', color: '#fef3c7' },
            { id: 'c2', label: 'more', speak: 'more', kind: 'verb', color: '#dcfce7' },
            { id: 'c3', label: 'help', speak: 'help', kind: 'social', color: '#fce7f3' },
          ],
        }],
      },
    };
    const aacDialogHtml = renderToMarkup(window.AlloModules.LiveAac.LiveAacBoardDialog, {
      payload: aacPayload, onDismiss: () => {}, onSpeak: () => {}, t: realT,
    });
    const aacStatusHtml = renderToMarkup(window.AlloModules.LiveAac.MailboxImageStatus, {
      entry: { name: 'Alex', status: 'ready', delivery: { status: 'ready', sent: 2, total: 2 } },
      mailbox: {},
      t: realT,
    });
    const aacHtml = `<div class="space-y-4">${aacDialogHtml}<div>${aacStatusHtml}</div></div>`;

    // 3. ResearchHubEducator
    expect(registeredEducatorView && typeof registeredEducatorView.render === 'function').toBe(true);
    const rheHtml = renderToMarkup(() => registeredEducatorView.render({
      t: (k) => realT(k) || k,
      onExit: () => {},
      journal: {
        title: 'Stream Water Quality Inquiry',
        activeLane: 'scientific',
        scientific: {
          question: 'How does shade cover affect stream temperature?',
          models: [{ id: 'm1', text: 'More canopy shade reduces afternoon heating.' }],
          evidence: [{ id: 'e1', claim: 'Shaded reach was 3.4°C cooler.', source: 'Field thermometer log' }],
        },
        aiLog: [{ id: 'a1', step: 'question', prompt: 'Check hypothesis testability' }],
      },
    }));

    // 4. MaineSldPractice
    const msldHtml = renderToMarkup(window.AlloModules.MaineSldPractice.MaineSldPracticePanel, {
      onClose: () => {},
      t: (k, f) => realT(k) || f || k,
    });

    const extraCss = collectInjectedCss([
      'allo-speech-inline-a11y-css',
      'allo-live-aac-a11y-css',
      'allo-research-hub-educator-a11y-css',
    ]);
    expect(extraCss).toContain('[data-speech-readiness-card="true"]');
    expect(extraCss).toContain('[data-live-aac="true"]');
    expect(extraCss).toContain('[data-research-hub-educator="true"]');

    const views = [
      { name: 'SpeechSetup (Panel + Readiness + Dictation)', html: speechHtml },
      { name: 'LiveAac (BoardDialog + MailboxStatus)', html: aacHtml },
      { name: 'ResearchHubEducator (DashboardRoot)', html: rheHtml },
      { name: 'MaineSldPractice (Case Lab)', html: msldHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);

  it('Wave 39B: Lane B 4 privacy, governance, storage & quota dialogs pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.DeviceStorageModule), 'allo_device_storage_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.SensitiveWorkspace), 'sensitive_workspace_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.IdentifierRedaction), 'identifier_redaction_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.GeminiAPI), 'gemini_api_module.js');

    // 1. DeviceStorageModule probe dialog
    const probePanel = window.alloDeviceStorage.__openProbePanel();
    expect(probePanel).toBeTruthy();
    const dsHtml = probePanel.outerHTML;
    if (typeof probePanel._alloClose === 'function') probePanel._alloClose(false);
    else probePanel.remove();

    // 2. SensitiveWorkspace (Boundary locked + Indicator ready)
    const makeMockSwService = (phase) => ({
      init: () => Promise.resolve(),
      getStatus: () => ({ phase, epoch: 1, activeViews: 0, pending: false }),
      subscribe: () => () => {},
      attachView: () => () => {},
      lock: () => Promise.resolve(),
    });
    const swBoundaryHtml = renderToMarkup(window.AlloModules.SensitiveWorkspace.Boundary, {
      feature: 'mtss-triage',
      service: makeMockSwService('locked'),
      practiceDoor: {
        title: 'Practice with synthetic records',
        description: 'Try MTSS workflows safely using fictional sample data.',
        buttonLabel: 'Open practice lab',
        onOpen: () => {},
      },
      onClose: () => {},
    });
    const swIndicatorHtml = renderToMarkup(window.AlloModules.SensitiveWorkspace.Indicator, {
      service: makeMockSwService('ready'),
    });
    const swHtml = `<div class="space-y-4">${swBoundaryHtml}${swIndicatorHtml}</div>`;

    // 3. IdentifierRedaction SensitivePromptReview
    const irHtml = renderToMarkup(window.AlloModules.IdentifierRedaction.SensitivePromptReview, {
      React,
      review: {
        id: 1,
        label: 'BehaviorLens summary draft',
        prompt: '[STUDENT] requested a sensory break after a 15-minute independent reading block.',
        searchQuery: 'sensory break self-regulation strategy',
        analysis: {
          riskyNameParts: ['Hope'],
          unlistedTitledNames: ['Ms. Rivera'],
        },
        media: { mime: 'image/png' },
      },
      onAccept: () => ({ sent: true, changed: false }),
      onCancel: () => {},
    });

    // 4. GeminiAPI quota banner
    let quotaBannerHtml = '';
    try {
      const api = window.AlloModules.createGeminiAPI({
        apiKey: 'AIzaSyFakeKeyForWave39AuditOnly0000000',
        GEMINI_MODELS: { default: 'gemini-2.5-flash', fallback: 'gemini-2.5-flash', vision: 'gemini-2.5-flash', flash: 'gemini-2.5-flash', image: 'gemini-2.5-flash' },
        fetchWithExponentialBackoff: async () => {
          const err = new Error('HTTP 429 RESOURCE_EXHAUSTED: Quota exceeded for today.');
          err.status = 429;
          throw err;
        },
      });
      await api.callGeminiSingleAttempt('Test prompt', false).catch(() => {});
    } catch (_) {}
    const qBanner = document.getElementById('alloflow-quota-banner');
    expect(qBanner).toBeTruthy();
    quotaBannerHtml = qBanner.outerHTML;
    qBanner.remove();

    const extraCss = collectInjectedCss([
      'allo-device-storage-a11y-css',
      'allo-sensitive-workspace-a11y-css',
      'allo-identifier-redaction-a11y-css',
      'allo-quota-banner-a11y-css',
    ]);
    expect(extraCss).toContain('[data-allo-device-storage-confirm]');
    expect(extraCss).toContain('[data-sensitive-workspace="true"]');
    expect(extraCss).toContain('[data-identifier-redaction-dialog="true"]');
    expect(extraCss).toContain('#alloflow-quota-banner');

    const views = [
      { name: 'DeviceStorage (Probe Dialog)', html: dsHtml },
      { name: 'SensitiveWorkspace (Boundary + Indicator)', html: swHtml },
      { name: 'IdentifierRedaction (SensitivePromptReview)', html: irHtml },
      { name: 'GeminiAPI (Quota Banner)', html: quotaBannerHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);

  it('Wave 39C: Lane C 3 provenance, glossary tooltip & UI polish primitive modules pass WCAG 2.1 AA contrast & axe across all 7 themes', async () => {
    loadModuleOnce(() => Boolean(window.AlloModules?.ProvenanceModule), 'allo_provenance_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.TextUtilityHelpers), 'text_utility_helpers_module.js');
    loadModuleOnce(() => Boolean(window.AlloModules?.UIPolish), 'ui_polish_module.js');

    // 1. Provenance (WorkStoryPanel + CheckpointPanel + ProcessPanel + SupportFadePanel)
    const wsHtml = renderToMarkup(window.AlloModules.WorkStoryPanel, {
      model: {
        summary: 'Drafted across 2 writing sessions with read-aloud support.',
        whyTeacherSees: 'Shared so your teacher understands how you built your response.',
        useOurSupports: 'Using built-in reading and dictation tools is always encouraged.',
        lines: ['Opened activity', 'Used read-aloud twice'],
        collected: [{ type: 'session', what: 'Session count and active writing bursts' }],
        neverCollected: ['Keystrokes or browser history'],
        coverage: 'Covers this activity only.',
      },
      t: realT,
    });
    const cpHtml = renderToMarkup(window.AlloModules.CheckpointPanel, {
      question: {
        id: 'cp-1',
        sourceExcerpt: 'Plants use chlorophyll to capture light energy.',
        question: 'In your own words, why is chlorophyll important for a plant?',
      },
      choices: ['It captures sunlight', 'It stores water'],
      onAnswer: () => {},
      onDefer: () => {},
      onMisfit: () => {},
      t: realT,
    });
    const procHtml = renderToMarkup(window.AlloModules.ProcessPanel, {
      model: {
        present: true,
        summaryLine: '2 sessions · 14 active minutes · 6 drafting bursts',
        process: { sessions: 2, activeMinutes: 14, editBuckets: 6, pasteEvents: [] },
        integrity: { line: 'No large pasted blocks recorded.', disclaimer: 'Process records describe workflow only.' },
      },
      checkpoints: [{
        outcome: 'answered',
        answerText: 'Chlorophyll catches light so the plant can make sugar.',
        questionText: 'Why is chlorophyll important?',
        sourceExcerpt: 'Plants use chlorophyll to capture light energy.',
        supportsProvided: ['read aloud'],
      }],
    });
    const fadeHtml = renderToMarkup(window.AlloModules.Provenance.SupportFadePanel, {
      model: {
        ok: true,
        codename: 'Student A',
        periods: 3,
        teamNote: 'Review accommodation and scaffold trends alongside student feedback.',
        supports: [
          { support: 'Read-aloud audio', kind: 'access', change: { text: 'Used consistently across 3 sessions' } },
          { support: 'Sentence starters', kind: 'generative', change: { text: 'Gradually reduced in session 3' } },
        ],
        coverage: '3 recorded writing sessions.',
      },
      t: realT,
    });
    const provHtml = `<div class="space-y-4">${wsHtml}${cpHtml}${procHtml}${fadeHtml}</div>`;

    // 2. TextUtilityHelpers (GlossaryTermSpan with open tooltip)
    let tipHtml = '';
    const termHost = document.createElement('div');
    document.body.appendChild(termHost);
    const termRoot = ReactDOMClient.createRoot(termHost);
    try {
      act(() => {
        termRoot.render(React.createElement(window.AlloModules.TextUtilityHelpers.GlossaryTermSpan, {
          item: {
            term: 'Photosynthesis',
            def: 'The process plants use to convert light energy into chemical energy.',
            pos: 'noun',
            example: 'Leaves carry out photosynthesis during daylight.',
            translations: { Spanish: { term: 'Fotosíntesis', def: 'Proceso por el cual las plantas convierten la luz en energía.' } },
          },
          leveledTextLanguage: 'Spanish',
        }, 'Photosynthesis'));
      });
      const trigger = termHost.querySelector('.allo-glossary-term');
      if (trigger) act(() => { trigger.click(); });
      const tip = document.body.querySelector('[data-glossary-tooltip="true"]');
      tipHtml = `<div>${termHost.innerHTML}${tip ? tip.outerHTML : ''}</div>`;
    } finally {
      try { act(() => termRoot.unmount()); } catch (_) {}
      termHost.remove();
      document.querySelectorAll('[data-glossary-tooltip="true"]').forEach((n) => n.remove());
    }
    expect(tipHtml).toContain('data-glossary-tooltip="true"');

    // 3. UIPolish (EmptyState + LoadingSkeleton)
    const emptyHtml = renderToMarkup(window.AlloModules.UIPolish.EmptyState, {
      emoji: '📚',
      title: 'No saved activities yet',
      hint: 'Generate a reading passage or study guide to populate your workspace.',
      ctaLabel: 'Create first activity',
      onCta: () => {},
    });
    const skelHtml = renderToMarkup(window.AlloModules.UIPolish.LoadingSkeleton, {
      lines: 4, variant: 'card', ariaLabel: 'Loading lesson outline',
    });
    const polishHtml = `<div class="space-y-4">${emptyHtml}${skelHtml}</div>`;

    const extraCss = collectInjectedCss([
      'allo-provenance-a11y-css',
      'allo-text-utility-a11y-css',
      'allo-ui-polish-a11y-css',
    ]);
    expect(extraCss).toContain('[data-allo-provenance="true"]');
    expect(extraCss).toContain('[data-glossary-tooltip]');
    expect(extraCss).toContain('[data-allo-empty-state="true"]');

    const views = [
      { name: 'Provenance (WorkStory + Checkpoint + Process + SupportFade)', html: provHtml },
      { name: 'TextUtilityHelpers (GlossaryTermSpan + Tooltip)', html: tipHtml },
      { name: 'UIPolish (EmptyState + LoadingSkeleton)', html: polishHtml },
    ];

    const { totalAudits, failures } = await auditViewsAcrossThemes(views, extraCss);
    expect(totalAudits).toBe(views.length * THEMES.length);
    expect(failures, failures.join('\n')).toEqual([]);
  }, 120_000);
});
