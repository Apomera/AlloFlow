// @vitest-environment jsdom
// Track W8-4 (stem-resilience-w8): Silent-catch cleanup, circuit find-deref null-guards,
// WebGL/audio error recovery, and resilient persistence diagnostics across flagship STEM tools.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const acorn = require('acorn');

const ROOT = process.cwd();
const HARDENED_FILES = [
  'stem_lab/stem_tool_circuit.js',
  'stem_lab/stem_tool_beehive.js',
  'stem_lab/stem_tool_flightsim.js',
  'stem_lab/stem_tool_swimlab.js',
  'stem_lab/stem_tool_physics.js',
  'stem_lab/stem_tool_throwlab.js',
  'stem_lab/stem_tool_music.js',
  'stem_lab/stem_tool_coasterlab.js',
  'stem_lab/stem_tool_roadready.js',
  'stem_lab/stem_tool_geometryworld.js',
];

const HIGH_RISK_TRY_RE = /localStorage\.(?:getItem|setItem|removeItem)|sessionStorage\.(?:getItem|setItem|removeItem)|storage\.(?:getItem|setItem|removeItem)|indexedDB|JSON\.parse|JSON\.stringify|WebGLRenderTarget|AudioContext|webkitAudioContext|writeClipboard|navigator\.clipboard|createObjectURL|onSafetyFlag|onFlag\s*\(|flagFn\s*\(/;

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

describe('W8-4 STEM resilience static & structural invariants', () => {
  it('eliminates all empty high-risk persistence/JSON/audio/export/safety catches across all 10 hardened STEM tools', () => {
    const remaining = [];
    for (const relPath of HARDENED_FILES) {
      remaining.push(...findEmptyHighRiskCatches(relPath));
    }
    expect(remaining).toEqual([]);
  });

  it('restores Three.js render target in coasterLab capturePhoto catch path to prevent viewport lock', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_coasterlab.js'), 'utf8');
    expect(src).toContain("try{ if(renderer) renderer.setRenderTarget(null); }catch(_rtErr){ console.warn('[CoasterLab] render target reset failed:'");
    expect(src).toContain("console.warn('[CoasterLab] ride photo capture failed:'");
  });

  it('resets stall-horn audio node refs and active latch in flightSim catch path', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_flightsim.js'), 'utf8');
    expect(src).toContain('} catch(e) { sh.osc = null; sh.lfo = null; sh.gain = null; sh.lfoGain = null; sh.active = false; }');
  });

  it('guards all 7 circuit .find() dereference sites against missing parts/wires/ports', () => {
    const src = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_circuit.js'), 'utf8');
    expect(src).toContain('const port=p&&circuitMapPorts(p).find(t=>t.key===item.key);\n          if(port)connect(armed,port.node);');
    expect(src).toContain('if(colors[index]){const lastWire=board.wires.find(q=>q.id===path.last);if(lastWire)wire={...wire,color:lastWire.color};}');
    expect(src).toContain('const color=id=>board.wires.find(w=>w.id===id)?.color;');
    expect(src).toContain('id=>{const hit=targets.find(c=>c.part===id);if(hit)move({pin:hit.pin});}');
    expect(src).toContain('k=>{const hit=eligible.find(c=>c.strip===k);if(hit)move({pin:hit.pin});}');
    expect(src).toContain('const previewReadingPart=previewing&&readingBoard.parts.find(p=>p.id===previewing.id);');
    expect(src).toContain('const previewStagePart=previewing&&parts.find(p=>p.id===previewing.id);');
  });

  it('registers flightSim, beehive, and nutritionLab suites in dev-tools/check_stem_behavior.cjs', () => {
    const src = readFileSync(resolve(ROOT, 'dev-tools/check_stem_behavior.cjs'), 'utf8');
    expect(src).toContain("toolId: 'flightSim'");
    expect(src).toContain("toolId: 'beehive'");
    expect(src).toContain("toolId: 'nutritionLab'");
    expect(src).toContain("hookKey: 'nutritionBodyMap'");
  });
});

describe('W8-4 runtime resilience under corrupt storage & failing persistence', () => {
  let warnSpy;
  beforeEach(() => {
    resetStemLab();
    try { window.localStorage.clear(); } catch (_) {}
    delete window.__alloflowSwimLab;
    delete window.__alloflowThrowLab;
    delete window.__alloflowPhysics;
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    try { window.localStorage.clear(); } catch (_) {}
  });

  it('beehive handles corrupt companion-garden localStorage JSON gracefully with non-PII diagnostic warning', () => {
    const secretMarker = 'PRIVATE_STUDENT_NOTE_SHOULD_NOT_LOG';
    window.localStorage.setItem('alloflow_stemlab_v2', '{broken:' + secretMarker);
    loadTool('stem_lab/stem_tool_beehive.js', 'beehive');
    const html = renderTool('beehive', { beehive: { viewMode: 'beekeeper', tutorialDone: true } });
    expect(html.length).toBeGreaterThan(100);
    const beeWarns = warnSpy.mock.calls.filter((c) => String(c[0]).includes('[Beehive] companion garden storage read failed:'));
    expect(beeWarns.length).toBeGreaterThanOrEqual(1);
    expect(beeWarns[0][1]).toBe('SyntaxError');
    expect(JSON.stringify(beeWarns)).not.toContain(secretMarker);
  });

  it('throwlab hydrates safely when persisted state JSON is corrupt and emits non-PII warning', () => {
    const secretMarker = 'STUDENT_SECRET_THROWLAB_123';
    window.localStorage.setItem('throwlab.state.v1', '{bad_json:' + secretMarker);
    loadTool('stem_lab/stem_tool_throwlab.js', 'throwlab');
    const html = renderTool('throwlab', { throwlab: {} });
    expect(html.length).toBeGreaterThan(100);
    const tlWarns = warnSpy.mock.calls.filter((c) => String(c[0]).includes('[ThrowLab] persisted state JSON parse failed:'));
    expect(tlWarns.length).toBeGreaterThanOrEqual(1);
    expect(tlWarns[0][1]).toBe('SyntaxError');
    expect(JSON.stringify(tlWarns)).not.toContain(secretMarker);
  });

  it('swimlab hydrates safely on mount when localStorage contains corrupt JSON without throwing', async () => {
    const actDesc = Object.getOwnPropertyDescriptor(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    try {
      const secretMarker = 'STUDENT_SECRET_SWIMLAB_999';
      window.localStorage.setItem('swimLab.state.v1', '{corrupt:' + secretMarker);
      const cfg = loadTool('stem_lab/stem_tool_swimlab.js', 'swimLab');
      const h = React.createElement;
      function Host() {
        const [store, setStore] = React.useState({ swimLab: {} });
        return cfg.render(makeCtx({ toolData: store, setToolData: setStore }));
      }
      await React.act(async () => { root.render(h(Host)); });
      expect(host.innerHTML.length).toBeGreaterThan(100);
      const swWarns = warnSpy.mock.calls.filter((c) => String(c[0]).includes('[SwimLab] persisted state JSON parse failed:'));
      expect(swWarns.length).toBeGreaterThanOrEqual(1);
      expect(swWarns[0][1]).toBe('SyntaxError');
      expect(JSON.stringify(swWarns)).not.toContain(secretMarker);
    } finally {
      await React.act(async () => { root.unmount(); });
      host.remove();
      if (actDesc) Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', actDesc);
      else delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    }
  });
});
