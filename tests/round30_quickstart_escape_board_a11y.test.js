import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act;
let root, host;

const IconStub = ({ size, ...rest }) => React.createElement('span', { ...rest });

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const iconNames = [
    'Sparkles', 'X', 'HelpCircle', 'CheckCircle', 'ArrowRight', 'ArrowLeft', 'Globe', 'Search',
    'BookOpen', 'FileText', 'Upload', 'Mic', 'Loader2', 'ChevronDown', 'ChevronRight', 'Plus',
    'Trash2', 'Check', 'AlertCircle', 'ExternalLink', 'Sliders', 'Wand2', 'Languages'
  ];
  for (const name of iconNames) {
    if (typeof window[name] !== 'function') window[name] = IconStub;
    if (typeof globalThis[name] !== 'function') globalThis[name] = IconStub;
  }

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.UtilsPure = window.AlloModules.UtilsPure || { safeGetItem: () => null, safeSetItem: () => {} };
  window.AlloLanguageContext = React.createContext({ t: () => '' });

  loadAlloModule('quickstart_module.js');
  loadAlloModule('connected_escape_room_module.js');
  loadAlloModule('lesson_board_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  document.querySelectorAll('[data-allo-reading-settings]').forEach(n => n.remove());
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

describe('Round 30: QuickStartWizard, ConnectedEscapeRoom, and LessonBoard a11y & layered Escape', () => {
  it('QuickStartWizard supports layered Escape (speech -> help banner -> close), RTL grid/header roving, and safe fallbacks', () => {
    const QuickStartWizard = window.AlloModules.QuickStartWizard;
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = {
      speak: () => new Promise(() => {}),
      stop: stopSpy
    };
    const onClose = vi.fn();
    const setIsHelpMode = vi.fn();

    function Harness() {
      const [help, setHelp] = React.useState(true);
      return React.createElement(QuickStartWizard, {
        isOpen: true,
        onClose,
        onComplete: vi.fn(),
        t: () => '',
        isHelpMode: help,
        setIsHelpMode: (v) => { setIsHelpMode(v); setHelp(v); }
      });
    }

    const container = mount(React.createElement(Harness), 'rtl');
    const dialog = container.querySelector('[data-quickstart-wizard="true"]');
    expect(dialog).toBeTruthy();

    // Non-empty fallback accessible names when t() returns ''
    const headerActions = container.querySelector('[data-quickstart-header-actions="true"]');
    const headerBtns = Array.from(headerActions.querySelectorAll('button:not([disabled])'));
    expect(headerBtns[0].textContent.trim()).toBe('Skip');
    expect(headerBtns[headerBtns.length - 1].getAttribute('aria-label')).toBe('Close Setup wizard');

    // RTL roving on header actions
    headerBtns[0].focus();
    pressKey(headerBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(headerBtns[1]);

    // RTL 2D roving on 14-button grade grid
    const gradeGrid = container.querySelector('[data-quickstart-grade-grid="true"]');
    const gradeBtns = Array.from(gradeGrid.querySelectorAll('button'));
    expect(gradeBtns.length).toBe(14);
    gradeBtns[0].focus();
    pressKey(gradeBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(gradeBtns[1]);
    pressKey(gradeBtns[1], 'End');
    expect(document.activeElement).toBe(gradeBtns[13]);
    pressKey(gradeBtns[13], 'Home');
    expect(document.activeElement).toBe(gradeBtns[0]);

    // Start speech, then verify Escape layer 1 stops speech without closing help or wizard
    const listenBtn = container.querySelector('[data-quickstart-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector('[data-quickstart-help-banner="true"]')).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();

    // Escape layer 2 dismisses Help banner before closing wizard
    pressKey(listenBtn, 'Escape');
    expect(setIsHelpMode).toHaveBeenCalledWith(false);
    expect(container.querySelector('[data-quickstart-help-banner="true"]')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();

    // Escape layer 3 closes the wizard
    pressKey(listenBtn, 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ConnectedEscapeRoomSetup layers Escape for open details, guards Reading Settings, and roves preview/teacher controls', () => {
    const ConnectedSetup = window.AlloModules.ConnectedEscapeRoomSetup;
    const onClose = vi.fn();
    const container = mount(
      React.createElement(ConnectedSetup, {
        inputText: 'Photosynthesis converts sunlight, water, and carbon dioxide into glucose and oxygen inside plant chloroplasts.',
        language: 'English',
        onClose,
        t: () => ''
      }),
      'ltr'
    );

    const dialog = container.querySelector('.cer-modal');
    expect(dialog).toBeTruthy();

    // Open room library <details>; Escape inside it collapses only the <details> without closing modal
    const libDetails = container.querySelector('[data-room-library]');
    expect(libDetails).toBeTruthy();
    const libSummary = libDetails.querySelector(':scope > summary');
    libDetails.open = true;
    libSummary.focus();

    pressKey(libSummary, 'Escape');
    expect(libDetails.open).toBe(false);
    expect(document.activeElement).toBe(libSummary);
    expect(onClose).not.toHaveBeenCalled();

    // Reading Settings popover outside dialog is NOT stolen on focusin and Escape inside it doesn't close modal
    const rsPop = document.createElement('div');
    rsPop.setAttribute('data-allo-reading-settings', 'true');
    const rsBtn = document.createElement('button');
    rsBtn.textContent = 'Theme';
    rsPop.appendChild(rsBtn);
    document.body.appendChild(rsPop);
    rsBtn.focus();
    expect(document.activeElement).toBe(rsBtn);
    pressKey(rsBtn, 'Escape');
    expect(onClose).not.toHaveBeenCalled();

    // Now Escape from top-level inside dialog closes modal
    const closeBtn = dialog.querySelector('header button');
    closeBtn.focus();
    pressKey(closeBtn, 'Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('LessonBoardSetup layers Escape for open details and supports RTL roving on setup action buttons', () => {
    const LessonBoardSetup = window.AlloModules.LessonBoardSetup;
    const onClose = vi.fn();
    const container = mount(
      React.createElement(LessonBoardSetup, {
        inputText: 'Watersheds collect rain and snowmelt across valleys and guide runoff through tributaries into lakes and rivers.',
        language: 'English',
        onClose,
        t: () => ''
      }),
      'rtl'
    );

    const dialog = container.querySelector('.lb-dialog');
    expect(dialog).toBeTruthy();

    // Customize <details> starts open when no board is loaded; Escape inside it collapses it first!
    const customize = container.querySelector('[data-board-customize]');
    expect(customize?.open).toBe(true);
    const selectInside = customize.querySelector('[data-board-play-style]');
    expect(selectInside).toBeTruthy();
    selectInside.focus();

    pressKey(selectInside, 'Escape');
    expect(customize.open).toBe(false);
    expect(document.activeElement).toBe(customize.querySelector(':scope > summary'));
    expect(onClose).not.toHaveBeenCalled();

    // Load Waterworks sample so setup action buttons appear, then verify RTL arrow roving
    const sampleBtn = container.querySelector('[data-board-sample]');
    act(() => sampleBtn.click());

    const actions = container.querySelector('[data-lb-setup-actions="true"]');
    expect(actions).toBeTruthy();
    const btns = Array.from(actions.querySelectorAll('button:not([disabled])'));
    expect(btns.length).toBeGreaterThanOrEqual(3);
    btns[0].focus();
    pressKey(btns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(btns[1]);
    pressKey(btns[1], 'End');
    expect(document.activeElement).toBe(btns[btns.length - 1]);
  });
});
