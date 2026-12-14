// @vitest-environment jsdom
// Track W10-4 (stem-behavior-a11y-w10): +3 flagship Chromium behavior suites
// (waterCycle, titrationLab, epidemicSim) & Batch-2 high-risk silent-catch hardening
// with strictly PII-free diagnostic warnings across 10 clean STEM tools.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const acorn = require('acorn');

const ROOT = process.cwd();
const W10_HARDENED_FILES = [
  'stem_lab/stem_tool_watercycle.js',
  'stem_lab/stem_tool_titration.js',
  'stem_lab/stem_tool_epidemic.js',
  'stem_lab/stem_tool_applab.js',
  'stem_lab/stem_tool_platetectonics.js',
  'stem_lab/stem_tool_ratios.js',
  'stem_lab/stem_tool_money.js',
  'stem_lab/stem_tool_worldbuilder.js',
  'stem_lab/stem_tool_machinelab.js',
  'stem_lab/stem_tool_volume.js',
];

const HIGH_RISK_TRY_RE = /localStorage\.(?:getItem|setItem|removeItem)|sessionStorage\.(?:getItem|setItem|removeItem)|storage\.(?:getItem|setItem|removeItem)|indexedDB|JSON\.parse|JSON\.stringify|WebGLRenderTarget|AudioContext|webkitAudioContext|writeClipboard|navigator\.clipboard|createObjectURL|onSafetyFlag|onFlag\s*\(|flagFn\s*\(|ptSaveSnapshot/;

function findEmptyHighRiskCatches(relPath) {
  const src = readFileSync(resolve(ROOT, relPath), 'utf8');
  const lines = src.split('\n');
  const ast = acorn.parse(src, {
    ecmaVersion: 2022,
    allowReturnOutsideFunction: true,
    allowAwaitOutsideFunction: true,
    allowImportExportEverywhere: true,
    allowHashBang: true,
    allowSuperOutsideMethod: true,
    locations: true,
  });
  const hits = [];
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (node.type === 'TryStatement' && node.handler && node.handler.body && node.handler.body.body.length === 0) {
      const lineIdx = node.handler.loc.start.line - 1;
      if ((lines[lineIdx] || '').length <= 1000) {
        const trySrc = src.slice(node.block.start, node.block.end);
        if (HIGH_RISK_TRY_RE.test(trySrc)) {
          hits.push({ file: relPath, line: node.handler.loc.start.line, snippet: trySrc.replace(/\s+/g, ' ').slice(0, 100) });
        }
      }
    }
    for (const k of Object.keys(node)) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'range') continue;
      if (node[k] && typeof node[k] === 'object') walk(node[k]);
    }
  }
  walk(ast);
  return hits;
}

describe('W10-4 STEM behavior & silent-catch static invariants', () => {
  it('eliminates all empty high-risk persistence/JSON/audio/export/safety catches across all 10 W10 hardened STEM tools', () => {
    const remaining = [];
    for (const relPath of W10_HARDENED_FILES) {
      remaining.push(...findEmptyHighRiskCatches(relPath));
    }
    expect(remaining).toEqual([]);
  });

  it('registers all 11 Chromium behavior suites (10 distinct flagship tools) in dev-tools/check_stem_behavior.cjs', () => {
    const src = readFileSync(resolve(ROOT, 'dev-tools/check_stem_behavior.cjs'), 'utf8');
    const expectedTools = [
      'roadReady',
      'coasterLab',
      'flightSim',
      'beehive',
      'nutritionLab',
      'wave',
      'solarSystem',
      'waterCycle',
      'titrationLab',
      'epidemicSim',
    ];
    for (const id of expectedTools) {
      expect(src).toContain(`toolId: '${id}'`);
    }
    const suiteCount = (src.match(/^\s+toolId:\s*'/gm) || []).length;
    expect(suiteCount).toBeGreaterThanOrEqual(11);
  });

  it('gates window.__testHooks publication and cleans up on teardown in waterCycle, titrationLab, and epidemicSim', () => {
    const specs = [
      { file: 'stem_lab/stem_tool_watercycle.js', key: 'waterCycle' },
      { file: 'stem_lab/stem_tool_titration.js', key: 'titrationLab' },
      { file: 'stem_lab/stem_tool_epidemic.js', key: 'epidemicSim' },
    ];
    for (const { file, key } of specs) {
      const src = readFileSync(resolve(ROOT, file), 'utf8');
      expect(src).toContain(`window.__testHooks.${key} = {`);
      expect(src).toContain(`delete window.__testHooks.${key}`);
    }
  });
});

describe('W10-4 runtime resilience under failing storage & hook cleanup', () => {
  let warnSpy;
  beforeEach(() => {
    resetStemLab();
    try { window.localStorage.clear(); } catch (_) {}
    delete window.__testHooks;
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete window.__testHooks;
    try { window.localStorage.clear(); } catch (_) {}
  });

  it('appLab degrades cleanly when localStorage throws SecurityError and emits strictly PII-free diagnostic warnings', () => {
    const secretMarker = 'PRIVATE_STUDENT_APPLAB_SECRET_42';
    const secErr = new Error('Storage denied: ' + secretMarker);
    secErr.name = 'SecurityError';
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw secErr; });

    loadTool('stem_lab/stem_tool_applab.js', 'appLab');
    const html = renderTool('appLab', { appLab: {} });
    expect(html.length).toBeGreaterThan(100);

    const appLabWarns = warnSpy.mock.calls.filter((c) => String(c[0]).startsWith('[AppLab]'));
    expect(appLabWarns.length).toBeGreaterThanOrEqual(1);
    expect(appLabWarns.every((c) => c[1] === 'SecurityError')).toBe(true);
    expect(JSON.stringify(appLabWarns)).not.toContain(secretMarker);
  });

  it('plateTectonics degrades cleanly when localStorage throws and logs only error name with zero PII leakage', () => {
    const secretMarker = 'PRIVATE_STUDENT_TECTONICS_NOTE_99';
    const secErr = new Error('Denied: ' + secretMarker);
    secErr.name = 'SecurityError';
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw secErr; });

    loadTool('stem_lab/stem_tool_platetectonics.js', 'plateTectonics');
    const html = renderTool('plateTectonics', { plateTectonics: {} });
    expect(html.length).toBeGreaterThan(100);

    const ptWarns = warnSpy.mock.calls.filter((c) => String(c[0]).startsWith('[PlateTectonics]'));
    expect(ptWarns.length).toBeGreaterThanOrEqual(1);
    expect(ptWarns.every((c) => c[1] === 'SecurityError')).toBe(true);
    expect(JSON.stringify(ptWarns)).not.toContain(secretMarker);
  });

  it('ratioLab, moneyMath, volume, and waterCycle render cleanly under throwing storage with zero PII in warnings', () => {
    const secretMarker = 'PRIVATE_STUDENT_STORAGE_LEAK_GUARD';
    const quotaErr = new Error('Blocked: ' + secretMarker);
    quotaErr.name = 'QuotaExceededError';
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw quotaErr; });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw quotaErr; });

    const cases = [
      ['stem_lab/stem_tool_ratios.js', 'ratioLab'],
      ['stem_lab/stem_tool_money.js', 'moneyMath'],
      ['stem_lab/stem_tool_volume.js', 'volume'],
      ['stem_lab/stem_tool_watercycle.js', 'waterCycle'],
    ];
    for (const [file, id] of cases) {
      resetStemLab();
      loadTool(file, id);
      const html = renderTool(id, { [id]: {} });
      expect(html.length).toBeGreaterThan(100);
    }
    expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(secretMarker);
  });

  it('titrationLab and epidemicSim stay hook-free when window.__testHooks is absent and clean up on unmount when enabled', async () => {
    const actDesc = Object.getOwnPropertyDescriptor(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    try {
      // Production mode: no window.__testHooks created
      const tCfg = loadTool('stem_lab/stem_tool_titration.js', 'titrationLab');
      const h = React.createElement;
      function TitrHost() {
        const [store, setStore] = React.useState({ titrationLab: { labTab: 'titrate', safetyChecked: true } });
        return tCfg.render(makeCtx({ toolData: store, setToolData: setStore }));
      }
      await React.act(async () => { root.render(h(TitrHost)); });
      expect(host.innerHTML.length).toBeGreaterThan(100);
      expect(window.__testHooks).toBeUndefined();
      await React.act(async () => { root.unmount(); });

      // Test-hook mode: epidemicSim mounts and cleans up hook on unmount
      window.__testHooks = { epidemicSim: { sentinel: true } };
      resetStemLab();
      const eCfg = loadTool('stem_lab/stem_tool_epidemic.js', 'epidemicSim');
      const host2 = document.createElement('div');
      document.body.appendChild(host2);
      const root2 = ReactDOMClient.createRoot(host2);
      try {
        function EpiHost() {
          const [store, setStore] = React.useState({ epidemicSim: { tab: 'sir', showParticleView: true, particleRunning: true } });
          return eCfg.render(makeCtx({ toolData: store, setToolData: setStore }));
        }
        await React.act(async () => { root2.render(h(EpiHost)); });
        expect(host2.innerHTML.length).toBeGreaterThan(100);
        await React.act(async () => { root2.unmount(); });
        expect(window.__testHooks.epidemicSim).toBeUndefined();
      } finally {
        host2.remove();
      }
    } finally {
      host.remove();
      if (actDesc) Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', actDesc);
      else delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    }
  });
});
