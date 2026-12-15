// @vitest-environment jsdom
// Track W11-2 (stem-resilience-w11): +4 flagship Chromium behavior suites
// (opticsLab, weatherSystems, evoLab, aquarium), Batch-3 high-risk silent-catch
// hardening across 13 clean STEM tools (66 -> 0), and visual_panel_source.jsx
// dark-mode contrast paydown (26 -> 0 STYLE-LITERAL-VS-VAR findings).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { sliceBetween } from './helpers/anchored_slice.js';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const acorn = require('acorn');

const ROOT = process.cwd();
const W11_HARDENED_FILES = [
  'stem_lab/stem_tool_cephalopodlab.js',
  'stem_lab/stem_tool_autorepair.js',
  'stem_lab/stem_tool_singing.js',
  'stem_lab/stem_tool_statslab.js',
  'stem_lab/stem_tool_firstresponse.js',
  'stem_lab/stem_tool_cell.js',
  'stem_lab/stem_tool_weathersystems.js',
  'stem_lab/stem_tool_fireecology.js',
  'stem_lab/stem_tool_coding.js',
  'stem_lab/stem_tool_algebracas.js',
  'stem_lab/stem_tool_optics.js',
  'stem_lab/stem_tool_evolab.js',
  'stem_lab/stem_tool_aquarium.js',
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

describe('W11-2 STEM behavior, silent-catch, and dark-mode static invariants', () => {
  it('eliminates all 66 empty high-risk catches across all 13 W11 hardened STEM tools', () => {
    const remaining = [];
    for (const relPath of W11_HARDENED_FILES) {
      remaining.push(...findEmptyHighRiskCatches(relPath));
    }
    expect(remaining).toEqual([]);
  });

  it('registers all 15 Chromium behavior suites (14 distinct flagship tools) with interactive deltas and unmount checks', () => {
    const src = readFileSync(resolve(ROOT, 'dev-tools/check_stem_behavior.cjs'), 'utf8');
    const suitesSection = sliceBetween(
      src,
      'const TEST_SUITES = [',
      'const suitesToRun =',
      { file: 'dev-tools/check_stem_behavior.cjs', label: 'TEST_SUITES registry' }
    );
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
      'opticsLab',
      'weatherSystems',
      'evoLab',
      'aquarium',
    ];
    for (const id of expectedTools) {
      expect(suitesSection).toContain(`toolId: '${id}'`);
    }
    const suiteCount = (suitesSection.match(/^\s+toolId:\s*'/gm) || []).length;
    expect(suiteCount).toBe(15);

    const w11Block = sliceBetween(
      suitesSection,
      "// ── Optics Lab (thin-lens ray/focal physics",
      '\n];',
      { file: 'dev-tools/check_stem_behavior.cjs', label: 'W11 4 flagship suites' }
    );
    expect(w11Block).toContain("toolDataKey: '_aquarium'");
    expect((w11Block.match(/verifyUnmount:\s*true/g) || []).length).toBe(4);
    expect((w11Block.match(/interactSteps:\s*\[/g) || []).length).toBe(4);
  });

  it('gates window.__testHooks publication and cleans up on unmount in opticsLab, weatherSystems, evoLab, and aquarium', () => {
    const specs = [
      { file: 'stem_lab/stem_tool_optics.js', key: 'opticsLab' },
      { file: 'stem_lab/stem_tool_weathersystems.js', key: 'weatherSystems' },
      { file: 'stem_lab/stem_tool_evolab.js', key: 'evoLab' },
      { file: 'stem_lab/stem_tool_aquarium.js', key: 'aquarium' },
    ];
    for (const { file, key } of specs) {
      const src = readFileSync(resolve(ROOT, file), 'utf8');
      expect(src).toContain(`window.__testHooks.${key} = {`);
      expect(src).toContain(`delete window.__testHooks.${key}`);
    }
  });

  it('eliminates all STYLE-LITERAL-VS-VAR inline style findings in visual_panel_source.jsx and keeps mirrors synced', () => {
    const src = readFileSync(resolve(ROOT, 'visual_panel_source.jsx'), 'utf8');
    const EXTREME_COLOR = /#fff(?:fff)?\b|#000(?:000)?\b|\brgba?\(\s*255\s*,\s*255\s*,\s*255\b|\brgba?\(\s*0\s*,\s*0\s*,\s*0\b|(?<![-\w])white(?![-\w])|(?<![-\w])black(?![-\w])/i;
    const styleRe = /style\s*=\s*\{\{([\s\S]{0,400}?)\}\}/g;
    const hits = [];
    let sm;
    while ((sm = styleRe.exec(src))) {
      if (EXTREME_COLOR.test(sm[1]) && /var\(\s*--/.test(sm[1])) {
        hits.push(sm[1].replace(/\s+/g, ' ').slice(0, 80));
      }
    }
    expect(hits).toEqual([]);

    const a11yCss = sliceBetween(
      src,
      'function _ensureVisualPanelA11yCss()',
      '_ensureVisualPanelA11yCss();',
      { file: 'visual_panel_source.jsx', label: '_ensureVisualPanelA11yCss' }
    );
    expect(a11yCss).toContain('--allo-vp-active-bg');
    expect(a11yCss).toContain('--allo-vp-active-fg');
    expect(a11yCss).toContain('--allo-vp-danger-bg');
    expect(a11yCss).toContain('--allo-vp-violet-bg');
    expect(a11yCss).toContain('--allo-vp-dialog-shadow');

    const rootMod = readFileSync(resolve(ROOT, 'visual_panel_module.js'), 'utf8');
    for (const mirror of presentCopies([
      'desktop/web-app/public/visual_panel_module.js',
      'desktop/web-app/build/visual_panel_module.js',
      'desktop/app-build/visual_panel_module.js',
    ])) {
      expect(readFileSync(resolve(ROOT, mirror), 'utf8')).toBe(rootMod);
    }
  });
});

describe('W11-2 runtime resilience under failing storage and test-hook lifecycle cleanup', () => {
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

  it('opticsLab, statsLab, firstResponse, and weatherSystems degrade cleanly under throwing storage with strictly PII-free warnings', async () => {
    const secretMarker = 'PRIVATE_STUDENT_W11_SECRET_91';
    const secErr = new Error('Storage denied: ' + secretMarker);
    secErr.name = 'SecurityError';
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw secErr; });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw secErr; });

    const ssrCases = [
      ['stem_lab/stem_tool_optics.js', 'opticsLab', { opticsLab: { mode: 'lenses' } }, '[OpticsLab]'],
      ['stem_lab/stem_tool_firstresponse.js', 'firstResponse', { firstResponse: {} }, '[FirstResponse]'],
    ];

    for (const [file, id, seed, prefix] of ssrCases) {
      resetStemLab();
      warnSpy.mockClear();
      loadTool(file, id);
      const html = renderTool(id, seed);
      expect(html.length).toBeGreaterThan(100);
      const matching = warnSpy.mock.calls.filter((c) => String(c[0]).startsWith(prefix));
      expect(matching.length).toBeGreaterThanOrEqual(1);
      expect(matching.every((c) => c[1] === 'SecurityError')).toBe(true);
      expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(secretMarker);
    }

    // statsLab and weatherSystems restore persisted storage inside React.useEffect — mount with act()
    const actDesc = Object.getOwnPropertyDescriptor(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const mountCases = [
      ['stem_lab/stem_tool_statslab.js', 'statsLab', { statsLab: {} }, '[StatsLab]'],
      ['stem_lab/stem_tool_weathersystems.js', 'weatherSystems', { weatherSystems: { tab: 'map', motion: false } }, '[WeatherSystems]'],
    ];
    try {
      const h = React.createElement;
      for (const [file, id, seed, prefix] of mountCases) {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = ReactDOMClient.createRoot(host);
        try {
          resetStemLab();
          warnSpy.mockClear();
          const cfg = loadTool(file, id);
          function MountHost() {
            const [store, setStore] = React.useState(seed);
            return cfg.render(makeCtx({ toolData: store, setToolData: setStore }));
          }
          await React.act(async () => { root.render(h(MountHost)); });
          expect(host.innerHTML.length).toBeGreaterThan(100);
          const matching = warnSpy.mock.calls.filter((c) => String(c[0]).startsWith(prefix));
          expect(matching.length).toBeGreaterThanOrEqual(1);
          expect(matching.every((c) => c[1] === 'SecurityError')).toBe(true);
          expect(JSON.stringify(matching)).not.toContain(secretMarker);
          await React.act(async () => { root.unmount(); });
        } finally {
          host.remove();
        }
      }
    } finally {
      if (actDesc) Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', actDesc);
      else delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    }
  });

  it('opticsLab, weatherSystems, evoLab, and aquarium keep production hook-free and remove window.__testHooks entries on unmount', async () => {
    const actDesc = Object.getOwnPropertyDescriptor(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const h = React.createElement;

    const specs = [
      { file: 'stem_lab/stem_tool_optics.js', id: 'opticsLab', key: 'opticsLab', seed: { opticsLab: { mode: 'lenses', lensFocal: 12, lensDo: 25 } } },
      { file: 'stem_lab/stem_tool_weathersystems.js', id: 'weatherSystems', key: 'weatherSystems', seed: { weatherSystems: { tab: 'map', scenario: 'coldFront', motion: false } } },
      { file: 'stem_lab/stem_tool_evolab.js', id: 'evoLab', key: 'evoLab', seed: { evoLab: { view: 'predatorVision' } } },
      { file: 'stem_lab/stem_tool_aquarium.js', id: 'aquarium', key: 'aquarium', seed: { _aquarium: { mode: 'tank', selectedTank: 'freshwater', tankFish: ['neon'], tankPlants: ['java_fern'], waterChem: { ammonia: 0.2, nitrite: 0.1, nitrate: 10, pH: 7.0, temp: 76, dissolvedO2: 7.0, co2: 3 }, soundEnabled: false } } },
    ];

    try {
      for (const spec of specs) {
        // Production mode: window.__testHooks absent -> stays undefined
        delete window.__testHooks;
        resetStemLab();
        const cfgProd = loadTool(spec.file, spec.id);
        const hostProd = document.createElement('div');
        document.body.appendChild(hostProd);
        const rootProd = ReactDOMClient.createRoot(hostProd);
        try {
          function ProdHost() {
            const [store, setStore] = React.useState(spec.seed);
            return cfgProd.render(makeCtx({ toolData: store, setToolData: setStore }));
          }
          await React.act(async () => { rootProd.render(h(ProdHost)); });
          expect(hostProd.innerHTML.length).toBeGreaterThan(100);
          expect(window.__testHooks).toBeUndefined();
          await React.act(async () => { rootProd.unmount(); });
        } finally {
          hostProd.remove();
        }

        // Test-hook mode: populates window.__testHooks[key] and cleans up on unmount
        window.__testHooks = {};
        resetStemLab();
        const cfgHook = loadTool(spec.file, spec.id);
        const hostHook = document.createElement('div');
        document.body.appendChild(hostHook);
        const rootHook = ReactDOMClient.createRoot(hostHook);
        try {
          function HookHost() {
            const [store, setStore] = React.useState(spec.seed);
            return cfgHook.render(makeCtx({ toolData: store, setToolData: setStore }));
          }
          await React.act(async () => { rootHook.render(h(HookHost)); });
          expect(window.__testHooks[spec.key]).toBeDefined();
          expect(typeof window.__testHooks[spec.key].getState).toBe('function');
          await React.act(async () => { rootHook.unmount(); });
          expect(window.__testHooks[spec.key]).toBeUndefined();
        } finally {
          hostHook.remove();
        }
      }
    } finally {
      if (actDesc) Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', actDesc);
      else delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    }
  });
});
