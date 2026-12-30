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
let UiLanguageSelector;
let OnboardingCoach;
let RoleSelectionModal;
let StudentEntryModal;
let StudentWelcomeModal;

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
  window.AlloLanguageContext = React.createContext({
    t: (k) => (k === 'codenames.adjectives' ? ['Brave', 'Calm'] : k === 'codenames.animals' ? ['Owl', 'Fox'] : ''),
    currentUiLanguage: 'Spanish (Latin America)',
    appliedUiLanguage: 'Spanish (Latin America)',
    languageLoadState: 'ready',
    setUiLanguage: vi.fn(),
    isTranslating: false,
    exportLanguagePack: vi.fn(),
    importLanguagePack: vi.fn(),
  });
  window.__alloOfflineOnly = true;
  loadAlloModule('ui_language_selector_module.js');
  loadAlloModule('onboarding_coach_module.js');
  loadAlloModule('ui_modals_module.js');
  UiLanguageSelector = window.AlloModules.UILanguageSelector;
  OnboardingCoach = window.AlloModules.OnboardingCoach.OnboardingCoach || window.AlloModules.OnboardingCoach;
  RoleSelectionModal = window.AlloModules.RoleSelectionModal;
  StudentEntryModal = window.AlloModules.StudentEntryModal;
  StudentWelcomeModal = window.AlloModules.StudentWelcomeModal;
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  document.documentElement.dir = '';
  delete window.AlloSpeechPlayer;
  vi.restoreAllMocks();
});

describe('Round 29: Shared core UI helper modules (UiLanguageSelector, OnboardingCoach, UIModals)', () => {
  it('UiLanguageSelector: RTL pack-action arrow roving, pe-1 logical padding, and rtl:rotate-180 submit arrow', () => {
    const { host } = mount(React.createElement(UiLanguageSelector));
    const packBar = host.querySelector('[data-ui-lang-pack-actions="true"]');
    const btns = [...packBar.querySelectorAll('button')];
    expect(btns).toHaveLength(2);
    document.documentElement.dir = 'rtl';
    btns[0].focus();
    key(btns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(btns[1]);
    key(btns[1], 'Home');
    expect(document.activeElement).toBe(btns[0]);
    document.documentElement.dir = 'ltr';

    const src = readFileSync('ui_language_selector_source.jsx', 'utf8');
    expect(src).toContain('py-1 pe-1');
    expect(src).toContain('<ArrowRight size={10} className="rtl:rotate-180"');
  });

  it('OnboardingCoach: layered speech Escape stops speech before closing, RTL header arrow roving, and logical RTL styles', () => {
    const stopSpeech = vi.fn();
    window.AlloSpeechPlayer = { speak: vi.fn(() => new Promise(() => {})), stop: stopSpeech };
    const { host } = mount(React.createElement(OnboardingCoach, { t: () => '', setRunTour: vi.fn(), pickMode: vi.fn() }));
    const launcher = host.querySelector('[data-help-key="onboarding_ask_allobot_button"]');
    act(() => launcher.click());

    const headerActions = host.querySelector('[data-onboarding-header-actions="true"]');
    const hBtns = [...headerActions.querySelectorAll('button')];
    expect(hBtns.length).toBeGreaterThanOrEqual(2);

    // RTL header roving
    document.documentElement.dir = 'rtl';
    hBtns[0].focus();
    key(hBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(hBtns[1]);
    document.documentElement.dir = 'ltr';

    // Start speech -> first Escape stops speech without closing; second Escape closes panel
    const listenBtn = host.querySelector('[data-onboarding-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    key(listenBtn, 'Escape');
    expect(stopSpeech).toHaveBeenCalled();
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();

    key(listenBtn, 'Escape');
    expect(host.querySelector('[role="dialog"]')).toBeNull();

    const src = readFileSync('onboarding_coach_source.jsx', 'utf8');
    expect(src).toContain("marginInlineEnd: '6px'");
    expect(src).not.toContain("marginRight: '6px'");
    expect(src).toContain("insetInlineEnd: props.embedded ? undefined : '24px'");
  });

  it('UIModals: RoleSelection RTL card roving and StudentEntry / StudentWelcome vertical action roving', () => {
    const roleMount = mount(React.createElement(RoleSelectionModal, {
      onSelect: vi.fn(),
      onGateRequired: vi.fn(),
      onStartVoiceAccess: vi.fn(),
    }));
    const roleGrid = roleMount.host.querySelector('[data-role-selection-grid="true"]');
    const roleBtns = [...roleGrid.querySelectorAll('button')];
    expect(roleBtns).toHaveLength(4);
    document.documentElement.dir = 'rtl';
    roleBtns[0].focus();
    key(roleBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(roleBtns[1]);
    key(roleBtns[1], 'End');
    expect(document.activeElement).toBe(roleBtns[3]);
    key(roleBtns[3], 'Home');
    expect(document.activeElement).toBe(roleBtns[0]);
    document.documentElement.dir = 'ltr';

    const entryMount = mount(React.createElement(StudentEntryModal, {
      isOpen: true,
      onClose: vi.fn(),
      onConfirm: vi.fn(),
    }));
    const entryBtns = [...entryMount.host.querySelectorAll('[data-student-entry-actions="true"] button')];
    expect(entryBtns).toHaveLength(2);
    entryBtns[0].focus();
    key(entryBtns[0], 'ArrowDown');
    expect(document.activeElement).toBe(entryBtns[1]);

    const welcomeMount = mount(React.createElement(StudentWelcomeModal, {
      isOpen: true,
      onClose: vi.fn(),
      onUpload: vi.fn(),
    }));
    const wBtns = [...welcomeMount.host.querySelectorAll('[data-student-welcome-actions="true"] button')];
    expect(wBtns).toHaveLength(2);
    wBtns[0].focus();
    key(wBtns[0], 'ArrowDown');
    expect(document.activeElement).toBe(wBtns[1]);
  });
});
