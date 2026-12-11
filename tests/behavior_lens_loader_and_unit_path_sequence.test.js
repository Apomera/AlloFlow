// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import {
  setupThroughline, seedStorage, clearStorage,
  sampleUnit, sampleHistory, sampleUnits, React,
} from './helpers/throughline_harness.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = resolve(ROOT, 'desktop/web-app/node_modules');
const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
const { act } = require(resolve(MODULES_DIR, 'react-dom/test-utils'));
const bdm = require(resolve(ROOT, 'dev-tools/build_browser_delivery_manifest.cjs'));

const sha384 = (rel) => 'sha384-' + createHash('sha384').update(readFileSync(resolve(ROOT, rel))).digest('base64');

function extractLazyBehaviorLensFactory(hostText) {
  const start = hostText.indexOf('window.__alloLazyBehaviorLens = (function()');
  const end = hostText.indexOf('if (window.__alloBehaviorLensRequested)', start);
  if (start < 0 || end < 0) throw new Error('__alloLazyBehaviorLens block not found');
  return hostText.slice(start, end);
}

describe('BehaviorLens loader retry & SRI parity', () => {
  it('wires loaderName="__alloLazyBehaviorLens" on CDNModuleGate and keeps BehaviorLens + Unit Path SRI synced across all 3 hosts', () => {
    const blDigest = sha384('behavior_lens_module.js');
    const mmDigest = sha384('mind_map_module.js');
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
    const releaseIds = [];
    for (const host of hosts) {
      const text = readFileSync(resolve(ROOT, host), 'utf8');
      expect(text, host).toContain('loaderName="__alloLazyBehaviorLens" moduleKey="BehaviorLens"');
      const manifest = bdm.readEmbeddedManifest(text);
      expect(manifest.assets['behavior_lens_module.js'].integrity, host).toBe(blDigest);
      expect(manifest.assets['mind_map_module.js'].integrity, host).toBe(mmDigest);
      releaseIds.push(manifest.releaseId);
    }
    expect(releaseIds[1]).toBe(releaseIds[0]);
    expect(releaseIds[2]).toBe(releaseIds[0]);
  });

  it('propagates BehaviorLensWorkspace failure to BehaviorLens and retries cleanly instead of latching forever', () => {
    const antiText = readFileSync(resolve(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    const block = extractLazyBehaviorLensFactory(antiText);

    const registry = {};
    const loads = [];
    const retries = [];
    const listeners = new Set();
    const fakeWindow = {
      AlloModules: {},
      addEventListener(type, fn) { if (type === 'alloflow:module-registry-changed') listeners.add(fn); },
      removeEventListener(type, fn) { if (type === 'alloflow:module-registry-changed') listeners.delete(fn); },
      __alloRetryModule(name) {
        retries.push(name);
        registry[name] = { status: 'pending' };
        return true;
      },
    };
    const emitRegistryChange = () => {
      for (const fn of [...listeners]) fn();
    };
    const setStatus = (name, status) => {
      registry[name] = { status };
      emitRegistryChange();
    };
    const loadModule = (name, url) => {
      loads.push({ name, url });
      registry[name] = { status: 'pending' };
    };

    new Function('window', '__alloModuleRegistry', '__alloSetModuleStatus', 'loadModule', block)(
      fakeWindow, registry, setStatus, loadModule
    );

    // 1. Initial open loads BehaviorLensWorkspace
    fakeWindow.__alloLazyBehaviorLens();
    expect(loads.map((x) => x.name)).toEqual(['BehaviorLensWorkspace']);

    // 2. If BehaviorLensWorkspace fails, BehaviorLens must transition to 'failed' so CDNModuleGate exposes Retry
    setStatus('BehaviorLensWorkspace', 'failed');
    expect(registry.BehaviorLens.status).toBe('failed');

    // 3. Clicking Retry re-invokes __alloLazyBehaviorLens -> retries BehaviorLensWorkspace
    fakeWindow.__alloLazyBehaviorLens();
    expect(retries).toEqual(['BehaviorLensWorkspace']);
    expect(registry.BehaviorLens.status).toBe('idle');

    // 4. Once BehaviorLensWorkspace registers, BehaviorLens loads automatically
    fakeWindow.AlloModules.BehaviorLensWorkspace = { ready: true };
    setStatus('BehaviorLensWorkspace', 'loaded');
    expect(loads.map((x) => x.name)).toEqual(['BehaviorLensWorkspace', 'BehaviorLens']);

    // 5. If BehaviorLens itself fails, calling __alloLazyBehaviorLens again retries BehaviorLens
    setStatus('BehaviorLens', 'failed');
    fakeWindow.__alloLazyBehaviorLens();
    expect(retries).toEqual(['BehaviorLensWorkspace', 'BehaviorLens']);
  });
});

describe('Learning Web: Unit Path — Sequence Planner (Option A)', () => {
  beforeEach(() => {
    clearStorage();
    localStorage.removeItem('alloflow_throughline_units_v2');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  });

  function mount(over) {
    const C = setupThroughline();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    const props = Object.assign({
      isOpen: true, onClose: () => {}, addToast: () => {}, studentNickname: '',
      t: (_k, fb) => (typeof fb === 'string' ? fb : ''),
      history: sampleHistory(), units: sampleUnits(), onOpenLesson: () => {},
    }, over || {});
    act(() => { root.render(React.createElement(C, props)); });
    return {
      host,
      cleanup() {
        try { act(() => root.unmount()); } catch (_) {}
        host.remove();
      },
    };
  }

  it('defaults to ordered Sequence view with step reordering, prerequisite toggling, remove-and-splice, and theme CSS', () => {
    seedStorage(sampleUnit());
    const m = mount();

    // Scoped dark/reading-theme CSS is injected
    expect(document.getElementById('allo-unit-path-theme-css')).toBeTruthy();

    // Ordered cards rendered in Sequence view
    const cardsBefore = Array.from(m.host.querySelectorAll('[role="group"]'));
    expect(cardsBefore).toHaveLength(2);
    expect(cardsBefore[0].textContent).toContain('Source Intro');
    expect(cardsBefore[1].textContent).toContain('Key Terms');

    // Click connector between Step 1 and Step 2 to toggle Prerequisite gate
    const connBtn = m.host.querySelector('.up-conn-btn');
    expect(connBtn).toBeTruthy();
    expect(connBtn.textContent).toBe('→');
    act(() => { connBtn.click(); });
    expect(m.host.querySelector('.up-conn-btn').textContent).toContain('Prereq');

    // Move Step 2 earlier -> swaps order so Key Terms becomes Step 1
    const moveEarlierBtn = Array.from(m.host.querySelectorAll('button')).find((b) => (b.getAttribute('aria-label') || '').includes('Step 2') && b.textContent === '←');
    expect(moveEarlierBtn).toBeTruthy();
    act(() => { moveEarlierBtn.click(); });
    const cardsAfterSwap = Array.from(m.host.querySelectorAll('[role="group"]'));
    expect(cardsAfterSwap[0].textContent).toContain('Key Terms');
    expect(cardsAfterSwap[1].textContent).toContain('Source Intro');

    // Add a 3rd step via the inline "+ Add next step" card
    const addNextBtn = m.host.querySelector('.up-add-card');
    expect(addNextBtn).toBeTruthy();
    act(() => { addNextBtn.click(); });
    expect(m.host.querySelectorAll('[role="group"]')).toHaveLength(3);

    // Remove Step 2 via its ✕ button -> splices Step 1 -> Step 3 cleanly
    const rmStep2 = Array.from(m.host.querySelectorAll('button')).find((b) => (b.getAttribute('aria-label') || '').includes('2') && b.textContent === '✕');
    expect(rmStep2).toBeTruthy();
    act(() => { rmStep2.click(); });
    expect(m.host.querySelectorAll('[role="group"]')).toHaveLength(2);

    m.cleanup();
  });

  it('switches cleanly between History Units with independent multi-unit persistence and fixes Canvas pointerEvents', () => {
    seedStorage(sampleUnit());
    const m = mount();

    // History Unit switcher lists both sample units
    const switcher = m.host.querySelector('select[aria-label="Switch unit path"]');
    expect(switcher).toBeTruthy();
    expect(switcher.textContent).toContain('Water Cycle');
    expect(switcher.textContent).toContain('Rocks');

    // Switch to u_other (Rocks) -> builds its path without wiping Water Cycle in multi-unit store
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    act(() => {
      setter.call(switcher, 'u_other');
      switcher.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(m.host.textContent).toContain('Exit Ticket');

    // Switch back to u_fix (Water Cycle) -> restores Water Cycle path from multi-unit storage
    act(() => {
      setter.call(switcher, 'u_fix');
      switcher.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(m.host.textContent).toContain('Source Intro');

    // Switch to optional Canvas view and verify overlay container has pointerEvents: 'none' while cards have pointerEvents: 'auto'
    const canvasToggle = Array.from(m.host.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Canvas'));
    expect(canvasToggle).toBeTruthy();
    act(() => { canvasToggle.click(); });
    const card = m.host.querySelector('[role="group"]');
    expect(card.style.pointerEvents).toBe('auto');
    expect(card.parentElement.style.pointerEvents).toBe('none');

    m.cleanup();
  });
});
