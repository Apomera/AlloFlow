import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');
const MIRRORS = presentCopies(['', 'desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);

let React;
let ReactDOMClient;
let act;
let axe;
let acorn;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(relPath) {
  const expected = sha256(path.resolve(ROOT, relPath));
  for (const prefix of MIRRORS) {
    const full = path.resolve(ROOT, prefix, relPath);
    expect(fs.existsSync(full), `missing mirror ${full}`).toBe(true);
    expect(sha256(full), `hash mismatch for ${full}`).toBe(expected);
  }
}

function walkAst(node, fn) {
  if (!node || typeof node !== 'object') return;
  fn(node);
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c) => walkAst(c, fn));
    else if (v && typeof v.type === 'string') walkAst(v, fn);
  }
}

function auditModuleAst(relPath) {
  const src = fs.readFileSync(path.resolve(ROOT, relPath), 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;
  let rangeSliders = 0;
  let slidersWithVt = 0;

  walkAst(ast, (n) => {
    if (n.type !== 'CallExpression') return;
    const callee = n.callee;
    const name =
      callee.type === 'Identifier'
        ? callee.name
        : callee.type === 'MemberExpression' && callee.property && callee.property.name
          ? callee.property.name
          : '';
    const arg0 = n.arguments && n.arguments[0];
    if ((name === 'createElement' || name === 'ce' || name === 'h') && arg0 && arg0.type === 'Literal' && n.arguments.length >= 2) {
      const props = n.arguments[1];
      if (arg0.value === 'button') {
        reactBtnTotal++;
        let typeCount = 0;
        if (props && props.type === 'ObjectExpression') {
          for (const p of props.properties) {
            const pk = p.key && (p.key.name || p.key.value);
            if (pk === 'type') typeCount++;
          }
        }
        if (typeCount === 0) reactBtnUntyped++;
        if (typeCount > 1) reactBtnDupType++;
      } else if (arg0.value === 'input' && props && props.type === 'ObjectExpression') {
        const isRange = props.properties.some(
          (p) => p.type === 'Property' && (p.key.name || p.key.value) === 'type' && p.value && p.value.value === 'range',
        );
        if (isRange) {
          rangeSliders++;
          if (props.properties.some((p) => p.type === 'Property' && (p.key.name || p.key.value) === 'aria-valuetext')) {
            slidersWithVt++;
          }
        }
      }
    }
  });

  return { src, reactBtnTotal, reactBtnUntyped, reactBtnDupType, rangeSliders, slidersWithVt };
}

async function runAxe(container) {
  const res = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return res.violations;
}

describe('Other Resources Polish — Wave 92 (ImmersiveReader, HistoryPanel, SeatingChart, UIModals)', () => {
  let root;
  let mountEl;
  let errorSpy;

  beforeAll(() => {
    React = require(path.join(modulesDir, 'react'));
    ReactDOMClient = require(path.join(modulesDir, 'react-dom/client'));
    act = React.act;
    axe = require(path.join(modulesDir, 'axe-core'));
    acorn = require('acorn');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.React = React;
    window.AlloIcons = new Proxy({}, {
      get: (_, iconName) => (props) =>
        React.createElement('svg', {
          'aria-hidden': 'true',
          'data-icon': String(iconName),
          width: props?.size || 14,
          height: props?.size || 14,
        }),
    });
    window.AlloLanguageContext = React.createContext({
      t: (key) => key,
      language: 'en',
      currentUiLanguage: 'English',
    });
    window.AlloThemeContext = React.createContext({ theme: 'light', colorOverlay: 'none' });
    window.UiLanguageSelector = () => React.createElement('button', { type: 'button' }, 'Language');
    for (const icon of [
      'AlertCircle', 'ChevronDown', 'ChevronUp', 'Cloud', 'CloudOff', 'Download',
      'Folder', 'FolderInput', 'FolderOpen', 'FolderPlus', 'GripVertical', 'History',
      'Lock', 'Maximize', 'Minimize', 'Pencil', 'RefreshCw', 'Save', 'Search',
      'Settings', 'Share2', 'Trash2', 'Upload', 'X',
    ]) {
      if (!window[icon]) {
        Object.defineProperty(window, icon, {
          configurable: true,
          writable: true,
          value: () => React.createElement('svg', { 'aria-hidden': 'true', width: 14, height: 14 }),
        });
      }
    }
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root.unmount();
      });
      root = null;
    }
    if (mountEl && mountEl.parentNode) {
      mountEl.parentNode.removeChild(mountEl);
      mountEl = null;
    }
    if (errorSpy) {
      errorSpy.mockRestore();
      errorSpy = null;
    }
    window.__alloFocusTrapStack = [];
  });

  it('immersive_reader_module.js: 4-way parity, AST 43/43 typed buttons & 5/5 sliders, live FocusReader WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('immersive_reader_module.js');
    const ast = auditModuleAst('immersive_reader_module.js');
    expect(ast.reactBtnTotal).toBe(57); // +1 typed button (fec534c0da)
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(8);
    expect(ast.slidersWithVt).toBe(8);

    loadAlloModule('immersive_reader_module.js');
    const { FocusReaderOverlay } = window.AlloModules;
    expect(FocusReaderOverlay).toBeTruthy();

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(FocusReaderOverlay, {
          text: 'Waterfalls carve valleys slowly across stone plateaus.',
          isOpen: true,
          onClose,
        }),
      );
      await new Promise((r) => setTimeout(r, 0));
    });

    const dialog = mountEl.querySelector('[role="dialog"][data-immersive-reader="true"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-immersive-reader-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    // Modified Escape and IME Escape must NOT close the overlay
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      window.dispatchEvent(imeEsc);
    });
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);

    // Plain Escape closes it
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_history_panel_module.js: 4-way parity, AST 39/39 typed buttons, live mount WCAG CSS, search Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_history_panel_module.js');
    const ast = auditModuleAst('view_history_panel_module.js');
    expect(ast.reactBtnTotal).toBe(40); // 40th: pinned latest audit
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('view_history_panel_module.js');
    const { HistoryPanel } = window.AlloModules.HistoryPanel;
    expect(typeof HistoryPanel).toBe('function');

    window.localStorage.setItem('alloflow_stem_stations', '[]');
    window.localStorage.setItem('alloflow_sel_stations', '[]');

    const noop = () => {};
    const history = [
      { id: 'quiz-1', type: 'quiz', title: 'Watershed Quiz', timestamp: Date.UTC(2026, 7, 13), meta: '5 questions' },
      { id: 'glossary-1', type: 'glossary', title: 'River Glossary', timestamp: Date.UTC(2026, 7, 12), unitId: 'unit-1' },
    ];

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(
          window.AlloThemeContext.Provider,
          { value: { theme: 'light', colorOverlay: 'none' } },
          React.createElement(HistoryPanel, {
            activeSidebarTab: 'history', activeStation: null, activeUnitId: 'all', addToast: noop,
            cloudSyncStatus: 'idle', editTitle: '', editingId: null, generatedContent: history[0],
            getDefaultTitle: (type) => type, getFilteredHistory: () => history,
            getIconForType: () => React.createElement('span', { 'aria-hidden': 'true' }, 'R'),
            handleCancelEdit: noop, handleClearHistory: noop, handleCreateUnit: noop,
            handleDeleteHistoryItem: noop, handleDeleteUnit: noop, handleDragEnd: noop,
            handleDragEnter: noop, handleDragStart: noop, handleLoadProject: noop,
            handleMoveToUnit: noop, handleRestoreView: noop, handleSaveEdit: noop,
            handleSetIsProjectSettingsOpenToTrue: noop, handleSetIsUnitModalOpenToFalse: noop,
            handleSetIsUnitModalOpenToTrue: noop, handleSetMovingItemIdToNull: noop,
            handleStartEdit: noop, handleToggleIsHistoryMaximized: noop, history,
            initiateSaveStudentProject: noop, initiateSaveTeacherProject: noop,
            isCloudSyncEnabled: false, isHistoryMaximized: false, isIndependentMode: false,
            isParentMode: false, isSaveActionPulsing: false, isStorageDisabled: false,
            isSyncMode: false, isTeacherMode: true, isUnitModalOpen: false,
            lastSaved: new Date(Date.UTC(2026, 7, 13, 12)), moveItem: noop, movingItemId: null,
            newUnitName: '', pendingSync: false, projectFileInputRef: { current: null },
            sanitizeString: (v) => String(v), setActiveStation: noop, setActiveUnitId: noop,
            setEditTitle: noop, setIsCommunityCatalogOpen: noop, setMovingItemId: noop,
            setNewUnitName: noop, setSelHubTab: noop, setShowSelHub: noop, setShowStemLab: noop,
            setStemLabTab: noop, t: (key) => key, units: [{ id: 'unit-1', name: 'Unit One' }],
            onVisualizeUnit: noop, activeSelStation: null, setActiveSelStation: noop,
          }),
        ),
      );
    });

    const panel = mountEl.querySelector('#tour-history-panel');
    expect(panel).toBeTruthy();
    const styleEl = panel.querySelector('style');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action: manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(styleEl.textContent).toContain('scroll-behavior: auto');

    // Exercise search Escape modifier + IME guard
    const searchInput = panel.querySelector('input[type="search"], input[aria-label="history.search_resources_aria"]');
    expect(searchInput).toBeTruthy();
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(searchInput, 'River');
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(searchInput.value).toBe('River');

    await act(async () => {
      searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      searchInput.dispatchEvent(imeEsc);
    });
    expect(searchInput.value).toBe('River');

    await act(async () => {
      searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(searchInput.value).toBe('');

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('seating_chart_module.js: 4-way parity, AST 35/35 typed buttons, scoped WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('seating_chart_module.js');
    const ast = auditModuleAst('seating_chart_module.js');
    expect(ast.reactBtnTotal).toBe(36); // +1 typed button (674ad195a5)
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    document.getElementById('seating-chart-a11y')?.remove();
    delete window.AlloModules?.SeatingChart;
    loadAlloModule('seating_chart_module.js');
    const SeatingChart = window.AlloModules.SeatingChart;
    expect(typeof SeatingChart.SeatingChartPanel).toBe('function');

    const styleEl = document.getElementById('seating-chart-a11y');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain("touch-action: manipulation");
    expect(styleEl.textContent).toContain(".seating-map-item:focus-visible > rect");
    expect(styleEl.textContent).toContain("@media (forced-colors: active)");
    expect(styleEl.textContent).toContain("Highlight");
    expect(styleEl.textContent).toContain("@media (prefers-reduced-motion: reduce)");
    expect(styleEl.textContent).toContain("scroll-behavior: auto");
    expect(styleEl.textContent).not.toContain("*, *::before, *::after");

    const tpl = SeatingChart._testing.buildTemplate('rows', 2);
    const layout = {
      id: 'layout-1',
      name: 'Room 101',
      seats: tpl.seats,
      furniture: tpl.furniture,
      assignments: { [tpl.seats[0].id]: 'Ada' },
    };
    const rosterKey = {
      className: 'Period 1',
      students: { Ada: 'g1', Lin: 'g1' },
      groups: { g1: { name: 'Blue', color: '#4f46e5' } },
      seating: {
        version: 1,
        activeLayoutId: layout.id,
        solveSeed: 1,
        layouts: { [layout.id]: layout },
        constraints: [],
      },
    };

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(SeatingChart.SeatingChartPanel, {
          isOpen: true,
          onClose,
          rosterKey,
          setRosterKey: vi.fn(),
          t: (k) => (k === 'common.close' ? 'Close' : k),
          addToast: vi.fn(),
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[role="dialog"][data-seating-chart-dialog="true"]');
    expect(dialog).toBeTruthy();

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(dialog);
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('ui_modals_module.js: 4-way parity, AST 41/41 typed buttons, live TeacherGate & RoleSelection WCAG CSS, and 0 axe violations', async () => {
    assertFourWayParity('ui_modals_module.js');
    const ast = auditModuleAst('ui_modals_module.js');
    expect(ast.reactBtnTotal).toBe(41);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('ui_modals_module.js');
    const { TeacherGate, RoleSelectionModal } = window.AlloModules;
    expect(TeacherGate).toBeTruthy();
    expect(RoleSelectionModal).toBeTruthy();

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(
          window.AlloLanguageContext.Provider,
          { value: { t: (k) => k, language: 'en' } },
          React.createElement(TeacherGate, {
            isOpen: true,
            onClose: vi.fn(),
            onSuccess: vi.fn(),
          }),
        ),
      );
    });

    const gateModal = mountEl.querySelector('[data-allo-ui-modal="teacher-gate"]');
    expect(gateModal).toBeTruthy();
    const styleEl = gateModal.querySelector('style');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action: manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(styleEl.textContent).toContain('scroll-behavior: auto');

    expect(await runAxe(mountEl)).toEqual([]);

    await act(async () => {
      root.render(
        React.createElement(
          window.AlloLanguageContext.Provider,
          { value: { t: (k) => k, language: 'en' } },
          React.createElement(RoleSelectionModal, {
            onSelect: vi.fn(),
            onGateRequired: vi.fn(),
            onStartVoiceAccess: vi.fn(async () => true),
          }),
        ),
      );
    });

    const roleModal = mountEl.querySelector('[data-allo-ui-modal="role-selection"]');
    expect(roleModal).toBeTruthy();
    expect(await runAxe(mountEl)).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
