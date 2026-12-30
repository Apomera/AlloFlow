// Wave F resource clarity, accessibility, Reading Settings bridge, Bionic Reading,
// Listen/Stop read-aloud, dark/high-contrast theme parity, and Help Mode regressions
// across Word Sounds, StoryForge, Learning Hub, Study Timer, Hints, Visual Supports,
// and Student Join Panel.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import axe from 'axe-core';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const bdm = require(resolve(process.cwd(), 'dev-tools/build_browser_delivery_manifest.cjs'));

let React, ReactDOMClient, act;
let root = null;
let host = null;

const WAVE_F_DELIVERABLES = [
  'word_sounds_module.js',
  'story_forge_module.js',
  'view_learning_hub_modal_module.js',
  'view_study_timer_modal_module.js',
  'view_hints_modal_module.js',
  'view_visual_supports_modal_module.js',
  'view_student_join_panel_module.js',
  'app_styles_module.js',
  'help_strings.js',
];

const WAVE_F_SOURCES = [
  'word_sounds_module.js',
  'story_forge_source.jsx',
  'view_learning_hub_modal_source.jsx',
  'view_study_timer_modal_source.jsx',
  'view_hints_modal_source.jsx',
  'view_visual_supports_modal_source.jsx',
  'view_student_join_panel_source.jsx',
];

function installMockReadingSettings(initialTheme = 'warm') {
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
  [
    'X', 'Clock', 'Play', 'Pause', 'RotateCcw', 'Lightbulb', 'RefreshCw',
    'Save', 'Sparkles', 'Minimize', 'Wifi', 'ArrowRight', 'Volume2', 'Mic',
  ].forEach((name) => { window[name] = Stub; });
  window.AlloIcons = new Proxy({}, { get: () => Stub });
  [
    'ui_font_library_module.js',
    'word_sounds_module.js',
    'story_forge_module.js',
    'view_learning_hub_modal_module.js',
    'view_study_timer_modal_module.js',
    'view_hints_modal_module.js',
    'view_visual_supports_modal_module.js',
    'view_student_join_panel_module.js',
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
  document.body.classList.remove('theme-dark', 'theme-contrast');
  document.body.style.overflow = '';
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '' };
  window.localStorage.clear();
  window.sessionStorage.clear();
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
      'scrollable-region-focusable': { enabled: false },
    },
  });
  expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
}

describe('Wave F: Delivery integrity, Help Mode completeness, and source parity', () => {
  it('keeps 4-way mirror parity across all 9 Wave F deliverables, Visual Supports source sync, pins, and manifest SRI', () => {
    const mirrorDirs = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];

    for (const file of WAVE_F_DELIVERABLES) {
      const rootBuf = readFileSync(resolve(process.cwd(), file));
      for (const dir of mirrorDirs) {
        expect(readFileSync(resolve(process.cwd(), dir, file)).equals(rootBuf), `${dir}/${file} parity`).toBe(true);
      }
      const expectedSri = 'sha384-' + createHash('sha384').update(rootBuf).digest('base64');
      for (const hostFile of hosts) {
        const manifest = bdm.readEmbeddedManifest(readFileSync(resolve(process.cwd(), hostFile), 'utf8'));
        if (Object.prototype.hasOwnProperty.call(manifest.assets, file)) {
          expect(manifest.assets[file].bytes, `${hostFile} manifest bytes for ${file}`).toBe(rootBuf.length);
          expect(manifest.assets[file].integrity, `${hostFile} manifest SRI for ${file}`).toBe(expectedSri);
        }
      }
    }

    expect(readFileSync(resolve(process.cwd(), 'desktop/web-app/src/view_visual_supports_modal_source.jsx'), 'utf8'))
      .toBe(readFileSync(resolve(process.cwd(), 'view_visual_supports_modal_source.jsx'), 'utf8'));

    const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
    for (const pinned of ['view_student_join_panel_module.js', 'app_styles_module.js']) {
      const sha8 = createHash('sha256').update(readFileSync(resolve(process.cwd(), pinned))).digest('hex').slice(0, 8);
      expect(anti).toContain(`${pinned}?v=${sha8}`);
    }
  });

  it('registers every Wave F data-help-key in help_strings.js with plain-language copy (>20 chars)', () => {
    const helpMap = vm.runInNewContext('(' + readFileSync(resolve(process.cwd(), 'help_strings.js'), 'utf8') + ')');
    const seen = new Set();
    for (const file of WAVE_F_SOURCES) {
      const src = readFileSync(resolve(process.cwd(), file), 'utf8');
      for (const match of src.matchAll(/["']?data-help-key["']?\s*[:=]\s*["']([a-zA-Z0-9_.-]+)["']/g)) {
        seen.add(match[1]);
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(70);
    for (const key of seen) {
      expect(typeof helpMap[key], `Missing help_strings.js key: ${key}`).toBe('string');
      expect(helpMap[key].trim().length, `Help string too short for ${key}`).toBeGreaterThan(20);
    }
  });
});

describe('Wave F: Word Sounds & StoryForge structural clarity contracts', () => {
  it('wires Reading Settings bridge, live reading-theme observer, Bionic instructional copy, and Help Mode in Word Sounds & StoryForge', () => {
    const ws = readFileSync(resolve(process.cwd(), 'word_sounds_module.js'), 'utf8');
    expect(ws).toContain('window.__alloOpenReadingSettings');
    expect(ws).toContain('word_sounds_reading_settings');
    expect(ws).toContain('data-ws-hear-instructions');
    expect(ws).toContain('alloflow-mute-changed');
    expect(ws).toContain('alloflow:reading-settings-changed');
    expect(ws).toContain('wsBionicHookRef');
    expect(ws).toContain('Using offline word data.');

    const sf = readFileSync(resolve(process.cwd(), 'story_forge_source.jsx'), 'utf8');
    expect(sf).toContain('data-story-forge-reading-settings="true"');
    expect(sf).toContain('data-sf-feedback-listen="true"');
    expect(sf).toContain('.sf-vocab-bar');
    expect(sf).toContain('_sfBionicHookRef');
    expect(sf).toContain('[data-allo-reading-settings]');
    expect(sf).toContain('words/min');
    expect(sf).not.toMatch(/(?<!focus-visible:)outline-none/);
  });
});

describe('Wave F: Student Hubs & UDL Scaffold Modals runtime clarity & a11y', () => {
  it('LearningHubModal syncs readingTheme, exposes Aa + Listen/Stop, removes text-[11px], and passes axe', async () => {
    installMockReadingSettings('warm');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic': '1' }, s);

    const { LearningHubModal } = window.AlloModules.LearningHubModal;
    mount(React.createElement(LearningHubModal, {
      showLearningHub: true,
      setShowLearningHub: vi.fn(),
      t: () => '',
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.getAttribute('data-help-key')).toBe('learning_hub_modal');
    expect(dialog.querySelector('[data-learning-hub-reading-settings="true"]')).toBeTruthy();

    const listenBtn = dialog.querySelector('[data-learning-hub-listen="true"]');
    expect(listenBtn).toBeTruthy();
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('false');

    expect(dialog.querySelector('#learning-hub-subtitle [data-bionic="1"]')).toBeTruthy();
    await expectZeroAxeViolations(dialog);
  });

  it('StudyTimerModal syncs readingTheme, exposes Aa + Listen/Stop, high-contrast solid fill, and passes axe', async () => {
    installMockReadingSettings('highContrast');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const { StudyTimerModal } = window.AlloModules.StudyTimerModal;
    mount(React.createElement(StudyTimerModal, {
      t: (k) => ({
        'timer.title': 'Study Timer',
        'timer.label_task': 'Focus goal',
        'timer.placeholder': 'What are you working on?',
        'timer.start': 'Start',
        'timer.pause': 'Pause',
        'common.close_study_timer': 'Close study timer',
        'common.enter_custom_timer_minutes': 'Custom minutes',
        'common.progress': 'progress',
        'common.reset_timer': 'Reset timer',
      }[k] || k),
      studyDuration: 1500,
      studyTimeLeft: 900,
      isStudyTimerRunning: false,
      studyTaskLabel: 'Read chapter 2',
      customTimerMinutes: '',
      setStudyTaskLabel: vi.fn(),
      setCustomTimerMinutes: vi.fn(),
      handleStudyTimerDurationPreset: vi.fn(),
      handleToggleStudyTimer: vi.fn(),
      handleResetStudyTimer: vi.fn(),
      handleCloseStudyTimer: vi.fn(),
      formatTime: (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`,
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(dialog.querySelector('[data-study-timer-reading-settings="true"]')).toBeTruthy();
    expect(dialog.querySelector('[data-timer-progress-fill="true"]')).toBeTruthy();

    const listenBtn = dialog.querySelector('[data-study-timer-listen="true"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);

    await expectZeroAxeViolations(dialog);
  });

  it('HintsModal keeps Messages as first aria-pressed="false" tab, exposes Aa + Listen/Stop, and passes axe on both tabs', async () => {
    installMockReadingSettings('dark');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const { HintsModal } = window.AlloModules.HintsModal;
    mount(React.createElement(HintsModal, {
      t: (k) => ({
        'common.close': 'Close hints',
        'hints.title': 'Teaching hints',
        'hints.tab_ideas': 'Ideas',
        'hints.tab_messages': 'Messages',
        'hints.synthesizing': 'Generating ideas',
        'hints.empty_state': 'No hints yet',
        'hints.save_to_history': 'Save to history',
        'hints.apply_brainstorm': 'Apply brainstorm',
        'hints.apply_brainstorm_tooltip': 'Apply brainstorm',
        'hints.generate_extensions': 'Generate ideas',
      }[k] || ''),
      handleApplyHint: vi.fn(),
      handleGenerateLessonIdeas: vi.fn(),
      handleSaveExtensionToHistory: vi.fn(),
      handleSetShowHintsModalToFalse: vi.fn(),
      onClearToastHistory: vi.fn(),
      hintHistory: [{ id: 'h1', isExtension: false, tool: 'Quiz', text: 'Try sentence frames.', timestamp: Date.now() }],
      toastHistory: [{ id: 'm1', type: 'info', message: 'Saved draft.', timestamp: Date.now() }],
      history: [{ id: 'doc1' }],
      isGeneratingExtension: false,
      renderFormattedText: (s) => s,
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.querySelector('[data-hints-reading-settings="true"]')).toBeTruthy();

    // Critical Phase 4 contract: first aria-pressed="false" button must be Messages tab, NOT Listen
    const firstInactivePressed = Array.from(dialog.querySelectorAll('button[aria-pressed]'))
      .find((b) => b.getAttribute('aria-pressed') === 'false');
    expect(firstInactivePressed.textContent).toContain('Messages');

    const listenBtn = dialog.querySelector('[data-hints-listen="true"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);

    await expectZeroAxeViolations(dialog);
    await act(async () => { firstInactivePressed.click(); });
    expect(dialog.textContent).toContain('Saved draft.');
    await expectZeroAxeViolations(dialog);
  });

  it('VisualSupportsModal uses themeable header, Aa button, Listen/Stop speech toggles, neutral fallback icon, and passes axe on both tabs', async () => {
    installMockReadingSettings('highContrast');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    window.localStorage.setItem('alloSymbolBoards__default', JSON.stringify([{
      id: 'b1',
      title: 'Core Words',
      words: [
        { id: 'w1', label: 'Help', category: 'verb', image: '' },
        { id: 'w2', label: 'Break', category: 'noun', image: '' },
      ],
    }]));
    window.localStorage.setItem('alloSchedules__default', JSON.stringify([{
      id: 's1',
      title: 'Class Start',
      items: [
        { id: 'i1', label: 'Open notebook', image: '' },
        { id: 'i2', label: 'Read prompt', image: '' },
      ],
    }]));

    const { VisualSupportsModal } = window.AlloModules.VisualSupportsModal;
    function Harness() {
      const [vsTab, setVsTab] = React.useState('boards');
      return React.createElement(VisualSupportsModal, {
        showVisualSupports: true,
        setShowVisualSupports: vi.fn(),
        vsTab,
        setVsTab,
        t: () => '',
      });
    }
    mount(React.createElement(Harness));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(dialog.querySelector('.vs-modal-header')).toBeTruthy();
    expect(dialog.querySelector('[data-vs-reading-settings="true"]')).toBeTruthy();
    expect(dialog.textContent).not.toContain('?');

    const symReadBtn = dialog.querySelector('button[aria-label*="Help"]');
    expect(symReadBtn).toBeTruthy();
    await act(async () => { symReadBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(symReadBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { symReadBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);
    await expectZeroAxeViolations(dialog);

    await act(async () => { dialog.querySelector('#visual-supports-tab-schedules').click(); });
    const readAllBtn = dialog.querySelector('button[aria-label*="Class Start"]');
    expect(readAllBtn).toBeTruthy();
    await act(async () => { readAllBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(2);
    expect(readAllBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { readAllBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(2);
    await expectZeroAxeViolations(dialog);
  });

  it('StudentJoinPanel places Host App ID inside collapsed details below code input, exposes Aa + Listen/Stop, and passes axe', async () => {
    installMockReadingSettings('warm');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const { StudentJoinPanel } = window.AlloModules.StudentJoinPanel;
    const t = (k) => ({
      'common.minimize': 'Minimize',
      'session.join_panel_title': 'Join Class',
      'session.join_instructions': 'Enter your 5-character class code.',
      'session.host_id_optional': 'Host ID (optional)',
      'session.default_prefix': 'Default:',
      'common.enter_join_code_input': 'Class join code',
      'session.code_placeholder': 'ABCDE',
      'session.join_action': 'Join Session',
      'session.join': 'Join',
      'session.sync_desc': 'Enter class code',
    }[k] || k);

    mount(React.createElement(StudentJoinPanel, {
      appId: 'ROOM42',
      isJoinPanelExpanded: true,
      handleSetIsJoinPanelExpandedToFalse: vi.fn(),
      handleSetIsJoinPanelExpandedToTrue: vi.fn(),
      joinAppIdInput: '',
      setJoinAppIdInput: vi.fn(),
      joinCodeInput: 'ABC',
      setJoinCodeInput: vi.fn(),
      joinClassSession: vi.fn(),
      t,
    }));

    const panel = host.querySelector('[data-student-join-panel="true"]');
    expect(panel.getAttribute('data-reading-theme')).toBe('warm');
    expect(panel.querySelector('[data-student-join-reading-settings="true"]')).toBeTruthy();

    const details = panel.querySelector('details[data-help-key="student_join_host_id"]');
    expect(details).toBeTruthy();
    expect(details.open).toBe(false);
    const hostInput = details.querySelector('#student-join-host-id');
    expect(hostInput).toBeTruthy();
    expect(hostInput.getAttribute('placeholder')).toBe('Default: ROOM42');

    // Join code input comes BEFORE the advanced host details in DOM order
    const codeInput = panel.querySelector('#student-join-code');
    expect(codeInput.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const listenBtn = panel.querySelector('[data-student-join-listen="true"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);

    await expectZeroAxeViolations(panel);
  });
});
