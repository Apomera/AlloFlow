// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let InfoModal;
let ProjectSettingsView;
let SessionStartOptionsView;
let TranslateModalView;
let root;
let host;

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(path.resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  loadAlloModule('view_info_modal_module.js');
  loadAlloModule('view_project_settings_module.js');
  loadAlloModule('view_cold_path_screens_module.js');
  InfoModal = window.AlloModules.InfoModal.InfoModal;
  ProjectSettingsView = window.AlloModules.ProjectSettingsView;
  SessionStartOptionsView = window.AlloModules.SessionStartOptionsView;
  TranslateModalView = window.AlloModules.TranslateModalView;
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  if (host) { host.remove(); host = null; }
  document.documentElement.removeAttribute('dir');
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '', overflow: '' };
  vi.restoreAllMocks();
});

describe('Round 22 — Info Modal, Project Settings & Cold-Path Screens Accessibility', () => {
  it('InfoModal supports RTL tablist/category/Atlas arrows, layered details Escape, and search ArrowDown/clear focus continuity', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    const onClose = vi.fn();

    function InfoHarness() {
      const [tab, setTab] = React.useState('features');
      return React.createElement(InfoModal, {
        t: () => '',
        infoModalTab: tab,
        isTeacherMode: true,
        handleSetShowInfoModalToFalse: onClose,
        handleSetInfoModalTabToAbout: () => setTab('about'),
        handleSetInfoModalTabToFeatures: () => setTab('features'),
        handleSetInfoModalTabToAtlas: () => setTab('atlas'),
        handleSetInfoModalTabToPrivacy: () => setTab('privacy'),
        handleSetInfoModalTabToOpenSource: () => setTab('opensource'),
      });
    }

    await act(async () => {
      root.render(React.createElement(InfoHarness));
      await Promise.resolve();
    });

    // 1. RTL tablist navigation
    document.documentElement.dir = 'rtl';
    const tabs = Array.from(host.querySelectorAll('[role="tablist"] [role="tab"]'));
    expect(tabs.length).toBe(5);
    const featuresTab = tabs.find(t => t.getAttribute('aria-selected') === 'true');
    const featuresIdx = tabs.indexOf(featuresTab);
    featuresTab.focus();
    await act(async () => {
      featuresTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(tabs[(featuresIdx + 1) % tabs.length]);
    // Switch back to features via ArrowRight in RTL
    await act(async () => {
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(document.activeElement).toBe(featuresTab);

    // 2. RTL Feature Guide category arrows
    const catBtns = Array.from(host.querySelectorAll('[data-info-feature-categories="true"] button'));
    expect(catBtns.length).toBeGreaterThanOrEqual(2);
    catBtns[0].focus();
    await act(async () => {
      catBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(catBtns[1]);
    document.documentElement.removeAttribute('dir');

    // 3. Feature Guide search ArrowDown -> first guide button; Clear -> returns focus to search
    const fgSearch = host.querySelector('#feature-guide-search');
    expect(fgSearch).toBeTruthy();
    fgSearch.focus();
    await act(async () => {
      fgSearch.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    const firstGuide = host.querySelector('button[data-feature-guide-key]');
    expect(document.activeElement).toBe(firstGuide);

    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      setter.call(fgSearch, 'Quiz');
      fgSearch.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const fgClear = host.querySelector('[data-feature-guide-clear="true"]');
    expect(fgClear).toBeTruthy();
    fgClear.focus();
    await act(async () => { fgClear.click(); });
    expect(fgSearch.value).toBe('');
    expect(document.activeElement).toBe(fgSearch);

    // 4. Open Source tab: OSS libraries <details> Escape collapses <details> without closing modal, and Clear restores focus
    const ossTab = host.querySelector('#info-tab-opensource');
    await act(async () => { ossTab.click(); });
    const libsDetails = host.querySelector('details[data-oss-section="libraries"]');
    expect(libsDetails).toBeTruthy();
    const libsSummary = libsDetails.querySelector(':scope > summary');
    await act(async () => {
      libsDetails.open = true;
      libsDetails.dispatchEvent(new Event('toggle'));
    });
    const ossInput = host.querySelector('#oss-library-filter');
    await act(async () => {
      setter.call(ossInput, 'react');
      ossInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const ossClear = host.querySelector('[data-oss-library-clear="true"]');
    ossClear.focus();
    await act(async () => { ossClear.click(); });
    expect(document.activeElement).toBe(ossInput);

    // Now Escape with empty ossInput collapses the open <details> without closing InfoModal
    ossInput.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(libsDetails.open).toBe(false);
    expect(document.activeElement).toBe(libsSummary);
    expect(onClose).not.toHaveBeenCalled();

    // Next Escape closes InfoModal
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('ProjectSettingsView layers Escape on open details, supports RTL preset arrows, and explicitly labels all 3 XP inputs', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    const onClose = vi.fn();

    await act(async () => {
      root.render(React.createElement(ProjectSettingsView, {
        t: () => '',
        studentProjectSettings: {
          hideStudentAiFeatures: false,
          allowDictation: true,
          allowSocraticTutor: true,
          allowFreeResponse: true,
          allowPersonaFreeResponse: true,
          nickname: '',
          baseXP: 100,
          adventureUnlockXP: 0,
          adventureMinXP: 0,
          adventurePermissions: { lockAllSettings: false },
        },
        setStudentProjectSettings: vi.fn(),
        isTeacherMode: true,
        isParentMode: false,
        isIndependentMode: false,
        handleSetIsProjectSettingsOpenToFalse: onClose,
      }));
      await Promise.resolve();
    });

    // 1. All 3 XP inputs have explicit id + aria-label + associated label
    for (const id of ['proj-unlock-xp', 'proj-base-xp', 'proj-adventure-xp']) {
      const input = host.querySelector(`#${id}`);
      expect(input, id).toBeTruthy();
      expect(input.getAttribute('aria-label')).toBeTruthy();
      expect(host.querySelector(`label[for="${id}"]`)).toBeTruthy();
    }

    // 2. RTL arrow nav across Starting Point preset buttons
    document.documentElement.dir = 'rtl';
    const presets = Array.from(host.querySelectorAll('[data-project-settings-presets="true"] button'));
    expect(presets.length).toBe(3);
    presets[0].focus();
    await act(async () => {
      presets[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(presets[1]);
    await act(async () => {
      presets[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    });
    expect(document.activeElement).toBe(presets[2]);
    document.documentElement.removeAttribute('dir');

    // 3. Layered Escape on Advanced <details>: collapses <details> and focuses <summary> without closing Project Settings
    const advDetails = Array.from(host.querySelectorAll('details')).find(d => d.textContent.includes('Advanced lesson configuration'));
    expect(advDetails).toBeTruthy();
    const advSummary = advDetails.querySelector(':scope > summary');
    advDetails.open = true;
    const nicknameInput = advDetails.querySelector('#proj-nickname');
    nicknameInput.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(advDetails.open).toBe(false);
    expect(document.activeElement).toBe(advSummary);
    expect(onClose).not.toHaveBeenCalled();

    // Second Escape closes Project Settings
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('SessionStartOptionsView & TranslateModalView layer Escape on details/input, enforce 44px summaries, and restore focus on Clear', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    const closeStart = vi.fn();

    await act(async () => {
      root.render(React.createElement(SessionStartOptionsView, {
        X: () => null,
        setShowSessionStartOptions: closeStart,
        setMbPanelOpen: vi.fn(),
        startClassSession: vi.fn(),
        setShowLiveLessonPrep: vi.fn(),
        onOpenLiveShare: vi.fn(),
        onOpenShareLater: vi.fn(),
        t: () => '',
      }));
      await Promise.resolve();
    });

    // 1. Both <details> summaries are 44px min-h-11 and collapse on Escape without closing the dialog
    const guideDetails = host.querySelector('details[data-session-connection-guide="true"]');
    const otherDetails = host.querySelector('details[data-session-start-other-ways="true"]');
    const guideSummary = guideDetails.querySelector(':scope > summary');
    const otherSummary = otherDetails.querySelector(':scope > summary');
    expect(guideSummary.className).toContain('min-h-11');
    expect(otherSummary.className).toContain('min-h-11');

    guideDetails.open = true;
    guideSummary.focus();
    await act(async () => {
      guideSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(guideDetails.open).toBe(false);
    expect(document.activeElement).toBe(guideSummary);
    expect(closeStart).not.toHaveBeenCalled();

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(closeStart).toHaveBeenCalledWith(false);

    // 2. TranslateModalView: Escape clears non-empty target language first; Clear button restores focus to input
    await act(async () => { root.unmount(); });
    window.__alloFocusTrapStack = [];
    root = ReactDOMClient.createRoot(host);
    const closeTranslate = vi.fn();

    function TranslateHarness() {
      const [lang, setLang] = React.useState('Spanish');
      return React.createElement(TranslateModalView, {
        Languages: () => null,
        X: () => null,
        currentUiLanguage: 'English',
        generatedContent: { id: 'r1', type: 'reading' },
        handleSetIsTranslateModalOpenToFalse: closeTranslate,
        handleTranslateAction: vi.fn(),
        isProcessing: false,
        setHeaderTranslationMode: vi.fn(),
        setTargetTranslationLang: setLang,
        setTranslateScope: vi.fn(),
        targetTranslationLang: lang,
        t: () => '',
      });
    }

    await act(async () => {
      root.render(React.createElement(TranslateHarness));
      await Promise.resolve();
    });

    const langInput = host.querySelector('#header-translate-target-language');
    expect(langInput.value).toBe('Spanish');
    langInput.focus();
    await act(async () => {
      langInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(langInput.value).toBe('');
    expect(closeTranslate).not.toHaveBeenCalled();

    // Re-enter text, click Clear -> clears and restores focus to #header-translate-target-language
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      setter.call(langInput, 'Arabic');
      langInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const clearLangBtn = host.querySelector('[data-translate-clear-lang="true"]');
    expect(clearLangBtn).toBeTruthy();
    clearLangBtn.focus();
    await act(async () => { clearLangBtn.click(); });
    expect(langInput.value).toBe('');
    expect(document.activeElement).toBe(langInput);

    // Plain Escape on empty input closes TranslateModalView
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(closeTranslate).toHaveBeenCalledOnce();
  });
});
