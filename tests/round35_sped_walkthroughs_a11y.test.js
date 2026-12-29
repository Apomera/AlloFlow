import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act;
let root, host;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  loadAlloModule('udl_walkthrough_module.js');
  loadAlloModule('sped_timelines_module.js');
  loadAlloModule('maine_sld_practice_module.js');
  loadAlloModule('walkthrough_copilot_cdn_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  document.documentElement.dir = 'ltr';
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, overflow: '' };
  delete window.AlloSpeechPlayer;
  vi.restoreAllMocks();
});

function mount(el, dir = 'ltr') {
  document.documentElement.dir = dir;
  host = document.createElement('div');
  host.dir = dir;
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(el));
  return host;
}

function pressKey(target, key) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

function resolveComponent(mod, preferredKeys = []) {
  if (typeof mod === 'function' || (mod && mod.$$typeof)) return mod;
  for (const k of preferredKeys) {
    if (typeof mod?.[k] === 'function' || mod?.[k]?.$$typeof) return mod[k];
  }
  return Object.values(mod || {}).find(v => (typeof v === 'function' && /^[A-Z]/.test(v.name || '')) || v?.$$typeof)
    || Object.values(mod || {}).find(v => typeof v === 'function');
}

describe('Round 35: UDL Walkthrough, SpEd Timelines, Maine SLD Case Lab, and Walkthrough Copilot a11y', () => {
  it('UDL Walkthrough & SpEd Timelines support RTL tablist/header roving and speech-layered Escape', () => {
    const cases = [
      { mod: window.AlloModules.UdlWalkthrough || window.AlloModules.UDLWalkthrough, keys: ['UdlWalkthroughModal', 'UdlWalkthroughPanel', 'UdlWalkthrough'], header: 'data-udl-walkthrough-header-actions', listen: 'data-udl-walkthrough-listen' },
      { mod: window.AlloModules.SpedTimelines || window.AlloModules.SpEdTimelines, keys: ['SpedTimelinesModal', 'SpedTimelinesPanel', 'SpedTimelines'], header: 'data-spedtl-header-actions', listen: 'data-spedtl-listen' }
    ];

    for (const c of cases) {
      const Comp = resolveComponent(c.mod, c.keys);
      expect(Comp).toBeTruthy();

      const stopSpy = vi.fn();
      window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
      const onClose = vi.fn();

      const container = mount(
        React.createElement(Comp, { isOpen: true, onClose, t: () => '' }),
        'rtl'
      );

      // RTL header roving
      const header = container.querySelector(`[${c.header}="true"]`);
      expect(header).toBeTruthy();
      const hBtns = Array.from(header.querySelectorAll('button:not([disabled])'));
      expect(hBtns.length).toBeGreaterThanOrEqual(2);
      hBtns[0].focus();
      pressKey(hBtns[0], 'ArrowLeft');
      expect(document.activeElement).toBe(hBtns[1]);

      // RTL tablist roving
      const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
      expect(tabs.length).toBeGreaterThanOrEqual(2);
      tabs[0].focus();
      pressKey(tabs[0], 'ArrowLeft');
      expect(document.activeElement).toBe(tabs[1]);

      // Speech-layered Escape
      const listenBtn = container.querySelector(`[${c.listen}="true"]`);
      act(() => listenBtn.click());
      expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

      pressKey(listenBtn, 'Escape');
      expect(stopSpy).toHaveBeenCalled();
      expect(onClose).not.toHaveBeenCalled();

      pressKey(listenBtn, 'Escape');
      expect(onClose).toHaveBeenCalledTimes(1);

      act(() => root.unmount());
      root = null;
      host.remove();
      host = null;
      window.__alloFocusTrapStack = [];
    }
  });

  it('MaineSldPractice supports RTL header roving and layers Escape across speech, open details, and close', () => {
    const Comp = resolveComponent(window.AlloModules.MaineSldPractice, ['MaineSldPracticeModal', 'MaineSldPracticePanel', 'MaineSldPractice']);
    expect(Comp).toBeTruthy();

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(Comp, { isOpen: true, onClose, t: () => '' }),
      'rtl'
    );

    // RTL header roving
    const header = container.querySelector('[data-msld-header-actions="true"]');
    expect(header).toBeTruthy();
    const hBtns = Array.from(header.querySelectorAll('button:not([disabled])'));
    expect(hBtns.length).toBeGreaterThanOrEqual(3);
    hBtns[0].focus();
    pressKey(hBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(hBtns[1]);

    // Open a <details> inside Maine SLD Case Lab
    const det = container.querySelector('details');
    expect(det).toBeTruthy();
    det.open = true;

    // Layer 1: active speech stops first without closing details or modal
    const listenBtn = container.querySelector('[data-msld-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(det.open).toBe(true);
    expect(onClose).not.toHaveBeenCalled();

    // Layer 2: Escape inside open <details> collapses only <details> back to <summary>
    const sum = det.querySelector(':scope > summary');
    sum.focus();
    pressKey(sum, 'Escape');
    expect(det.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(onClose).not.toHaveBeenCalled();

    // Layer 3: Escape from outside details closes Case Lab
    listenBtn.focus();
    pressKey(listenBtn, 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('WalkthroughCopilot exposes aria-pressed on Listen, supports RTL header roving, and layers speech Escape', () => {
    const Comp = resolveComponent(window.AlloModules.WalkthroughCopilot, ['WalkthroughCopilotModal', 'WalkthroughCopilotPanel', 'WalkthroughCopilot']);
    expect(Comp).toBeTruthy();

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(Comp, { isOpen: true, onClose, t: () => '' }),
      'rtl'
    );

    const header = container.querySelector('[data-wcop-header-actions="true"]');
    expect(header).toBeTruthy();
    const hBtns = Array.from(header.querySelectorAll('button:not([disabled])'));
    expect(hBtns.length).toBeGreaterThanOrEqual(2);
    hBtns[0].focus();
    pressKey(hBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(hBtns[1]);

    const listenBtn = container.querySelector('[data-wcop-listen="true"]');
    expect(listenBtn.getAttribute('data-wcop-speaking')).toBeNull();
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('data-wcop-speaking')).toBe('true');

    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    pressKey(listenBtn, 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
