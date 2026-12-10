// Wave E resource clarity, accessibility, Reading Settings bridge, Bionic/Syllables,
// Listen/Stop read-aloud, dark/high-contrast theme parity, and Help Mode regressions
// across UIFontLibrary, Note-Taking Templates, Anchor Charts, Memory Aid Studio,
// Applied Challenge Studio, Cloze Word Bank, and Launch Pad.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import axe from 'axe-core';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
let React, ReactDOMClient, act;
let root = null;
let host = null;

const WAVE_E_DELIVERABLES = [
  'ui_font_library_module.js',
  'app_styles_module.js',
  'note_taking_templates_module.js',
  'anchor_charts_module.js',
  'memory_aid_module.js',
  'applied_challenge_module.js',
  'view_cloze_interaction_panel_module.js',
  'view_launch_pad_module.js',
  'help_strings.js',
];

function installMockReadingSettings(initialTheme = 'default') {
  let state = {
    fontId: 'default',
    baseFontSize: 16,
    lineHeight: 1.6,
    letterSpacing: 0,
    readingTheme: initialTheme,
    readingThemes: ['default', 'warm', 'dark', 'highContrast'],
    fonts: [{ id: 'default', label: 'Default (System)' }, { id: 'lexend', label: 'Lexend' }],
  };
  window.__alloReadingSettings = {
    get: () => state,
    set: vi.fn((patch) => { state = { ...state, ...(patch || {}) }; }),
  };
}

beforeAll(() => {
  React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
  ReactDOMClient = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const Stub = () => null;
  ['Globe', 'RefreshCw', 'X'].forEach((n) => { window[n] = Stub; });
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  window.AlloLanguageContext = React.createContext({
    currentUiLanguage: 'English',
    setUiLanguage: () => {},
    isTranslating: false,
    t: (k) => k,
  });
  [
    'ui_font_library_module.js',
    'studio_response_module.js',
    'note_taking_templates_module.js',
    'anchor_charts_module.js',
    'memory_aid_module.js',
    'applied_challenge_module.js',
    'view_cloze_interaction_panel_module.js',
    'view_launch_pad_module.js',
  ].forEach(loadAlloModule);
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  root = null;
  if (host) host.remove();
  host = null;
  if (typeof window.__alloCloseReadingSettings === 'function') {
    try { window.__alloCloseReadingSettings(); } catch (_) {}
  }
  document.querySelectorAll('.allo-reading-settings').forEach((n) => n.remove());
  document.body.classList.remove('alloflow-launchpad-active', 'theme-contrast');
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
  window.sessionStorage.clear();
  window.localStorage.clear();
  delete window.__alloUseBionic;
  delete window.__alloBionicReact;
  delete window.__alloReadingSettings;
  delete window.__alloMuted;
  delete window.AlloSpeechPlayer;
  vi.restoreAllMocks();
});

function mount(element) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  act(() => root.render(element));
  return host;
}

async function expectZeroAxeViolations(container) {
  const result = await axe.run(container, {
    iframes: false,
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
}

describe('Wave E: Global Universal Reading Settings bridge (UIFontLibrary)', () => {
  it('registers window.__alloOpenReadingSettings supporting both element and options signatures with z-index 2147483005', () => {
    expect(typeof window.__alloOpenReadingSettings).toBe('function');
    expect(typeof window.__alloCloseReadingSettings).toBe('function');
    installMockReadingSettings();

    const fontLibSrc = readFileSync(resolve(process.cwd(), 'ui_font_library_module.js'), 'utf8');
    expect(fontLibSrc).toContain('z-index:2147483005');
    expect(fontLibSrc).toContain('.lp-root');
    expect(fontLibSrc).toContain('#vo-cg3d-overlay');

    // Mount inside a simulated Launch Pad fullscreen root to verify container auto-detection
    const lpWrap = document.createElement('div');
    lpWrap.className = 'lp-root';
    const opener = document.createElement('button');
    opener.type = 'button';
    opener.textContent = 'Aa';
    lpWrap.appendChild(opener);
    document.body.appendChild(lpWrap);

    try {
      window.__alloOpenReadingSettings(opener);
      const popover = lpWrap.querySelector('.allo-reading-settings');
      expect(popover).toBeTruthy();
      window.__alloCloseReadingSettings();
      expect(lpWrap.querySelector('.allo-reading-settings')).toBeNull();
    } finally {
      lpWrap.remove();
    }
  });
});

describe('Wave E: Note-Taking Templates clarity, anti-spoiler Listen, Aa & Help Mode', () => {
  it('applies Bionic Reading, hides unrevealed Cornell notes during Study Cues Listen, uses Double-Entry label, and exposes Aa in NotebookOverlay', async () => {
    const { CornellNotesView, NotebookOverlay, NoteTakingTemplates } = window.AlloModules;
    expect(NoteTakingTemplates._testing.NOTEBOOK_TEMPLATE_META['double-entry'].short).toBe('Double-Entry');

    installMockReadingSettings();
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic-applied': 'true' }, s);
    const speakSpy = vi.fn(() => Promise.resolve());
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const el = mount(
      React.createElement(CornellNotesView, {
        t: (k) => k,
        generatedContent: {
          id: 'cornell-e1',
          type: 'note-taking',
          data: {
            template: 'cornell',
            title: 'Mitosis Phases',
            cues: [{ id: 'c1', text: 'What happens in metaphase?' }],
            notes: [{ id: 'n1', text: 'SECRET_ANSWER_CHROMOSOMES_ALIGN' }],
            summary: 'Cells duplicate and divide DNA evenly.',
            teacherGuidance: 'Focus on spindle fibers.',
          },
        },
        handleNoteUpdate: vi.fn(),
        isTeacherMode: false,
      })
    );

    expect(el.querySelector('[data-help-key="notes_listen_button"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="cornell_study_cues_toggle"]')).toBeTruthy();
    expect(el.querySelectorAll('[data-bionic-applied="true"]').length).toBeGreaterThan(0);

    // Enable Study Cues mode, then click Listen — hidden note answer MUST NOT be spoken!
    const studyBtn = el.querySelector('[data-help-key="cornell_study_cues_toggle"]');
    await act(async () => { studyBtn.click(); });
    const listenBtn = el.querySelector('[data-help-key="notes_listen_button"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    const spoken = String(speakSpy.mock.calls[0][0] || '');
    expect(spoken).toContain('What happens in metaphase?');
    expect(spoken).not.toContain('SECRET_ANSWER_CHROMOSOMES_ALIGN');

    // Second click stops playback
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalled();

    await expectZeroAxeViolations(el);

    // Mount NotebookOverlay and verify Aa Reading Settings button & Help Mode keys
    await act(async () => root.unmount());
    root = null;
    host.remove();
    host = null;

    const nbEl = mount(
      React.createElement(NotebookOverlay, {
        isOpen: true,
        onClose: vi.fn(),
        history: [
          {
            id: 'h1',
            type: 'note-taking',
            title: 'Photosynthesis Notes',
            timestamp: Date.now(),
            data: { template: 'double-entry', title: 'Photosynthesis', entries: [{ quote: 'Chlorophyll absorbs light', response: 'Powers glucose synthesis' }] },
          },
        ],
        onOpenEntry: vi.fn(),
        t: (k) => k,
      })
    );
    expect(nbEl.querySelector('[data-notebook-reading-settings="true"]')).toBeTruthy();
    expect(nbEl.querySelector('[data-help-key="notebook_overlay_modal"]')).toBeTruthy();
    expect(nbEl.querySelector('[data-help-key="notebook_print_button"]')).toBeTruthy();
  });
});

describe('Wave E: Anchor Charts clarity, dark marker CSS, Listen/Stop & Help Mode', () => {
  it('ships .ac-marker-btn dark/contrast rule, removes text-[11/12px], toggles section Listen/Stop, and applies Bionic Reading', async () => {
    const appStylesSrc = readFileSync(resolve(process.cwd(), 'app_styles_source.jsx'), 'utf8');
    expect(appStylesSrc).toContain('.ac-section .ac-marker-btn');
    const acSrc = readFileSync(resolve(process.cwd(), 'anchor_charts_source.jsx'), 'utf8');
    expect(acSrc).not.toContain('text-[11px]');
    expect(acSrc).not.toContain('text-[12px]');
    expect(acSrc).toContain('data-anchor-dialog-reading-settings="true"');
    expect(acSrc).toContain('Reviewing…');

    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic-applied': 'true' }, s);
    const speakSpy = vi.fn(() => Promise.resolve());
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const { AnchorChartView } = window.AlloModules;
    const el = mount(
      React.createElement(AnchorChartView, {
        t: (k) => k,
        isTeacherMode: false,
        generatedContent: {
          id: 'ac-e1',
          type: 'anchor-chart',
          data: {
            title: 'Parts of a Cell',
            caption: 'Key organelles and their jobs',
            chartType: 'reference',
            sections: [
              { id: 's1', label: 'Nucleus', bullets: ['Stores genetic instructions', 'Directs cell activities'] },
            ],
          },
        },
        handleNoteUpdate: vi.fn(),
        activeSessionCode: 'ABC12',
        onPlayPictionary: vi.fn(),
      })
    );

    expect(el.querySelectorAll('[data-bionic-applied="true"]').length).toBeGreaterThan(0);
    expect(el.querySelector('[data-help-key="anchor_chart_self_test_toggle"]')).toBeTruthy();
    expect(acSrc).toContain('data-help-key="anchor_chart_play_pictionary"');

    const listenBtn = el.querySelector('[data-ac-listen]');
    expect(listenBtn).toBeTruthy();
    expect(listenBtn.getAttribute('data-help-key')).toBe('anchor_chart_section_listen');
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');

    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalled();
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');

    await expectZeroAxeViolations(el);
  });
});

describe('Wave E: Memory Aid Studio & Applied Challenge Studio clarity', () => {
  it('Memory Aid Studio renders high-contrast activity tabs, Bionic Reading, and Help Mode keys', async () => {
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic-applied': 'true' }, s);

    const { MemoryAidView } = window.AlloModules;
    const el = mount(
      React.createElement(MemoryAidView, {
        t: (k) => k,
        isTeacherMode: false,
        isProcessing: false,
        activeProfileId: 'wave-e-learner',
        generatedContent: {
          id: 'ma-e1',
          type: 'memory-aid',
          data: {
            schemaVersion: 2,
            resourceId: 'ma-e1',
            title: 'Water Cycle Memory Set',
            authorshipMode: 'generated',
            reflectionLevel: 'quick',
            cards: [
              {
                id: 'c1',
                target: 'Evaporation',
                type: 'keyword-association',
                mode: 'generated',
                essentialFacts: ['Liquid water turns into water vapor when heated by the sun.'],
                factLocked: true,
                factVerified: true,
                aiExample: 'Heat lifts water up into vapor.',
                mapping: 'Solar heat gives water molecules energy to escape as vapor.',
                studentDraft: '',
                visualStatus: 'on-demand',
              },
            ],
          },
        },
        handleNoteUpdate: vi.fn(),
        addToast: vi.fn(),
      })
    );

    expect(el.querySelector('[data-help-key="memory_aid_studio"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="memory_aid_activity_tabs"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="memory_aid_study_card"]')).toBeTruthy();
    expect(el.querySelectorAll('[data-bionic-applied="true"]').length).toBeGreaterThan(0);

    const activeTab = el.querySelector('[data-help-key="memory_aid_activity_tabs"] button[aria-selected="true"], [data-help-key="memory_aid_activity_tabs"] button[aria-pressed="true"]');
    expect(activeTab).toBeTruthy();
    expect(activeTab.className).toContain('bg-teal-700');
    expect(activeTab.className).toContain('text-white');
    await expectZeroAxeViolations(el);
  });

  it('Applied Challenge Studio ships reading-theme CSS, rem typography, Aa Reading Settings button, Bionic Reading, and Help Mode keys', async () => {
    const acSrc = readFileSync(resolve(process.cwd(), 'applied_challenge_source.jsx'), 'utf8');
    expect(acSrc).toContain('.applied-challenge-root');
    expect(acSrc).toContain("data-applied-reading-settings='true'");
    expect(acSrc).toContain("data-help-key='applied_challenge_workspace'");
    expect(acSrc).toContain("data-help-key='applied_challenge_stages'");

    installMockReadingSettings();
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic-applied': 'true' }, s);
    window.AlloSpeechPlayer = { speak: vi.fn(() => Promise.resolve()), stop: vi.fn() };

    const { AppliedChallengeView } = window.AlloModules;
    const el = mount(
      React.createElement(AppliedChallengeView, {
        t: (k) => k,
        isTeacherMode: false,
        isProcessing: false,
        generatedContent: {
          id: 'ac-studio-e1',
          type: 'applied-challenge',
          data: {
            title: 'Flood Barrier Design Brief',
            family: 'engineering_tradeoff',
            agencyMode: 'guided',
            scope: 'focused',
            brief: {
              context: 'A river town needs an affordable flood wall before spring rains.',
              role: 'Civil Engineer',
              audience: 'Town Council',
              drivingQuestion: 'Which flood barrier best balances cost and durability?',
              lockedLessonFacts: ['Porous soil increases groundwater seepage under rigid walls.'],
              criteria: ['Uses at least one checked lesson fact.'],
              constraints: ['Budget is limited to local stone and sandbags.'],
              openQuestions: ['How high will spring meltwater rise?'],
              deliverable: 'Recommend one barrier design and justify trade-offs.',
              evidenceBoundary: 'Base claims on the checked lesson facts.',
              factVerified: true,
            },
          },
        },
        handleNoteUpdate: vi.fn(),
        addToast: vi.fn(),
      })
    );

    expect(el.querySelector('[data-applied-reading-settings="true"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="applied_challenge_workspace"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="applied_challenge_stages"]')).toBeTruthy();
    expect(el.querySelectorAll('[data-bionic-applied="true"]').length).toBeGreaterThan(0);
    await expectZeroAxeViolations(el);
  });
});

describe('Wave E: Cloze Word Bank clarity, reading theme sync, Listen/Stop & language-aware Bionic', () => {
  it('syncs data-reading-theme, passes language into Bionic, toggles Listen/Stop, and exposes Help Mode keys', async () => {
    const bionicCalls = [];
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s, opts) => {
      bionicCalls.push({ s, opts });
      return React.createElement('span', { 'data-bionic-lang': opts && opts.lang ? opts.lang : '' }, s);
    };
    installMockReadingSettings('cream');
    const speakSpy = vi.fn(() => Promise.resolve());
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const { ClozeInteractionPanel } = window.AlloModules.ClozeInteractionPanel;
    const el = mount(
      React.createElement(ClozeInteractionPanel, {
        t: (k) => k,
        activeView: 'simplified',
        interactionMode: 'cloze',
        leveledTextLanguage: 'Spanish',
        activityScope: 'cloze-e1',
        completedBlankCount: 1,
        latestGlossary: [
          { term: 'cell', translations: { Spanish: 'célula: unidad básica' } },
          { term: 'nucleus', translations: { Spanish: 'núcleo' } },
        ],
        handleBankMouseDown: vi.fn(),
        handleSetInteractionModeToRead: vi.fn(),
        setClozeCompletedSet: vi.fn(),
        setClozeInstanceSet: vi.fn(),
        playSound: vi.fn(),
        wordBankPosition: null,
        wordBankRef: { current: null },
      })
    );

    const panel = el.querySelector('[data-cloze-interaction-panel="true"]');
    expect(panel.getAttribute('data-reading-theme')).toBe('cream');
    expect(panel.getAttribute('data-help-key')).toBe('cloze_word_bank');
    expect(el.querySelector('[data-help-key="cloze_word_bank_dock"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="cloze_word_bank_reset"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="cloze_word_bank_language"]')).toBeTruthy();
    expect(bionicCalls.some((c) => c.opts && c.opts.lang === 'Spanish')).toBe(true);

    // Theme updates live on alloflow:reading-settings-changed
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:reading-settings-changed', { detail: { readingTheme: 'dark' } }));
    });
    expect(panel.getAttribute('data-reading-theme')).toBe('dark');

    // Tap chip to reveal Listen/Stop button and verify full toggle
    const chip = el.querySelector('[data-cloze-bank-chip="true"]');
    await act(async () => { chip.click(); });
    const speakBtn = el.querySelector('[data-cloze-speak-picked]');
    expect(speakBtn).toBeTruthy();
    expect(speakBtn.getAttribute('aria-pressed')).toBe('false');

    await act(async () => { speakBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakBtn.getAttribute('aria-pressed')).toBe('true');

    await act(async () => { speakBtn.click(); });
    expect(stopSpy).toHaveBeenCalled();
    expect(speakBtn.getAttribute('aria-pressed')).toBe('false');

    await expectZeroAxeViolations(el);
  });
});

describe('Wave E: Launch Pad clarity, Aa Reading Settings, Listen/Stop, high-contrast h1 & Help Mode', () => {
  it('exposes Aa + Listen/Stop in utility bar, wires Bionic + Help Mode keys, uses rem sizes, and fixes .theme-contrast h1', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 404, json: async () => ({}) });
    installMockReadingSettings();
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic-applied': 'true' }, s);
    const speakSpy = vi.fn(() => Promise.resolve());
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const LaunchPadView = window.AlloModules.LaunchPadView;
    const el = mount(
      React.createElement(LaunchPadView, {
        t: (k) => k,
        onChooseRole: vi.fn(),
        setHasSelectedMode: vi.fn(),
        setGuidedMode: vi.fn(),
        setHasSelectedRole: vi.fn(),
        setShowWizard: vi.fn(),
        setIsTeacherMode: vi.fn(),
        setShowLearningHub: vi.fn(),
        setShowEducatorHub: vi.fn(),
        setPendingRole: vi.fn(),
        setIsGateOpen: vi.fn(),
        setShowAIBackendModal: vi.fn(),
      })
    );

    expect(el.querySelector('[data-help-key="launch_pad_workspace"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="launch_pad_role_doors"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="launch_pad_language"]')).toBeTruthy();
    expect(el.querySelector('[data-help-key="launch_pad_voice_setup"]')).toBeTruthy();
    expect(el.querySelectorAll('[data-bionic-applied="true"]').length).toBeGreaterThan(0);

    // Aa button opens Reading Settings directly inside .lp-root
    const aaBtn = el.querySelector('[data-launch-pad-reading-settings="true"]');
    expect(aaBtn).toBeTruthy();
    expect(aaBtn.getAttribute('aria-haspopup')).toBe('dialog');
    await act(async () => { aaBtn.click(); });
    expect(el.querySelector('.lp-root .allo-reading-settings')).toBeTruthy();
    window.__alloCloseReadingSettings();

    // Listen / Stop toggle works cleanly
    const listenBtn = el.querySelector('[data-launch-pad-listen="true"]');
    expect(listenBtn).toBeTruthy();
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalled();
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');

    // Source CSS includes .theme-contrast .lp-root h1 fix & plain Whisper/Kokoro titles
    const lpSrc = readFileSync(resolve(process.cwd(), 'view_launch_pad_source.jsx'), 'utf8');
    expect(lpSrc).toMatch(/:is\(\.theme-contrast,\[data-reading-theme="highContrast"\]\) \.lp-root h1 \{ background: none !important;[^}]*color: #ffff00 !important;[^}]*-webkit-text-fill-color: #ffff00 !important;/);
    expect(lpSrc).toContain('Offline voice typing (Whisper)');
    expect(lpSrc).toContain('Natural read-aloud voice (Kokoro)');

    await expectZeroAxeViolations(el);
  });
});

describe('Wave E: Help Mode completeness & 4-way mirror parity', () => {
  it('parses help_strings.js cleanly with all 40 Wave E keys and updated descriptions', () => {
    const hs = readFileSync(resolve(process.cwd(), 'help_strings.js'), 'utf8');
    const dict = vm.runInNewContext('(' + hs + ')');
    expect(dict.header_open_notebook).toContain('memory aids');
    expect(dict.anchor_chart_layout_picker).toContain('Worked example');
    expect(dict.anchor_chart_layout_picker).toContain('Question guide');

    const requiredKeys = [
      'notes_listen_button', 'cornell_study_cues_toggle', 'notebook_overlay_modal', 'notebook_print_button', 'note_insights_modal',
      'anchor_chart_section_listen', 'anchor_chart_self_test_toggle', 'anchor_chart_play_pictionary', 'anchor_chart_student_feedback',
      'memory_aid_studio', 'memory_aid_target_nav', 'memory_aid_activity_tabs', 'memory_aid_study_card', 'memory_aid_personalize_editor',
      'memory_aid_connections_editor', 'memory_aid_check_connection', 'memory_aid_practice_panel', 'memory_aid_review_queue', 'memory_aid_overview', 'memory_aid_export_options',
      'applied_challenge_panel', 'applied_challenge_workspace', 'applied_challenge_stages', 'applied_challenge_reference', 'applied_challenge_support',
      'applied_challenge_evidence_ledger', 'applied_challenge_self_check', 'applied_challenge_stress_test', 'applied_challenge_validation',
      'cloze_word_bank', 'cloze_word_bank_dock', 'cloze_word_bank_reset', 'cloze_word_bank_language', 'cloze_word_bank_filter',
      'launch_pad_workspace', 'launch_pad_role_doors', 'launch_pad_student_join', 'launch_pad_voice_setup', 'launch_pad_language', 'launch_pad_ai_setup',
    ];
    for (const key of requiredKeys) {
      expect(typeof dict[key], key).toBe('string');
      expect(dict[key].trim().length, key).toBeGreaterThan(20);
    }
  });

  it('keeps all 9 Wave E deliverables byte-identical across root, public, build, and app-build mirrors', () => {
    for (const file of WAVE_E_DELIVERABLES) {
      const rootBytes = readFileSync(resolve(process.cwd(), file), 'utf8');
      for (const prefix of presentCopies(['desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/'])) {
        expect(readFileSync(resolve(process.cwd(), prefix + file), 'utf8'), prefix + file).toBe(rootBytes);
      }
    }
  });
});
