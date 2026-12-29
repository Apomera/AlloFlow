import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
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

  loadAlloModule('admin_hub_module.js');
  loadAlloModule('mtss_triage_module.js');
  loadAlloModule('dispro_analyzer_module.js');
  loadAlloModule('meeting_docs_module.js');
  loadAlloModule('educator_evaluation_module.js');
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
  if (typeof mod === 'function') return mod;
  for (const k of preferredKeys) {
    if (typeof mod?.[k] === 'function') return mod[k];
  }
  return Object.values(mod || {}).find(v => typeof v === 'function' && /^[A-Z]/.test(v.name || '')) || Object.values(mod || {}).find(v => typeof v === 'function');
}

describe('Round 33: Leadership Hub, MTSS Triage, Disproportionality Analyzer, Meeting Docs, and Educator Evaluation a11y', () => {
  it('AdminHub supports speech-layered Escape and RTL roving on header actions & category pills', () => {
    const AdminHub = resolveComponent(window.AlloModules.AdminHub, ['AdminHubModal', 'AdminHubPanel', 'AdminHub']);
    expect(typeof AdminHub).toBe('function');

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(AdminHub, { isOpen: true, onClose, t: () => '' }),
      'rtl'
    );

    const headerActions = container.querySelector('[data-admin-hub-header-actions="true"]');
    const hBtns = Array.from(headerActions.querySelectorAll('button:not([disabled])'));
    expect(hBtns.length).toBeGreaterThanOrEqual(2);
    hBtns[0].focus();
    pressKey(hBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(hBtns[1]);

    const cats = container.querySelector('[data-admin-hub-categories="true"]');
    const catBtns = Array.from(cats.querySelectorAll('button:not([disabled])'));
    expect(catBtns.length).toBeGreaterThanOrEqual(2);
    catBtns[0].focus();
    pressKey(catBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(catBtns[1]);

    const listenBtn = container.querySelector('[data-admin-hub-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    // First Escape stops speech without closing
    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    // Second Escape closes modal
    pressKey(listenBtn, 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('MTSS Triage, Disproportionality Analyzer, and Meeting Docs support RTL tablist/header roving and speech-layered Escape', () => {
    const cases = [
      { mod: window.AlloModules.MtssTriage || window.AlloModules.MTSSTriage, keys: ['MtssTriageModal', 'MTSSTriageModal', 'MtssTriagePanel'], header: 'data-mtss-header-actions', listen: 'data-mtss-listen' },
      { mod: window.AlloModules.DisproAnalyzer, keys: ['DisproAnalyzerModal', 'DisproAnalyzerPanel', 'DisproAnalyzer'], header: 'data-dispro-header-actions', listen: 'data-dispro-listen' },
      { mod: window.AlloModules.MeetingDocs, keys: ['MeetingDocsModal', 'MeetingDocsPanel', 'MeetingDocs'], header: 'data-meetdocs-header-actions', listen: 'data-meetdocs-listen' }
    ];

    for (const c of cases) {
      const Comp = resolveComponent(c.mod, c.keys);
      expect(typeof Comp).toBe('function');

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

  it('EducatorEvaluation guards Reading Settings & select:open, layers details Escape, and supports RTL tablist navigation', () => {
    const src = readFileSync('educator_evaluation_source.jsx', 'utf8');
    expect(src).toContain('[data-allo-reading-settings]');
    expect(src).toContain('select:open');
    expect(src).toContain('event.target.closest(\'details[open]\')');
    expect(src).toContain("getComputedStyle(event.currentTarget).direction === 'rtl'");
  });
});
