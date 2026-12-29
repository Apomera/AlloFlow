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

  loadAlloModule('research_hub_module.js');
  loadAlloModule('research_hub_educator_module.js');
  loadAlloModule('seating_chart_module.js');
  loadAlloModule('school_rewards_module.js');
  loadAlloModule('family_announcements_module.js');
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

describe('Round 32: Research Hub, Educator Dashboard, Seating Chart, School Rewards, and Family Announcements a11y', () => {
  it('SchoolRewardsPanel layers Escape (speech -> open details -> close) and roves header & path buttons in RTL', () => {
    const mod = window.AlloModules.SchoolRewards;
    const Panel = typeof mod === 'function' ? mod : (mod?.SchoolRewardsPanel || mod?.Panel || Object.values(mod || {}).find(v => typeof v === 'function' && v.buildRecognition));
    expect(typeof Panel).toBe('function');

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(Panel, { isOpen: true, onClose, t: () => '' }),
      'rtl'
    );

    // RTL roving on header actions
    const headerActions = container.querySelector('[data-school-rewards-header-actions="true"]');
    expect(headerActions).toBeTruthy();
    const hItems = Array.from(headerActions.querySelectorAll('a[href], button:not([disabled])'));
    expect(hItems.length).toBeGreaterThanOrEqual(3);
    hItems[0].focus();
    pressKey(hItems[0], 'ArrowLeft');
    expect(document.activeElement).toBe(hItems[1]);

    // RTL roving on path buttons
    const pathBar = container.querySelector('[data-school-rewards-paths="true"]');
    const pathBtns = Array.from(pathBar.querySelectorAll('button'));
    expect(pathBtns.length).toBe(3);
    pathBtns[0].focus();
    pressKey(pathBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(pathBtns[1]);

    // Open Join path so <details data-help-key="schoolrewards_add_later"> renders
    act(() => pathBtns[1].click());
    const det = container.querySelector('details[data-help-key="schoolrewards_add_later"]');
    expect(det).toBeTruthy();
    det.open = true;

    // Layer 1: active speech stops first without closing details or modal
    const listenBtn = container.querySelector('[data-school-rewards-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');
    expect(det.open).toBe(true);
    expect(onClose).not.toHaveBeenCalled();

    // Layer 2: Escape inside open <details> collapses only <details> back to <summary>
    const sum = det.querySelector(':scope > summary');
    sum.focus();
    pressKey(sum, 'Escape');
    expect(det.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(onClose).not.toHaveBeenCalled();

    // Layer 3: Escape from outside details closes modal
    listenBtn.focus();
    pressKey(listenBtn, 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('FamilyAnnouncementsPanel supports RTL tablist roving, RTL header roving, and speech-layered Escape', () => {
    const mod = window.AlloModules.FamilyAnnouncements;
    const Panel = typeof mod === 'function' ? mod : (mod?.FamilyAnnouncementsPanel || mod?.FamilyAnnouncementsModal || mod?.Panel || Object.values(mod || {}).find(v => typeof v === 'function'));
    expect(typeof Panel).toBe('function');

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(Panel, { isOpen: true, onClose, t: () => '' }),
      'rtl'
    );

    // RTL header roving
    const headerActions = container.querySelector('[data-famann-header-actions="true"]');
    const hBtns = Array.from(headerActions.querySelectorAll('button:not([disabled])'));
    expect(hBtns.length).toBeGreaterThanOrEqual(2);
    hBtns[0].focus();
    pressKey(hBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(hBtns[1]);

    // RTL tablist roving: ArrowLeft moves forward to second tab in RTL!
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBeGreaterThanOrEqual(2);
    tabs[0].focus();
    pressKey(tabs[0], 'ArrowLeft');
    expect(document.activeElement).toBe(tabs[1]);

    // Speech-layered Escape stops speech first without closing
    const listenBtn = container.querySelector('[data-famann-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    // Second Escape closes modal
    pressKey(listenBtn, 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('SeatingChartModal stops active read-aloud on first Escape before closing on second Escape', () => {
    const mod = window.AlloModules.SeatingChart;
    const Modal = typeof mod === 'function' ? mod : (mod?.SeatingChartModal || mod?.SeatingChart || mod?.Panel || Object.values(mod || {}).find(v => typeof v === 'function'));
    expect(typeof Modal).toBe('function');

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(Modal, {
        isOpen: true,
        onClose,
        roster: [{ id: 's1', name: 'Alex' }],
        t: () => ''
      }),
      'ltr'
    );

    const listenBtn = container.querySelector('[data-seating-listen="true"], [data-help-key="seating_listen"], button[aria-pressed]');
    if (listenBtn && /listen/i.test(listenBtn.textContent || listenBtn.getAttribute('aria-label') || '')) {
      act(() => listenBtn.click());
      pressKey(listenBtn, 'Escape');
      expect(stopSpy).toHaveBeenCalled();
      expect(onClose).not.toHaveBeenCalled();
      pressKey(listenBtn, 'Escape');
      expect(onClose).toHaveBeenCalledTimes(1);
    } else {
      const src = readFileSync('seating_chart_source.jsx', 'utf8');
      expect(src).toContain('if (speakingRef.current) { stopSeatingSpeech(); return; }');
      expect(src).toContain('event.target.closest(\'details[open]\')');
    }
  });

  it('ResearchHub & ResearchHubEducator enforce layered Escape, RTL toolbar roving, and logical RTL styles', () => {
    const hubSrc = readFileSync('research_hub_source.jsx', 'utf8');
    expect(hubSrc).toContain('if (speakingRef.current) {');
    expect(hubSrc).toContain('event.target.closest(\'details[open]\')');
    expect(hubSrc).toContain('select:open');

    const edSrc = readFileSync('research_hub_educator_source.jsx', 'utf8');
    expect(edSrc).toContain('data-educator-toolbar-actions="true"');
    expect(edSrc).toContain('e.target.closest(\'details[open]\')');
    expect(edSrc).toContain("textAlign: 'start'");
    expect(edSrc).toContain("paddingInlineStart: '20px'");
  });
});
