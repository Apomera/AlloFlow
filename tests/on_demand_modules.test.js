// On-demand modules (2026-11-17): rarely used teacher tools are parked at boot instead
// of being prefetched, and load when their panel's CDNModuleGate opens.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { transformSync } from '@babel/core';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
const require = createRequire(import.meta.url);
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const source = readFileSync(process.env.ON_DEMAND_HOST || 'AlloFlowANTI.txt', 'utf8');
function section(from, to) {
  const start = source.indexOf(from), end = source.indexOf(to, start);
  if (start < 0 || end < 0) throw Error('Missing ' + from);
  return source.slice(start, end);
}

// The host's loader pieces, run against a stub that records real loads.
function makeHost({ search = '', stored = null, studentEntry = false } = {}) {
  const loaded = [];
  const listeners = [];
  const location = { search };
  const window = { location, AlloModules: {}, __alloModuleLoadDiagnostics: null, addEventListener: (type, fn) => listeners.push([type, fn]) };
  const localStorage = { getItem: () => stored };
  const code = section('    const __alloDeferredModuleNames = Object.create(null);', '    const __alloLoadModuleNow = (name, url) => {')
    + section('    const loadModule = (name, url) => {', '    window.__alloRetryModule = function(name) {')
    + section('    window.__alloPromoteModule = function(name) {', '    // A #sel-hub/<tool> link clicked');
  const run = Function('window', 'location', 'localStorage', 'loaded', '_alloHasAnyStudentEntry',
    'let __alloBootstrappingModules = true;\n'
    + 'const __alloBootCriticalModules = new Set(["HostHandlers"]);\n'
    + 'const __alloDeferredModuleQueue = [];\n'
    + 'const __alloModuleRegistry = Object.create(null);\n'
    + 'const __alloModuleRegistered = (name) => !!window.AlloModules[name];\n'
    + 'const __alloLoadModuleNow = (name, url) => { loaded.push([name, url]); __alloModuleRegistry[name] = { status: "pending" }; };\n'
    + code
    + '\nreturn { loadModule, queue: __alloDeferredModuleQueue, names: __alloDeferredModuleNames, parked: __alloParkedModules, endBoot: () => { __alloBootstrappingModules = false; } };');
  return { window, loaded, listeners, ...run(window, location, localStorage, loaded, () => !!studentEntry) };
}

describe('dependencies load with the module that reads them', () => {
  it('opening the document pipeline also loads its parked helpers, once each', () => {
    const host = makeHost();
    for (const name of ['BrandProfile', 'PdfValidator', 'DocBuilderRenderer', 'SemanticReview']) host.loadModule(name, name + '.js');
    host.endBoot();
    host.loadModule('DocPipelineModule', 'doc_pipeline.js');
    host.loadModule('ExportPreviewView', 'export_preview.js');
    expect(host.loaded.map(([name]) => name)).toEqual(['DocPipelineModule', 'BrandProfile', 'PdfValidator', 'DocBuilderRenderer', 'ExportPreviewView', 'SemanticReview']);
  });
  it('a dependent loaded by the background queue gets its helpers when it registers', () => {
    const host = makeHost();
    host.loadModule('OwnSources', 'own_sources.js');
    host.endBoot();
    host.window.AlloModules.ReportWriter = {};
    for (const [type, fn] of host.listeners) if (type === 'alloflow:module-registry-changed') fn();
    expect(host.loaded).toEqual([['OwnSources', 'own_sources.js']]);
  });
  it('every on-demand module has a way to be asked for: a gate, a dependency, a placeholder or a promote call', () => {
    const list = source.match(/const __alloOnDemandModules = new Set\(__alloPrefetchAll \? \[\] : \[([^\]]*)\]\)/)[1].match(/'([A-Za-z]+)'/g).map(s => s.slice(1, -1));
    const deps = section('    const __alloModuleDeps = new Map([', '    ]);');
    for (const name of list) {
      const asked = source.includes(`moduleKey="${name}"`) || source.includes(`moduleKey="${name}.`)
        || new RegExp(`\\[[^\\]]*'${name}'[^\\]]*\\]\\]`).test(deps)
        || source.includes(`_alloUseOnDemandModule('`) && new RegExp(`_alloUseOnDemandModule\\('[A-Za-z]+', '${name}'`).test(source)
        || source.includes(`window.__alloPromoteModule('${name}')`);
      expect(asked, name).toBe(true);
    }
  });
});

describe('host placeholders for on-demand modules', () => {
  const hookJs = transformSync(section('const _alloUseOnDemandModule = ', 'const WordSoundsGenerator = React.memo'), { configFile: false, babelrc: false }).code;
  const useOnDemand = Function('React', hookJs + '\nreturn _alloUseOnDemandModule;')(React);
  let root, host;
  afterEach(() => { if (root) act(() => root.unmount()); host?.remove(); root = null; delete window.__alloPromoteModule; delete window.AlloModules.Lazy; });
  const Probe = ({ active }) => React.createElement('p', null, useOnDemand('Lazy', 'LazyModule', active) ? 'ready' : 'waiting');
  const mount = (active) => { host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host); act(() => root.render(React.createElement(Probe, { active }))); };

  it('does not ask for the module while the placeholder is hidden', () => {
    window.AlloModules = window.AlloModules || {};
    window.__alloPromoteModule = vi.fn();
    mount(false);
    expect(window.__alloPromoteModule).not.toHaveBeenCalled();
  });
  it('asks for it when shown, and redraws when it registers', () => {
    window.AlloModules = window.AlloModules || {};
    window.__alloPromoteModule = vi.fn();
    mount(true);
    expect(window.__alloPromoteModule).toHaveBeenCalledWith('LazyModule');
    expect(host.textContent).toBe('waiting');
    window.AlloModules.Lazy = {};
    act(() => window.dispatchEvent(new CustomEvent('alloflow:module-registry-changed')));
    expect(host.textContent).toBe('ready');
  });
});

describe('on-demand module loader', () => {
  it('parks a pilot module at boot: not loaded, not queued, not counted as pending', () => {
    const host = makeHost();
    host.loadModule('CinematicStudio', 'cinematic.js?v=1');
    host.loadModule('ViewQuizModule', 'view_quiz.js?v=1');
    expect(host.loaded).toEqual([]);
    expect(host.queue.map(q => q.name)).toEqual(['ViewQuizModule']);
    expect(Object.keys(host.names)).toEqual(['ViewQuizModule']);
    expect(Object.keys(host.parked)).toEqual(['CinematicStudio']);
  });
  it('opening the panel promotes by key and loads the stored URL exactly once', () => {
    const host = makeHost();
    host.loadModule('AccessibilityLab', 'a11y.js?v=2');
    host.endBoot();
    expect(host.window.__alloPromoteModuleForKey('AccessibilityLab')).toBe(true);
    expect(host.window.__alloPromoteModuleForKey('AccessibilityLab')).toBe(true);
    expect(host.loaded).toEqual([['AccessibilityLab', 'a11y.js?v=2']]);
  });
  it('a dotted key promotes its root module, and an unknown key does nothing', () => {
    const host = makeHost();
    host.loadModule('CommunityCatalog', 'catalog.js?v=3');
    host.endBoot();
    host.window.__alloPromoteModuleForKey('CommunityCatalog.Panel');
    expect(host.loaded).toEqual([['CommunityCatalog', 'catalog.js?v=3']]);
    expect(host.window.__alloPromoteModuleForKey('NoSuchModule')).toBe(false);
  });
  it('?prefetch=all and the localStorage switch restore prefetching', () => {
    for (const host of [makeHost({ search: '?prefetch=all' }), makeHost({ stored: '1' })]) {
      host.loadModule('AuditRemediator', 'audit.js?v=4');
      expect(host.queue.map(q => q.name)).toEqual(['AuditRemediator']);
      expect(Object.keys(host.parked)).toEqual([]);
    }
  });
  it('lists each on-demand module once, and each is loaded by the host', () => {
    const list = source.match(/const __alloOnDemandModules = new Set\(__alloPrefetchAll \? \[\] : \[([^\]]*)\]\)/)[1].match(/'([A-Za-z]+)'/g).map(s => s.slice(1, -1));
    expect(new Set(list).size).toBe(list.length);
    for (const name of list) expect(source).toContain(`loadModule('${name}', `);
  });
  it('an on-demand module is only read through its gate, never read directly by host code', () => {
    const list = ['CinematicStudio', 'AccessibilityLab', 'AuditRemediator', 'CommunityCatalog'];
    for (const name of list) expect(source.match(new RegExp('AlloModules\\??\\.' + name + '\\b', 'g')) || [], name).toEqual([]);
  });
  it('parks teacher/clinical/unused-view modules when booting from a student homework/QR link and promotes them on demand', () => {
    const host = makeHost({ studentEntry: true });
    host.loadModule('TeacherModule', 'teacher.js?v=1');
    host.loadModule('ViewQuizModule', 'view_quiz.js?v=1');
    host.loadModule('ViewRenderersModule', 'view_renderers.js?v=1');
    expect(host.window.__alloIsStudentLinkBoot).toBe(true);
    expect(host.queue.map(q => q.name)).toEqual(['ViewRenderersModule']);
    expect(Object.keys(host.parked).sort()).toEqual(['TeacherModule', 'ViewQuizModule']);
    host.endBoot();
    expect(host.window.__alloPromoteModuleForKey('QuizView')).toBe(true);
    expect(host.loaded).toEqual([['ViewQuizModule', 'view_quiz.js?v=1']]);
    expect(host.window.__alloReleaseStudentParkedModules()).toBe(1);
    expect(host.queue.map(q => q.name)).toEqual(['ViewRenderersModule', 'TeacherModule']);
  });
});

describe('opening a resource page loads its module now', () => {
  const keys = Function(section('const _ALLO_VIEW_MODULE_KEYS = ', 'const _ALLO_WINDOWED_RESOURCE_TYPES') + '\nreturn { keys: _ALLO_VIEW_MODULE_KEYS, missing: _alloMissingViewKey };');
  it('finds the name each page is loaded under, and jumps the background queue', () => {
    const { keys: views } = keys();
    for (const key of [...Object.values(views), 'StudioResponse']) {
      const host = makeHost();
      const name = host.window.__alloModuleOwnerForKey(key);
      expect(source, key).toContain(`loadModule('${name}', `);
      host.loadModule(name, 'view.js');
      host.endBoot();
      expect(host.loaded, key).toEqual([]);
      expect(host.window.__alloPromoteModuleForKey(key), key).toBe(true);
      expect(host.loaded, key).toEqual([[name, 'view.js']]);
    }
  });
  it('waits for both modules when a page needs two', () => {
    window.AlloModules = {};
    const { missing } = keys();
    expect(missing('anchor-chart')).toBe('AnchorChartView');
    window.AlloModules.AnchorChartView = () => null;
    expect(missing('anchor-chart')).toBe('StudioResponse');
    window.AlloModules.StudioResponse = {};
    expect(missing('anchor-chart')).toBeUndefined();
    expect(missing('directions')).toBeUndefined();
  });
});

describe('CDNModuleGate asks the host for its module', () => {
  const watchCode = section('// MODULE_GATE_WATCH_START', '// MODULE_GATE_WATCH_END');
  const gateJs = transformSync(watchCode + section('const CDNModuleGate =', '// Thin host adapters'), { configFile: false, babelrc: false, presets: [require.resolve(resolve('desktop/web-app/node_modules/@babel/preset-react'))] }).code;
  const Gate = Function('React', gateJs + '\nreturn CDNModuleGate;')(React);
  let roots;
  beforeEach(() => { roots = []; window.AlloModules = {}; });
  afterEach(() => { roots.forEach(r => act(() => r.unmount())); document.body.innerHTML = ''; delete window.__alloPromoteModuleForKey; vi.useRealTimers(); });
  const render = (element) => { const host = document.createElement('div'); document.body.appendChild(host); const root = ReactDOMClient.createRoot(host); roots.push(root); act(() => root.render(element)); return host; };

  const adapterJs = transformSync(
    section('function renderGatedView(', 'const CDNModuleGate =') +
    section('const _alloUseOnDemandModule = ', 'const WordSoundsGenerator = React.memo') +
    section('const TeacherDashboard = React.memo', 'const QuickStartWizard = React.memo'),
    { configFile: false, babelrc: false, presets: [require.resolve(resolve('desktop/web-app/node_modules/@babel/preset-react'))] }
  ).code;
  const Dashboard = Function('React', 'CDNModuleGate', 't', adapterJs + '\nreturn TeacherDashboard;')(
    React, Gate, key => key === 'dashboard.teacher_dashboard' ? 'Teacher Dashboard' : undefined
  );

  it('restores a Blueprint before the editor arrives and retries the same saved plan after a failed load', () => {
    vi.useFakeTimers();
    const js = transformSync(
      section('const InteractiveBlueprintCard = React.memo', 'const HarmonyMeter = '),
      { configFile: false, babelrc: false, presets: [require.resolve(resolve('desktop/web-app/node_modules/@babel/preset-react'))] }
    ).code;
    const Editor = Function('React', 'CDNModuleGate', 't', js + '\nreturn InteractiveBlueprintCard;')(React, Gate, () => undefined);
    const plan = { title: 'Light and plants', resourcePlan: [{ tool: 'glossary' }] };
    const queue = makeHost();
    queue.loadModule('PersonaUIModule', 'persona_ui_module.js');
    queue.endBoot();
    const onConfirm = vi.fn();
    const promote = vi.fn(queue.window.__alloPromoteModuleForKey);
    window.__alloPromoteModuleForKey = promote;
    window.__alloModuleOwnerForKey = queue.window.__alloModuleOwnerForKey;
    window.__alloModuleRegistry = { PersonaUIModule: { status: 'pending' } };
    try {
      expect(queue.loaded).toEqual([]);
      const host = render(React.createElement(Editor, { config: plan, onConfirm }));
      expect(queue.loaded).toEqual([['PersonaUIModule', 'persona_ui_module.js']]);
      expect(host.querySelector('[role="dialog"]')).toBeNull();
      expect(host.querySelector('[role="status"]').textContent).toMatch(/blueprint/i);
      act(() => { window.__alloModuleRegistry.PersonaUIModule.status = 'failed'; vi.advanceTimersByTime(300); });
      const before = promote.mock.calls.length;
      act(() => vi.advanceTimersByTime(1000));
      expect(promote).toHaveBeenCalledTimes(before);
      act(() => [...host.querySelectorAll('button')].find(b => /retry/i.test(b.textContent)).click());
      expect(promote).toHaveBeenCalledTimes(before + 1);
      expect(promote).toHaveBeenLastCalledWith('InteractiveBlueprintCard');
      act(() => {
        window.AlloModules.InteractiveBlueprintCard = props =>
          React.createElement('button', { onClick: () => props.onConfirm(props.config) }, props.config.title);
        window.__alloModuleRegistry.PersonaUIModule.status = 'loaded';
        vi.advanceTimersByTime(1000);
      });
      expect(host.textContent).toBe(plan.title);
      expect(onConfirm).not.toHaveBeenCalled();
      act(() => host.querySelector('button').click());
      expect(onConfirm.mock.calls[0][0]).toBe(plan);
    } finally {
      delete window.__alloModuleOwnerForKey;
      delete window.__alloModuleRegistry;
    }
  });

  const gamesJs = transformSync(
    section('function renderGatedView(', 'const CDNModuleGate =') +
    section('const _alloGameView = ', 'const SkeletonLoader = '),
    { configFile: false, babelrc: false, presets: [require.resolve(resolve('desktop/web-app/node_modules/@babel/preset-react'))] }
  ).code;
  const Matching = Function('React', 'CDNModuleGate', 't', gamesJs + '\nreturn MatchingGame;')(
    React, Gate, (_, fallback) => typeof fallback === 'string' ? fallback : undefined
  );
  it('promotes every game through the shared bundle when opened early', () => {
    const keys = [...source.matchAll(/ = _alloGameView\('(\w+)'/g)].map(m => m[1]);
    expect(keys).toEqual(expect.arrayContaining(['MemoryGame', 'MatchingGame', 'CrosswordGame', 'WordScrambleGame',
      'BingoGame', 'StudentBingoGame', 'DefinitionDetectiveGame', 'FillTheGapGame', 'ConceptSortGame', 'TimelineGame']));
    const host = makeHost();
    host.loadModule('GamesBundle', 'games.js');
    host.endBoot();
    expect(host.loaded).toEqual([]);
    for (const key of keys) {
      expect(host.window.__alloModuleOwnerForKey(key), key).toBe('GamesBundle');
      host.window.__alloPromoteModuleForKey(key);
    }
    expect(host.loaded).toEqual([['GamesBundle', 'games.js']]);
    expect(source).not.toContain('MatchingGame: window.AlloModules');
  });
  it('keeps the selected Matching board through a slow start, failure and retry', () => {
    vi.useFakeTimers();
    const onClose = vi.fn(), onGameComplete = vi.fn(), data = [{ term: 'carbon' }];
    const promote = vi.fn(() => true);
    window.__alloModuleOwnerForKey = makeHost().window.__alloModuleOwnerForKey;
    window.__alloModuleRegistry = { GamesBundle: { status: 'pending' } };
    window.__alloPromoteModuleForKey = promote;
    try {
      const host = render(React.createElement(Matching, { data, roundSize: 4, onClose, onGameComplete }));
      expect(host.querySelector('[role="dialog"]').textContent).toContain('Matching');
      expect(promote).toHaveBeenCalledWith('MatchingGame');
      act(() => { window.__alloModuleRegistry.GamesBundle.status = 'failed'; vi.advanceTimersByTime(250); });
      const retry = [...host.querySelectorAll('button')].find(b => /retry/i.test(b.textContent));
      const calls = promote.mock.calls.length;
      act(() => retry.click());
      expect(promote).toHaveBeenCalledTimes(calls + 1);
      const play = vi.fn(() => React.createElement('button', null, 'First pair'));
      window.AlloModules.MatchingGame = play;
      act(() => { window.dispatchEvent(new CustomEvent('alloflow:module-registry-changed')); vi.advanceTimersByTime(250); });
      expect(host.textContent).toBe('First pair');
      expect(play.mock.calls[0][0]).toMatchObject({ data, roundSize: 4, onClose, onGameComplete });
      expect(onClose).not.toHaveBeenCalled();
      expect(onGameComplete).not.toHaveBeenCalled();
    } finally {
      delete window.__alloModuleOwnerForKey;
      delete window.__alloModuleRegistry;
    }
  });

  it('opens the queued Dashboard on demand and updates an early import when the scorer registers', () => {
    vi.useFakeTimers();
    const queue = makeHost();
    queue.loadModule('TeacherModule', 'teacher.js');
    queue.loadModule('QuizLiveAggregators', 'quiz.js');
    queue.endBoot();
    window.__alloPromoteModuleForKey = queue.window.__alloPromoteModuleForKey;
    window.__alloPromoteModule = queue.window.__alloPromoteModule;
    const learner = { id: 'fixture' }, data = [learner];
    const renderedRows = [];
    const mount = vi.fn();
    try {
      const host = render(React.createElement(Dashboard, { dashboardData: data, onClose: vi.fn() }));
      expect(queue.loaded.map(([name]) => name).sort()).toEqual(['QuizLiveAggregators', 'TeacherModule']);
      expect(host.querySelector('[role="dialog"]')).toBe(document.activeElement);
      expect(host.textContent).toContain('Teacher Dashboard');
      window.AlloModules.TeacherDashboard = React.memo(({ dashboardData }) => {
        React.useEffect(() => { mount(); }, []);
        const label = React.useMemo(() => {
          renderedRows.push(dashboardData);
          return window.AlloModules.QuizLiveAggregators ? 'scored' : 'pending';
        }, [dashboardData]);
        return React.createElement('button', null, label);
      });
      act(() => window.dispatchEvent(new CustomEvent('alloflow:module-registry-changed')));
      const currentTab = host.querySelector('button');
      expect(currentTab.textContent).toBe('pending');
      currentTab.focus();
      window.AlloModules.QuizLiveAggregators = {};
      act(() => window.dispatchEvent(new CustomEvent('alloflow:module-registry-changed')));
      expect(currentTab.textContent).toBe('scored');
      expect(document.activeElement).toBe(currentTab);
      expect(mount).toHaveBeenCalledTimes(1);
      expect(renderedRows).toHaveLength(2);
      expect(renderedRows.every(rows => rows[0] === learner)).toBe(true);
      expect(renderedRows[1]).toBe(data);
      // Allow focus-related tasks to run past both polling intervals.
      act(() => vi.advanceTimersByTime(1000));
      expect(vi.getTimerCount()).toBe(0);
    } finally { delete window.__alloPromoteModule; }
  });

  it('keeps a failed Dashboard load dismissible and retries the actual owner without a reload loop', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const queue = makeHost();
    window.__alloModuleOwnerForKey = queue.window.__alloModuleOwnerForKey;
    window.__alloModuleRegistry = { TeacherModule: { status: 'pending' } };
    window.__alloPromoteModuleForKey = vi.fn(() => true);
    window.AlloModules.QuizLiveAggregators = {};
    try {
      const host = render(React.createElement(Dashboard, { onClose }));
      act(() => { window.__alloModuleRegistry.TeacherModule.status = 'failed'; vi.advanceTimersByTime(200); });
      expect(host.textContent).toContain('could not load');
      const promote = window.__alloPromoteModuleForKey;
      const calls = promote.mock.calls.length;
      act(() => vi.advanceTimersByTime(1000));
      expect(promote.mock.calls.length).toBe(calls);
      const retry = [...host.querySelectorAll('button')].find(node => /retry/i.test(node.textContent));
      act(() => retry.click());
      expect(promote.mock.calls.length).toBe(calls + 1);
      expect(promote).toHaveBeenLastCalledWith('TeacherDashboard');
      act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      expect(onClose).toHaveBeenCalledTimes(1);
    } finally {
      delete window.__alloModuleOwnerForKey;
      delete window.__alloModuleRegistry;
    }
  });

  it('opens the deferred Cloze word bank on entry and preserves the passage across a failed load and retry', () => {
    vi.useFakeTimers();
    const code = transformSync(
      section('function renderGatedView(', 'const CDNModuleGate =') +
      section('function ClozeInteractionPanel(props)', '// ── CanvasTips'),
      { configFile: false, babelrc: false, presets: [require.resolve(resolve('desktop/web-app/node_modules/@babel/preset-react'))] }
    ).code;
    const Panel = Function('React', 'CDNModuleGate', code + '\nreturn ClozeInteractionPanel;')(React, Gate);
    window.__alloModuleRegistry = { ClozeInteractionPanel: { status: 'pending' } };
    const promote = window.__alloPromoteModuleForKey = vi.fn(() => true);
    const latestGlossary = [{ term: 'clue' }];
    try {
      const host = render(React.createElement(React.Fragment, null,
        React.createElement('input', { defaultValue: 'cl' }),
        React.createElement(Panel, { latestGlossary, t: k => k === 'simplified.word_bank' ? 'Banco de palabras' : null })
      ));
      const field = host.querySelector('input');
      field.focus();
      expect(promote).toHaveBeenCalledWith('ClozeInteractionPanel.ClozeInteractionPanel');
      expect(host.querySelector('[role=status]').textContent).toContain('Banco de palabras');
      expect(host.querySelector('[role=dialog]')).toBeNull();
      act(() => { window.__alloModuleRegistry.ClozeInteractionPanel.status = 'failed'; vi.advanceTimersByTime(400); });
      const count = promote.mock.calls.length;
      act(() => vi.advanceTimersByTime(1000));
      expect(promote.mock.calls.length).toBe(count);
      const retry = host.querySelector('[data-cloze-bank-loading] button');
      expect(retry.textContent).toMatch(/retry/i);
      act(() => retry.click());
      expect(promote.mock.calls.length).toBe(count + 1);
      window.AlloModules.ClozeInteractionPanel = {
        ClozeInteractionPanel: props => React.createElement('button', null, props.latestGlossary[0].term)
      };
      act(() => window.dispatchEvent(new CustomEvent('alloflow:module-registry-changed')));
      expect(host.querySelector('[data-cloze-bank-loading]')).toBeNull();
      expect(host.querySelector('button').textContent).toBe('clue');
      expect(document.activeElement).toBe(field);
      expect(field.value).toBe('cl');
    } finally { delete window.__alloModuleRegistry; }
  });

  it('promotes the module on open, shows loading, then renders it', () => {
    vi.useFakeTimers();
    const promote = vi.fn(() => true);
    window.__alloPromoteModuleForKey = promote;
    const host = render(React.createElement(Gate, { moduleKey: 'CinematicStudio', isOpen: true, size: 'inline', displayName: 'Cinematic Studio' }, View => React.createElement(View)));
    expect(promote).toHaveBeenCalledWith('CinematicStudio');
    expect(host.textContent).toContain('Cinematic Studio');
    window.AlloModules.CinematicStudio = () => React.createElement('p', null, 'studio ready');
    act(() => vi.advanceTimersByTime(200));
    expect(host.textContent).toBe('studio ready');
    const calls = promote.mock.calls.length;
    act(() => vi.advanceTimersByTime(1000));
    expect(promote.mock.calls.length).toBe(calls);
  });
  it('keeps asking on the poll until the host can load it (a gate can open before the host parks it)', () => {
    vi.useFakeTimers();
    const promote = vi.fn(() => false);
    window.__alloPromoteModuleForKey = promote;
    render(React.createElement(Gate, { moduleKey: 'AccessibilityLab', isOpen: true, size: 'inline' }, View => React.createElement(View)));
    act(() => vi.advanceTimersByTime(600));
    expect(promote.mock.calls.length).toBeGreaterThan(2);
  });
  it('says a page could not load, stops hammering it, and retries on request', () => {
    vi.useFakeTimers();
    const promote = vi.fn(() => true);
    window.__alloPromoteModuleForKey = promote;
    window.__alloModuleOwnerForKey = (key) => 'View' + key;
    window.__alloModuleRegistry = { ViewAudit: { status: 'pending' } };
    const host = render(React.createElement(Gate, { moduleKey: 'Audit', isOpen: true, size: 'inline', displayName: 'Audit' }, () => null));
    expect(host.querySelector('button')).toBeNull();
    act(() => { window.__alloModuleRegistry.ViewAudit.status = 'failed'; vi.advanceTimersByTime(200); });
    expect(host.textContent).toContain('could not load');
    const calls = promote.mock.calls.length;
    act(() => vi.advanceTimersByTime(2000));
    expect(promote.mock.calls.length).toBe(calls);
    act(() => host.querySelector('button').click());
    expect(promote.mock.calls.length).toBe(calls + 1);
    delete window.__alloModuleOwnerForKey; delete window.__alloModuleRegistry;
  });
  it('keeps the keyboard inside a dismissible loading overlay through a failed request', () => {
    vi.useFakeTimers();
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    window.__alloModuleRegistry = { TestPrepHub: { status: 'pending' } };
    const onClose = vi.fn();
    function Host() {
      const [open, setOpen] = React.useState(true);
      return React.createElement(Gate, { moduleKey: 'TestPrepHub', displayName: 'Test Prep Hub',
        isOpen: open, onClose: () => { onClose(); setOpen(false); } });
    }
    const key = (key, shiftKey = false) => act(() => {
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
    });
    try {
      const host = render(React.createElement(Host));
      const dialog = host.querySelector('[role=dialog][aria-modal=true]');
      expect(dialog).not.toBeNull();
      expect(document.activeElement).toBe(dialog);
      act(() => { window.__alloModuleRegistry.TestPrepHub.status = 'failed'; vi.advanceTimersByTime(200); });
      const [retry, close] = dialog.querySelectorAll('button');
      expect(retry.textContent).toMatch(/retry/i);
      key('Tab');
      expect(document.activeElement).toBe(retry);
      key('Tab', true);
      expect(document.activeElement).toBe(close);
      key('Escape');
      expect(onClose).toHaveBeenCalledOnce();
      expect(document.activeElement).toBe(trigger);
    } finally { delete window.__alloModuleRegistry; }
  });
  it('a gate with its own loader does not use the host promote', () => {
    const promote = vi.fn();
    window.__alloPromoteModuleForKey = promote;
    window.__testLoader = vi.fn();
    render(React.createElement(Gate, { moduleKey: 'QuickStart', loaderName: '__testLoader', isOpen: true, size: 'inline' }, View => React.createElement(View)));
    expect(promote).not.toHaveBeenCalled();
    expect(window.__testLoader).toHaveBeenCalled();
    delete window.__testLoader;
  });
});
