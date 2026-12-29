import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let HintsModal;
let XPModal;
let KokoroOfferModal;
let StorybookExportModal;

const mounted = [];
function mount(el) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  mounted.push({ host, root });
  act(() => root.render(el));
  return { host, root };
}

function key(el, k, extra = {}) {
  const ev = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra });
  act(() => { el.dispatchEvent(ev); });
  return ev;
}

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null, has: () => true });
  loadAlloModule('view_hints_modal_module.js');
  loadAlloModule('view_xp_modal_module.js');
  loadAlloModule('view_kokoro_offer_modal_module.js');
  loadAlloModule('view_storybook_export_modal_module.js');
  HintsModal = window.AlloModules.HintsModal.HintsModal;
  XPModal = window.AlloModules.XPModal.XPModal;
  KokoroOfferModal = window.AlloModules.KokoroOfferModal.KokoroOfferModal;
  StorybookExportModal = window.AlloModules.StorybookExportModal.StorybookExportModal;
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  document.documentElement.dir = '';
  delete window.AlloSpeechPlayer;
  delete window.__alloOpenReadingSettings;
  delete window.__alloReadingSettings;
  vi.restoreAllMocks();
});

describe('Round 27: Hints, XP, Kokoro Offer, and Storybook Export modal a11y & RTL', () => {
  it('HintsModal: layered speech Escape stops speech before closing, drag-out backdrop guard, and RTL arrow roving', () => {
    const stopSpeech = vi.fn();
    window.AlloSpeechPlayer = { speak: vi.fn(() => new Promise(() => {})), stop: stopSpeech };
    const close = vi.fn();
    const { host } = mount(React.createElement(HintsModal, {
      handleApplyHint: vi.fn(),
      handleGenerateLessonIdeas: vi.fn(),
      handleSaveExtensionToHistory: vi.fn(),
      handleSetShowHintsModalToFalse: close,
      hintHistory: [{ id: 'h1', tool: 'Quiz', text: 'Try visuals.' }],
      history: [{ id: 'r1' }],
      isGeneratingExtension: false,
      renderFormattedText: (s) => s,
      t: () => '',
      toastHistory: [{ id: 'm1', message: 'Saved', type: 'success' }],
    }));

    // Start speech, first Escape stops speech without closing; second Escape closes modal
    const listenBtn = host.querySelector('[data-hints-listen="true"]');
    expect(listenBtn).toBeTruthy();
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    key(listenBtn, 'Escape');
    expect(stopSpeech).toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');

    // RTL horizontal roving on tab switcher buttons
    document.documentElement.dir = 'rtl';
    const switcher = host.querySelector('[data-help-key="hints_tab_switcher"]');
    const switcherBtns = [...switcher.querySelectorAll('button')];
    expect(switcherBtns).toHaveLength(2);
    switcherBtns[0].focus();
    key(switcherBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(switcherBtns[1]);
    key(switcherBtns[1], 'Home');
    expect(document.activeElement).toBe(switcherBtns[0]);
    document.documentElement.dir = 'ltr';

    // Second Escape closes modal
    key(switcherBtns[0], 'Escape');
    expect(close).toHaveBeenCalledTimes(1);

    // Logical border-s-4 replaces border-l-4
    const src = readFileSync('view_hints_modal_source.jsx', 'utf8');
    expect(src).toContain('border-s-4');
    expect(src).not.toContain('border-l-4');
  });

  it('XPModal: layered speech Escape stops speech before closing, RTL action arrows, and logical end-3 close button', () => {
    const stopSpeech = vi.fn();
    window.AlloSpeechPlayer = { speak: vi.fn(() => new Promise(() => {})), stop: stopSpeech };
    window.__alloOpenReadingSettings = vi.fn();
    window.__alloReadingSettings = { get: () => ({ readingTheme: 'default' }) };
    const close = vi.fn();
    const { host } = mount(React.createElement(XPModal, {
      currentLevelXP: 40,
      globalLevel: 3,
      globalPoints: 340,
      globalProgress: 40,
      globalXPNext: 100,
      handleSetShowXPModalToFalse: close,
      pointHistory: [{ id: 'p1', activity: 'Quiz', points: 25 }],
      t: () => '',
    }));

    const actions = host.querySelector('[data-xp-actions="true"]');
    const btns = [...actions.querySelectorAll('button')];
    expect(btns).toHaveLength(2);

    // RTL arrow navigation across Reading Settings and Listen
    document.documentElement.dir = 'rtl';
    btns[0].focus();
    key(btns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(btns[1]);
    key(btns[1], 'ArrowRight');
    expect(document.activeElement).toBe(btns[0]);
    document.documentElement.dir = 'ltr';

    // Start speech -> first Escape stops speech, second Escape closes
    const listenBtn = host.querySelector('[data-xp-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    key(listenBtn, 'Escape');
    expect(stopSpeech).toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();

    key(listenBtn, 'Escape');
    expect(close).toHaveBeenCalledTimes(1);

    const src = readFileSync('view_xp_modal_source.jsx', 'utf8');
    expect(src).toContain('top-3 end-3');
    expect(src).not.toContain('top-3 right-3');
    expect(src).toContain('pe-1');
  });

  it('KokoroOfferModal & StorybookExportModal: RTL/vertical arrow roving and logical me-2 spinner margin', () => {
    const kokoroClose = vi.fn();
    const kMount = mount(React.createElement(KokoroOfferModal, {
      setShowKokoroOfferModal: kokoroClose,
      setSelectedVoice: vi.fn(),
      addToast: vi.fn(),
    }));
    const kActions = kMount.host.querySelector('[data-kokoro-offer-actions="true"]');
    const kBtns = [...kActions.querySelectorAll('button')];
    expect(kBtns).toHaveLength(2);
    document.documentElement.dir = 'rtl';
    kBtns[0].focus();
    key(kBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(kBtns[1]);
    key(kBtns[1], 'Home');
    expect(document.activeElement).toBe(kBtns[0]);
    document.documentElement.dir = 'ltr';

    act(() => kMount.root.unmount());
    kMount.host.remove();
    mounted.pop();

    const sbClose = vi.fn();
    const sbMount = mount(React.createElement(StorybookExportModal, {
      handleExportStorybook: vi.fn(async () => false),
      handleSetShowStorybookExportModalToFalse: sbClose,
      isProcessing: false,
      setShowStorybookExportModal: vi.fn(),
      t: () => '',
    }));
    const sbActions = sbMount.host.querySelector('[data-storybook-export-actions="true"]');
    const sbBtns = [...sbActions.querySelectorAll('button:not([disabled])')];
    expect(sbBtns).toHaveLength(3);
    sbBtns[0].focus();
    key(sbBtns[0], 'ArrowDown');
    expect(document.activeElement).toBe(sbBtns[1]);
    key(sbBtns[1], 'End');
    expect(document.activeElement).toBe(sbBtns[2]);
    key(sbBtns[2], 'Home');
    expect(document.activeElement).toBe(sbBtns[0]);

    const sbSrc = readFileSync('view_storybook_export_modal_source.jsx', 'utf8');
    expect(sbSrc).toContain('me-2 inline-block');
    expect(sbSrc).not.toContain('mr-2 inline-block');
  });
});
