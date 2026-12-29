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
  window.AlloLanguageContext = React.createContext({ t: () => '' });

  loadAlloModule('communications_studio_module.js');
  loadAlloModule('large_file_module.js');
  loadAlloModule('adventure_module.js');
  loadAlloModule('view_directions_composer_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  document.documentElement.dir = 'ltr';
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '' };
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

describe('Round 37: CommunicationsStudio, LargeFile, AdventureAudioControls, and DirectionsComposer a11y', () => {
  it('CommunicationsStudio supports RTL tablist & header roving, speech-layered Escape, and open-details Escape', () => {
    const Panel = window.AlloModules.CommunicationsStudio?.CommunicationsStudioPanel;
    expect(typeof Panel).toBe('function');

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(Panel, { isOpen: true, onClose, t: () => '' }),
      'rtl'
    );

    // RTL tablist arrow navigation (ArrowLeft advances in RTL, ArrowRight returns)
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBeGreaterThanOrEqual(3);
    tabs[0].focus();
    pressKey(tabs[0], 'ArrowLeft');
    expect(document.activeElement).toBe(tabs[1]);
    pressKey(tabs[1], 'ArrowRight');
    expect(document.activeElement).toBe(tabs[0]);

    // RTL header actions roving
    const header = container.querySelector('[data-comms-header-actions="true"]');
    expect(header).toBeTruthy();
    const headerBtns = Array.from(header.querySelectorAll('button:not([disabled])'));
    expect(headerBtns.length).toBeGreaterThanOrEqual(2);
    headerBtns[0].focus();
    pressKey(headerBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(headerBtns[1]);

    // Speech-layered Escape stops speech without closing
    const listenBtn = container.querySelector('[data-comms-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    // Open <details> collapses on Escape and focuses summary without closing
    const ownWords = container.querySelector('[data-comms-own-words="true"]');
    expect(ownWords).toBeTruthy();
    ownWords.open = true;
    const sum = ownWords.querySelector(':scope > summary');
    sum.focus();
    pressKey(sum, 'Escape');
    expect(ownWords.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('LargeFileTranscriptionModal guards backdrop drag-out, layers speech & details Escape, and roves footer actions in RTL', () => {
    const Modal = window.AlloModules.LargeFileTranscriptionModal;
    expect(Modal).toBeTruthy();

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(Modal, {
        isOpen: true,
        file: { name: 'lecture.mp3', size: 25 * 1024 * 1024, type: 'audio/mpeg' },
        onClose,
        onConfirm: vi.fn(),
        isProcessing: false,
        t: () => '',
      }),
      'rtl'
    );

    const backdrop = container.querySelector('[role="presentation"]');
    const dialog = container.querySelector('[data-large-file-modal="true"]');
    expect(backdrop).toBeTruthy();
    expect(dialog).toBeTruthy();

    // Backdrop drag-out must NOT close
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    // RTL roving on footer actions
    const footer = container.querySelector('[data-large-file-footer-actions="true"]');
    expect(footer).toBeTruthy();
    const fBtns = Array.from(footer.querySelectorAll('button:not([disabled])'));
    expect(fBtns.length).toBe(2);
    fBtns[0].focus();
    pressKey(fBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(fBtns[1]);

    // Speech-layered Escape stops speech without closing
    const listenBtn = container.querySelector('[data-large-file-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    // Open details guide collapses on Escape without closing
    const guide = container.querySelector('[data-testid="large-file-engine-guide"]');
    expect(guide).toBeTruthy();
    guide.open = true;
    const sum = guide.querySelector(':scope > summary');
    sum.focus();
    pressKey(sum, 'Escape');
    expect(guide.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(onClose).not.toHaveBeenCalled();

    // Direct backdrop click closes cleanly
    act(() => {
      backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('AdventureAudioControls layers Sound Lab details Escape, guards backdrop drag-out, and roves event previews in RTL', () => {
    const AudioControls = window.AlloModules.AdventureAudioControls;
    expect(AudioControls).toBeTruthy();

    const container = mount(
      React.createElement(AudioControls, { soundEnabled: true, t: () => '' }),
      'rtl'
    );

    const trigger = container.querySelector('button[aria-haspopup="dialog"]');
    expect(trigger).toBeTruthy();
    act(() => trigger.click());

    const backdrop = container.querySelector('[role="presentation"]');
    const dialog = container.querySelector('[role="dialog"]');
    expect(backdrop).toBeTruthy();
    expect(dialog).toBeTruthy();
    expect(window.__alloFocusTrapStack.length).toBe(1);

    // Backdrop drag-out must NOT close dialog
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(container.querySelector('[role="dialog"]')).toBeTruthy();

    // Open Sound Lab <details>: Escape collapses it without closing dialog
    const lab = container.querySelector('[data-adventure-sound-lab="true"]');
    expect(lab).toBeTruthy();
    lab.open = true;
    const sum = lab.querySelector(':scope > summary');

    // RTL roving on 5 event preview buttons
    const previews = container.querySelector('[data-adventure-event-previews="true"]');
    expect(previews).toBeTruthy();
    const pBtns = Array.from(previews.querySelectorAll('button:not([disabled])'));
    expect(pBtns.length).toBe(5);
    pBtns[0].focus();
    pressKey(pBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(pBtns[1]);

    // Pressing Escape inside Sound Lab collapses Sound Lab first
    pressKey(pBtns[1], 'Escape');
    expect(lab.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(container.querySelector('[role="dialog"]')).toBeTruthy();

    // Next Escape closes Sound Settings dialog and pops trap stack
    pressKey(sum, 'Escape');
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(window.__alloFocusTrapStack.length).toBe(0);
  });

  it('DirectionsComposer layers speech & open-details Escape and roves header and format-bar controls in RTL', () => {
    const Comp = window.AlloModules.DirectionsComposer?.DirectionsComposerView || window.AlloModules.DirectionsComposerView;
    expect(typeof Comp).toBe('function');

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const setShow = vi.fn();

    const container = mount(
      React.createElement(Comp, {
        mbDirectionsDraft: { title: 'Warm-up', body: 'Read page 4.' },
        directionsPreviewHtml: '<p>Read page 4.</p>',
        setShowDirectionsComposer: setShow,
        t: () => '',
      }),
      'rtl'
    );

    // RTL roving on header actions & format tools
    const header = container.querySelector('[data-directions-header-actions="true"]');
    expect(header).toBeTruthy();
    const hBtns = Array.from(header.querySelectorAll('button:not([disabled])'));
    expect(hBtns.length).toBeGreaterThanOrEqual(2);
    hBtns[0].focus();
    pressKey(hBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(hBtns[1]);

    const fmt = container.querySelector('[data-directions-format-tools="true"]');
    expect(fmt).toBeTruthy();
    const fBtns = Array.from(fmt.querySelectorAll('button:not([disabled])'));
    if (fBtns.length >= 2) {
      fBtns[0].focus();
      pressKey(fBtns[0], 'ArrowLeft');
      expect(document.activeElement).toBe(fBtns[1]);
    }

    // Speech-layered Escape stops speech without closing composer
    const listenBtn = container.querySelector('[data-directions-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(setShow).not.toHaveBeenCalled();

    // Open preview <details> collapses on Escape without closing composer
    const preview = container.querySelector('[data-directions-preview]');
    expect(preview).toBeTruthy();
    preview.open = true;
    const sum = preview.querySelector(':scope > summary');
    sum.focus();
    pressKey(sum, 'Escape');
    expect(preview.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(setShow).not.toHaveBeenCalled();

    // Static guard checks on choice preview sub-dialog
    const src = readFileSync('view_directions_composer_source.jsx', 'utf8');
    expect(src).toContain('select:open');
    expect(src).toContain('data-directions-header-actions="true"');
  });
});
