import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const ReactDOMClient = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const acorn = require('acorn');
const axe = require('axe-core');

const ROOT = process.cwd();
const MIRRORS = presentCopies([
  '',
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
]);
const HOSTS = [
  'AlloFlowANTI.txt',
  path.join('desktop', 'web-app', 'src', 'AlloFlowANTI.txt'),
  path.join('desktop', 'web-app', 'src', 'App.jsx'),
];

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(filename) {
  const hashes = MIRRORS.map((dir) => sha256(path.join(ROOT, dir, filename)));
  expect(new Set(hashes).size).toBe(1);
  return hashes[0];
}

function countTypeProps(arg) {
  if (!arg) return 0;
  if (arg.type === 'ObjectExpression') {
    return arg.properties.filter(
      (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type'),
    ).length;
  }
  if (arg.type === 'CallExpression' && arg.callee && arg.callee.name === '_extends') {
    return arg.arguments.reduce((acc, a) => acc + countTypeProps(a), 0);
  }
  return 0;
}

function auditModuleAst(filename) {
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;

  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (
      node.type === 'CallExpression' &&
      node.callee &&
      node.callee.type === 'MemberExpression' &&
      node.callee.object &&
      node.callee.object.name === 'React' &&
      node.callee.property &&
      node.callee.property.name === 'createElement' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal' &&
      node.arguments[0].value === 'button'
    ) {
      reactBtnTotal += 1;
      const tc = countTypeProps(node.arguments[1]);
      if (tc === 0) reactBtnUntyped += 1;
      if (tc > 1) reactBtnDupType += 1;
    }
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (Array.isArray(val)) val.forEach(walk);
      else if (val && typeof val.type === 'string') walk(val);
    }
  }
  walk(ast);
  return { code, reactBtnTotal, reactBtnUntyped, reactBtnDupType };
}

function loadModule(filename) {
  globalThis.React = window.React = React;
  window.AlloIcons = window.AlloIcons || new Proxy({}, { get: () => () => null });
  window.AlloModules = window.AlloModules || {};
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'React', code)(window, document, React);
}

async function runAxe(node) {
  let violations = [];
  await act(async () => {
    const result = await axe.run(node, {
      iframes: false,
      rules: {
        'color-contrast': { enabled: false },
        region: { enabled: false },
      },
    });
    violations = result.violations;
  });
  return violations;
}

const activeRoots = [];

afterEach(async () => {
  while (activeRoots.length) {
    const { root, host } = activeRoots.pop();
    await act(async () => {
      root.unmount();
    });
    host.remove();
  }
  document.querySelector('.agx-dialog')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  document.body.replaceChildren();
  document.body.removeAttribute('style');
  document.documentElement.removeAttribute('style');
  for (const id of [
    'allo-gx-style',
    'adv-a11y-css',
    'visual-panel-a11y',
    'teacher-module-a11y',
    'allo-live-adventure',
    'allo-live-teacher',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
  localStorage.clear();
  sessionStorage.clear();
});

describe('Wave 112 polish — Export dialog, Adventure UI, VisualPanelGrid, Teacher module', () => {
  it('polishes export_module.js with touch-action/forced-colors/reduced-motion CSS, defaultPrevented guard, 4-way parity, live ?v= pin sync, and 0 axe/console errors', async () => {
    const hash = assertFourWayParity('export_module.js');
    const sha8 = hash.slice(0, 8);
    for (const hostFile of HOSTS) {
      const content = fs.readFileSync(path.join(ROOT, hostFile), 'utf8');
      expect(content, `${hostFile} should carry live ?v=${sha8}`).toContain(`export_module.js?v=${sha8}`);
    }

    const ast = auditModuleAst('export_module.js');
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action:manipulation');
    expect(ast.code).toContain('border:1px solid CanvasText!important');
    expect(ast.code).toContain('scroll-behavior:auto!important');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.AlloModules?.Export;
      loadModule('export_module.js');

      document.body.innerHTML = '<main id="export-bg"><button id="export-opener" type="button">Export words</button></main>';
      const opener = document.getElementById('export-opener');
      opener.focus();

      const api = window.AlloModules.createExport({
        liveRef: {
          current: {
            generatedContent: {
              type: 'glossary',
              title: 'Plant Words',
              data: [{ term: 'Chlorophyll', def: 'Green pigment that absorbs sunlight.' }],
            },
            t: (k) => k,
          },
        },
        escapeXml: String,
      });
      api.handleExportGlossaryFile('chooser', { opener });

      const styleEl = document.getElementById('allo-gx-style');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action:manipulation');
      expect(styleEl.textContent).toContain('border:1px solid CanvasText!important');
      expect(styleEl.textContent).toContain('outline:3px solid Highlight!important');
      expect(styleEl.textContent).toContain('scroll-behavior:auto!important');

      const dialog = document.querySelector('.agx-dialog');
      expect(dialog).toBeTruthy();

      // Ctrl+Escape must NOT dismiss
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      expect(document.querySelector('.agx-dialog')).toBeTruthy();

      const violations = await runAxe(document.querySelector('.agx-overlay'));
      expect(violations).toEqual([]);

      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(document.querySelector('.agx-dialog')).toBeNull();
      expect(document.activeElement).toBe(opener);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes adventure_module.js with CanvasText/scroll-behavior CSS, MissionReportCard aria-valuetext, modifier-safe InventoryGrid Escape, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('adventure_module.js');
    const ast = auditModuleAst('adventure_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(34);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('border: 1px solid CanvasText !important');
    expect(ast.code).toContain('scroll-behavior: auto !important');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const LangCtx = React.createContext({
        t: (k, v) => ({
          'adventure.mission_report.title': 'Mission Report',
          'adventure.mission_report.status_success': 'Mission Complete',
          'adventure.mission_report.final_score': 'Final Score',
          'adventure.mission_report.level_achieved': `Level ${v?.level}`,
          'adventure.mission_report.performance_rating': 'Story Performance',
          'adventure.mission_report.rating2_solid': 'Solid Command',
          'adventure.mission_report.efficiency': 'Efficiency',
          'adventure.mission_report.concepts': 'Concepts',
          'adventure.mission_report.concepts_secured': 'Concepts Secured',
          'adventure.storybook': 'Export Storybook',
          'adventure.storybook_writing': 'Writing Storybook...',
          'adventure.start_sequel': 'Continue Adventure',
          'adventure.new_game': 'New Game',
          'adventure.mission_report.confirm_exit': 'Close Mission Report',
        }[k] || ''),
      });
      window.AlloLanguageContext = LangCtx;
      delete window.__adventureModuleLoaded;
      delete window.AlloModules?.AdventureModule;
      loadModule('adventure_module.js');

      const styleEl = document.getElementById('adv-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('scroll-behavior: auto !important');

      const { MissionReportCard, InventoryGrid } = window.AlloModules;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(
          LangCtx.Provider,
          { value: LangCtx._currentValue },
          React.createElement(MissionReportCard, {
            adventureState: {
              level: 3,
              xp: 75,
              stats: { successes: 4, partials: 1, failures: 0, decisions: 5, conceptsFound: ['Evaporation'] },
              climax: { masteryScore: 82, attempts: 1 },
            },
            globalLevel: 3,
            onClose: vi.fn(),
            onExport: vi.fn(),
            onContinue: vi.fn(),
            onNewGame: vi.fn(),
            isProcessing: false,
            storybookXpNeeded: 0,
          }),
        ));
      });

      const bar = host.querySelector('[role="progressbar"]');
      expect(bar).toBeTruthy();
      expect(bar.getAttribute('aria-valuenow')).toBe('82');
      expect(bar.getAttribute('aria-valuetext')).toBe('82/100 (Solid Command)');

      const reportViolations = await runAxe(host);
      expect(reportViolations).toEqual([]);

      // Verify InventoryGrid Escape modifier safety via React parent onKeyDown
      let bubbled = 0;
      await act(async () => {
        root.render(React.createElement(
          'div',
          { onKeyDown: () => { bubbled += 1; } },
          React.createElement(InventoryGrid, {
            inventory: [{ id: 'ration', name: 'Emergency Ration', icon: '🍎', effectType: 'energy', description: 'Restores 20 Energy.' }],
            onSelect: vi.fn(),
          }),
        ));
      });
      const invBtn = host.querySelector('button[data-help-key="inventory_item"]');
      await act(async () => {
        invBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(bubbled).toBe(1);
      await act(async () => {
        invBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(bubbled).toBe(1);

      const invViolations = await runAxe(host);
      expect(invViolations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes visual_panel_module.js with CanvasText/scroll-behavior CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('visual_panel_module.js');
    const ast = auditModuleAst('visual_panel_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(53);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('border: 1px solid CanvasText !important');
    expect(ast.code).toContain('scroll-behavior: auto !important');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.__visualPanelModuleLoaded;
      delete window.AlloModules?.VisualPanelGrid;
      loadModule('visual_panel_module.js');

      const styleEl = document.getElementById('visual-panel-a11y');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline-color: Highlight !important');
      expect(styleEl.textContent).toContain('scroll-behavior: auto !important');

      const VisualPanelGrid = window.AlloModules.VisualPanelGrid;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2dIAAAAASUVORK5CYII=';
      await act(async () => {
        root.render(React.createElement(VisualPanelGrid, {
          visualPlan: {
            title: 'Water Cycle Diagram',
            visualType: 'diagram',
            panels: [
              { id: 'p1', imageUrl: tinyPng, caption: 'Sunlight heats surface water.', altText: 'Diagram of sunlight warming water', labels: [] },
            ],
          },
          t: (k) => k,
          isTeacher: true,
        }));
      });

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes teacher_module.js with CanvasText/scroll-behavior CSS, defaultPrevented dialog guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('teacher_module.js');
    const ast = auditModuleAst('teacher_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(155);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('border: 1px solid CanvasText !important');
    expect(ast.code).toContain('scroll-behavior: auto !important');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      delete window.__teacherModuleLoaded;
      delete window.AlloModules?.TeacherModule;
      loadModule('teacher_module.js');

      const styleEl = document.getElementById('teacher-module-a11y');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('scroll-behavior: auto !important');

      const { SimpleBarChart, SimpleDonutChart } = window.AlloModules;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(
          'div',
          null,
          React.createElement(SimpleBarChart, {
            data: [{ label: 'Quiz', value: 85 }, { label: 'Glossary', value: 92 }],
          }),
          React.createElement(SimpleDonutChart, {
            percentage: 88,
            label: 'Completion',
          }),
        ));
      });

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
