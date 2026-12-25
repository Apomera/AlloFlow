import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(modulesDir, 'react'));
const ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
const ReactDOMServer = require(resolve(modulesDir, 'react-dom/server'));
const { act } = React;

const HUB_PATH = resolve(process.cwd(), 'stem_lab/stem_lab_module.js');
const HUB_SRC = readFileSync(HUB_PATH, 'utf8');

let host;
let root;

beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  if (!window.HTMLElement.prototype.scrollTo) window.HTMLElement.prototype.scrollTo = () => {};
  window.AlloModules = {};
  window.__alloT = (k, fb) => fb || k;
  delete window.StemLab;
  delete window.AlloStemTheme;
  // eslint-disable-next-line no-new-func
  new Function(HUB_SRC)();
});

afterEach(async () => {
  if (root) {
    await act(async () => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  document.body.className = '';
  document.documentElement.className = '';
  document.documentElement.removeAttribute('data-theme');
  document.body.removeAttribute('data-theme');
  document.querySelectorAll('main').forEach((el) => el.remove());
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

async function mountHub(initial = {}) {
  const Icon = () => null;
  const api = {};
  function Wrapper() {
    const [stemLabTool, setStemLabTool] = React.useState(initial.tool ?? null);
    const [stemLabTab, setStemLabTab] = React.useState(initial.tab ?? 'explore');
    const [labToolData, setLabToolData] = React.useState(initial.labToolData ?? {});
    const [toolSnapshots, setToolSnapshots] = React.useState(initial.toolSnapshots ?? []);
    api.setStemLabTool = setStemLabTool;
    api.setLabToolData = setLabToolData;
    api.setToolSnapshots = setToolSnapshots;
    api.getState = () => ({ stemLabTool, stemLabTab, labToolData, toolSnapshots });

    const base = {
      React,
      showStemLab: true,
      setShowStemLab: () => {},
      stemLabTab,
      setStemLabTab,
      stemLabTool,
      setStemLabTool,
      labToolData,
      setLabToolData,
      toolSnapshots,
      setToolSnapshots,
      activeStation: initial.station ?? null,
      theme: initial.theme ?? 'light',
      isTeacherMode: !!initial.isTeacherMode,
      addToast: () => {},
      announceToSR: () => {},
      callGemini: null,
      callTTS: null,
      t: (k, fb) => (typeof fb === 'string' ? fb : undefined),
    };
    const props = new Proxy(base, {
      get(target, key) {
        if (key in target) return target[key];
        if (typeof key === 'string' && /^[A-Z]/.test(key)) return Icon;
        if (typeof key === 'string' && /^(set|handle|on)[A-Z]/.test(key)) return () => {};
        return undefined;
      },
    });
    return window.AlloModules.StemLab(props);
  }
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  await act(async () => {
    root.render(React.createElement(Wrapper));
  });
  return api;
}

async function typeInto(input, value) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

async function clickEl(el) {
  await act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

describe('P1 — Unified Snapshot Contract & Persistence', () => {
  it('writes both ts and timestamp via ctx.saveSnapshot, persists (max 40), resolves dynamic icons, and renders valid dates', async () => {
    let capturedCtx = null;
    window.StemLab.registerTool('heatLab', {
      label: 'Heat Lab',
      icon: '🌡️',
      category: 'science',
      render: (ctx) => {
        capturedCtx = ctx;
        return React.createElement('div', { 'data-probe-heat': 'true' }, 'Heat body');
      },
    });

    const api = await mountHub({ tool: 'heatLab' });
    expect(capturedCtx).toBeTruthy();

    await act(async () => {
      capturedCtx.saveSnapshot('heatLab', 'Trial 1', { tempC: 85, nested: { mode: 'conduction' } });
    });

    const stored = JSON.parse(localStorage.getItem('alloflow_stem_snapshots_v1'));
    expect(Array.isArray(stored)).toBe(true);
    expect(stored).toHaveLength(1);
    expect(typeof stored[0].ts).toBe('number');
    expect(stored[0].timestamp).toBe(stored[0].ts);
    expect(stored[0].tool).toBe('heatLab');

    // Open active-tool snapshots drawer inside the open tool
    const toggle = host.querySelector('[data-stem-snapshots-toggle="true"]');
    expect(toggle).not.toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await clickEl(toggle);
    const drawer = host.querySelector('#stem-active-snapshots-drawer');
    expect(drawer).not.toBeNull();
    expect(drawer.textContent).toContain('Trial 1');
    expect(drawer.textContent).toContain('🌡️');
    expect(drawer.textContent).not.toContain('Invalid Date');

    // Return to catalog and verify tray shows valid date + dynamic icon
    await act(async () => api.setStemLabTool(null));
    expect(host.textContent).toContain('Tool Snapshots (1)');
    expect(host.textContent).toContain('Trial 1');
    expect(host.textContent).not.toContain('Invalid Date');

    // Verify 40-snapshot cap
    await act(async () => api.setStemLabTool('heatLab'));
    await act(async () => {
      for (let i = 0; i < 45; i++) {
        capturedCtx.saveSnapshot('heatLab', 'Snap ' + i, { idx: i });
      }
    });
    const capped = JSON.parse(localStorage.getItem('alloflow_stem_snapshots_v1'));
    expect(capped).toHaveLength(40);
    expect(capped[0].label).toBe('Snap 5');
    expect(capped[39].label).toBe('Snap 44');
  });

  it('restores generic snapshots with deep clone + prototype-pollution guard and honours cfg.snapshot.restore hook', () => {
    // Prototype-pollution guard + deep clone + _<tool> merge
    const poisoned = JSON.parse('{"score":42,"nested":{"a":1,"__proto__":{"polluted":true},"constructor":{"bad":1},"prototype":{"bad":2}},"__proto__":{"topPolluted":true}}');
    const prev = {
      myGenericTool: { keep: 'yes', score: 1 },
      _myGenericTool: { legacyKeep: true, score: 1 },
    };
    const snap = { tool: 'myGenericTool', label: 'Safe', data: poisoned };
    const next = window.StemLab.restoreSnapshotData(snap, prev);

    expect(({}).polluted).toBeUndefined();
    expect(({}).topPolluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(next.myGenericTool, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(next.myGenericTool.nested, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(next.myGenericTool.nested, 'prototype')).toBe(false);
    expect(next.myGenericTool).toEqual({ keep: 'yes', score: 42, nested: { a: 1 } });
    expect(next._myGenericTool).toEqual({ legacyKeep: true, score: 42, nested: { a: 1 } });

    // Deep clone isolation
    next.myGenericTool.nested.a = 999;
    expect(snap.data.nested.a).toBe(1);

    // Dangerous tool ID rejected
    expect(window.StemLab.restoreSnapshotData({ tool: '__proto__', data: { x: 1 } }, prev)).toBe(prev);

    // Custom cfg.snapshot.restore hook
    window.StemLab.registerTool('customSnapHookTool', {
      label: 'Custom Snap',
      icon: '🧪',
      snapshot: {
        restore: (data, prevSlice) => ({ ...prevSlice, customVal: data.raw * 2, transient: false }),
      },
      render: () => null,
    });
    const hooked = window.StemLab.restoreSnapshotData(
      { tool: 'customSnapHookTool', data: { raw: 7 } },
      { customSnapHookTool: { kept: true, transient: true } },
    );
    expect(hooked.customSnapHookTool).toEqual({ kept: true, customVal: 14, transient: false });
  });

  it('hydrates persisted snapshots safely with prototype-pollution reviver on reload', async () => {
    localStorage.setItem(
      'alloflow_stem_snapshots_v1',
      '[{"id":"s1","tool":"heatLab","label":"Hydrated","ts":1700000000000,"data":{"__proto__":{"lsPolluted":true},"temp":72}}]',
    );
    await mountHub({ tool: null, toolSnapshots: [] });
    expect(({}).lsPolluted).toBeUndefined();
    expect(host.textContent).toContain('Hydrated');
    expect(host.textContent).not.toContain('Invalid Date');
  });
});

describe('P2 — Dark-Mode Surface Architecture & Design Tokens', () => {
  it('supports themeMode native vs remap vs light-card while keeping legacy default safe', () => {
    window.StemLab.registerTool('__p2Native', {
      label: 'Native Tool',
      themeMode: 'native',
      render: (c) => c.React.createElement('div', null, 'native'),
    });
    window.StemLab.registerTool('__p2Remap', {
      label: 'Remap Tool',
      themeMode: 'remap',
      render: (c) => c.React.createElement('div', null, 'remap'),
    });
    window.StemLab.registerTool('__p2Legacy', {
      label: 'Legacy Tool',
      render: (c) => c.React.createElement('div', null, 'legacy'),
    });

    const darkCtx = { React, theme: 'dark', isDark: true, isContrast: false };
    const lightCtx = { React, theme: 'light', isDark: false, isContrast: false };

    const nativeDark = ReactDOMServer.renderToStaticMarkup(
      React.createElement(() => window.StemLab.renderTool('__p2Native', darkCtx)),
    );
    expect(nativeDark).not.toContain('data-stem-tool-surface');
    expect(nativeDark).not.toContain('background:#ffffff');
    expect(nativeDark).toContain('var(--allo-stem-surface)');
    expect(nativeDark).toContain('color-scheme:dark');
    expect(nativeDark).toContain('data-stem-theme-mode="native"');

    const nativeLight = ReactDOMServer.renderToStaticMarkup(
      React.createElement(() => window.StemLab.renderTool('__p2Native', lightCtx)),
    );
    expect(nativeLight).toContain('color-scheme:light');

    const remapDark = ReactDOMServer.renderToStaticMarkup(
      React.createElement(() => window.StemLab.renderTool('__p2Remap', darkCtx)),
    );
    expect(remapDark).toContain('data-stem-tool-surface="__p2Remap"');
    expect(remapDark).toContain('data-stem-dark-remap="true"');

    const legacyDark = ReactDOMServer.renderToStaticMarkup(
      React.createElement(() => window.StemLab.renderTool('__p2Legacy', darkCtx)),
    );
    expect(legacyDark).toContain('data-stem-tool-surface="__p2Legacy"');
    expect(legacyDark).toContain('background:#ffffff');
    expect(legacyDark).toContain('color-scheme:light');
  });

  it('defines semantic --allo-stem-* CSS custom properties for light and dark themes', () => {
    const css = document.getElementById('allo-stem-theme-contract-css')?.textContent || '';
    for (const token of ['--allo-stem-bg', '--allo-stem-surface', '--allo-stem-card', '--allo-stem-border', '--allo-stem-ink', '--allo-stem-muted', '--allo-stem-canvas']) {
      expect(css).toContain(token);
    }
    expect(css).toContain('[data-stem-theme=dark]');
    expect(css).toContain('[data-stem-theme=light]');
  });

  it('AlloStemTheme.onChange observes documentElement, body, and main (even without main)', async () => {
    const seen = [];
    const unsub = window.AlloStemTheme.onChange((theme) => seen.push(theme));
    document.documentElement.classList.add('theme-dark');
    await new Promise((r) => setTimeout(r, 10));
    expect(window.AlloStemTheme.currentTheme()).toBe('dark');
    expect(seen).toContain('dark');

    document.body.classList.add('theme-contrast');
    await new Promise((r) => setTimeout(r, 10));
    expect(window.AlloStemTheme.currentTheme()).toBe('contrast');
    expect(seen).toContain('contrast');
    unsub();
  });
});

describe('P3 — Responsive setupHiDPI & StemLab.CanvasStage', () => {
  it('keeps setupHiDPI backwards-compatible and adds responsive / lockCssSize:false opt-out with clamped DPR', () => {
    vi.spyOn(window, 'devicePixelRatio', 'get').mockReturnValue(4);
    const cLegacy = document.createElement('canvas');
    window.StemLab.setupHiDPI(cLegacy, 300, 150);
    expect(cLegacy.width).toBe(600);
    expect(cLegacy.height).toBe(300);
    expect(cLegacy.style.width).toBe('300px');
    expect(cLegacy.style.height).toBe('150px');

    const cResp = document.createElement('canvas');
    cResp.style.width = '100%';
    const info = window.StemLab.setupHiDPI(cResp, 400, 200, { responsive: true });
    expect(info.dpr).toBe(2.5);
    expect(cResp.width).toBe(1000);
    expect(cResp.height).toBe(500);
    expect(cResp.style.width).toBe('100%');
    expect(cResp.style.height).toBe('');

    const cUnlock = document.createElement('canvas');
    window.StemLab.setupHiDPI(cUnlock, 200, 100, { lockCssSize: false });
    expect(cUnlock.style.width).toBe('');
    expect(cUnlock.width).toBe(500);
  });

  it('renders StemLab.CanvasStage with ResizeObserver, clamped DPR <= 2.5, setTransform, and document.hidden helper', async () => {
    vi.spyOn(window, 'devicePixelRatio', 'get').mockReturnValue(3);
    const transforms = [];
    const draws = [];
    let roCallback = null;
    const origRO = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(cb) { roCallback = cb; }
      observe() {}
      disconnect() {}
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      setTransform: (...args) => transforms.push(args),
    });

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(window.StemLab.CanvasStage, {
          width: 320,
          height: 180,
          'aria-label': 'Demo canvas stage',
          onDraw: (_ctx, info) => draws.push(info),
        }));
      });

      const canvas = host.querySelector('canvas');
      expect(canvas).not.toBeNull();
      expect(canvas.width).toBe(800); // 320 * 2.5
      expect(canvas.height).toBe(450); // 180 * 2.5
      expect(transforms.some((t) => t[0] === 2.5 && t[3] === 2.5)).toBe(true);
      expect(draws.length).toBeGreaterThanOrEqual(1);

      // Simulate container resize via ResizeObserver
      await act(async () => {
        roCallback([{ contentRect: { width: 500, height: 250 } }]);
      });
      expect(canvas.width).toBe(1250); // 500 * 2.5
      expect(canvas.height).toBe(625); // 250 * 2.5
      expect(typeof window.StemLab.CanvasStage.isPageHidden).toBe('function');
      expect(typeof window.StemLab.CanvasStage.onVisibilityChange).toBe('function');
    } finally {
      globalThis.ResizeObserver = origRO;
    }
  });
});

describe('P4 — Composable Filters, Pinned Favorites, Clamping & Dynamic Mastery Atlas', () => {
  it('composes Search + Category chips as AND-filters without clearing each other, and clears both via Clear filters', async () => {
    await mountHub({ tool: null });
    const search = host.querySelector('input[aria-label="Search STEAM Lab tools"]');
    const mathChip = host.querySelector('button[aria-label="Filter by Math"]');
    const scienceChip = host.querySelector('button[aria-label="Filter by Science"]');

    await clickEl(mathChip);
    expect(mathChip.getAttribute('aria-pressed')).toBe('true');

    await typeInto(search, 'Fraction');
    // Typing must NOT clear the Math category filter
    expect(mathChip.getAttribute('aria-pressed')).toBe('true');
    const mathFractionIds = [...host.querySelectorAll('.stem-tool-grid [data-stem-tool-id]')].map((b) => b.getAttribute('data-stem-tool-id'));
    expect(mathFractionIds).toContain('fractionViz');

    // Switching category chip to Science must NOT clear search text ('Fraction')
    await clickEl(scienceChip);
    expect(search.value).toBe('Fraction');
    const sciFractionIds = [...host.querySelectorAll('.stem-tool-grid [data-stem-tool-id]')].map((b) => b.getAttribute('data-stem-tool-id'));
    expect(sciFractionIds).not.toContain('fractionViz');

    // Clear filters resets both search and category
    const clearBtn = host.querySelector('button.stem-catalog-clear');
    expect(clearBtn).not.toBeNull();
    await clickEl(clearBtn);
    expect(search.value).toBe('');
    expect(scienceChip.getAttribute('aria-pressed')).toBe('false');
  });

  it('pins and unpins favorites with localStorage persistence and renders the Pinned quickbar', async () => {
    await mountHub({ tool: null });
    const pinBtn = host.querySelector('button[data-stem-pin-tool="waterCycle"]');
    expect(pinBtn).not.toBeNull();
    expect(pinBtn.getAttribute('aria-pressed')).toBe('false');

    await clickEl(pinBtn);
    expect(pinBtn.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem('alloflow_stem_pinned_tools_v1'))).toContain('waterCycle');
    expect(host.querySelector('[aria-label="Pinned STEM tools"]')).not.toBeNull();

    // Filter pinned narrows the grid
    const filterPinned = host.querySelector('[data-stem-pinned-filter="true"]');
    await clickEl(filterPinned);
    const ids = [...host.querySelectorAll('.stem-tool-grid [data-stem-tool-id]')].map((b) => b.getAttribute('data-stem-tool-id'));
    expect(ids).toEqual(['waterCycle']);
  });

  it('clamps card descriptions to 2 lines and dynamically expands Mastery Atlas beyond 15 curated tools', async () => {
    await mountHub({
      tool: null,
      labToolData: { _stemXP: { codingPlayground: { earned: 45 }, _total: 45 } },
    });
    const css = document.getElementById('stem-xp-keyframes')?.textContent || '';
    expect(css).toContain('-webkit-line-clamp: 2');

    // Dynamic Mastery Atlas surfaces non-curated tool with XP + Browse all domains toggle
    expect(host.textContent).toContain('Your Mastery Atlas');
    expect(host.textContent).toContain('45 / 100 XP');
    const browseBtn = host.querySelector('[data-stem-atlas-browse="true"]');
    expect(browseBtn).not.toBeNull();
    await clickEl(browseBtn);
    expect(host.querySelector('[data-stem-atlas-domains="true"]')).not.toBeNull();
  });
});

describe('P5 — Hook-Safe Opt-In stableFiber & Dead Code Removal', () => {
  it('keeps _modeSig remount guard by default and preserves fiber identity when stableFiber: true', async () => {
    const legacyMounts = [];
    const stableMounts = [];

    // Use two real IDs in _pluginOnlyTools so _pluginFallback mounts them
    window.StemLab.registerTool('semiconductor', {
      label: 'Legacy Guard Probe',
      render: (ctx) => {
        const tokenRef = ctx.React.useRef(null);
        if (!tokenRef.current) {
          tokenRef.current = Symbol('legacy-mount');
          legacyMounts.push(tokenRef.current);
        }
        return ctx.React.createElement('div', { 'data-tab': (ctx.toolData.semiconductor || {}).tab || 'a' }, 'legacy');
      },
    });
    window.StemLab.registerTool('statsLab', {
      label: 'Stable Fiber Probe',
      stableFiber: true,
      render: (ctx) => {
        const tokenRef = ctx.React.useRef(null);
        if (!tokenRef.current) {
          tokenRef.current = Symbol('stable-mount');
          stableMounts.push(tokenRef.current);
        }
        return ctx.React.createElement('div', { 'data-tab': (ctx.toolData.statsLab || {}).tab || 'a' }, 'stable');
      },
    });

    // Test legacy default remount on tab change
    const api1 = await mountHub({
      tool: 'semiconductor',
      labToolData: { semiconductor: { tab: 'a' } },
    });
    expect(legacyMounts).toHaveLength(1);
    await act(async () => {
      api1.setLabToolData({ semiconductor: { tab: 'b' } });
    });
    expect(legacyMounts).toHaveLength(2); // remounted safely

    await act(async () => root.unmount());
    host.remove();
    root = host = null;

    // Test stableFiber: true preserves fiber across internal tab switch
    const api2 = await mountHub({
      tool: 'statsLab',
      labToolData: { statsLab: { tab: 'a' } },
    });
    expect(stableMounts).toHaveLength(1);
    await act(async () => {
      api2.setLabToolData({ statsLab: { tab: 'b' } });
    });
    expect(stableMounts).toHaveLength(1); // zero unmount/remount!
  });

  it('removes provably unreachable _slideRuleCanvasRef and _musicSynthHookStubs while keeping _codingCanvasRef intact', () => {
    expect(HUB_SRC).not.toContain('_slideRuleCanvasRef');
    expect(HUB_SRC).not.toContain('_musicSynthHookStubs');
    expect(HUB_SRC).toContain('_codingCanvasRef');
  });
});
