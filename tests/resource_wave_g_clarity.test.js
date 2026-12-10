// Wave G resource clarity, accessibility, Reading Settings bridge, Bionic Reading,
// Listen/Stop read-aloud, dark/high-contrast theme parity, SSR safety, and Help Mode
// regressions across Educator Hub, Student Submit / Draft Feedback, Student Save &
// Adventure, Live AAC Board, Video Library, Prompt Dialog, and Spotlight Tour.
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

const WAVE_G_DELIVERABLES = [
  'view_educator_hub_modal_module.js',
  'student_interaction_module.js',
  'view_student_save_adventure_module.js',
  'live_aac_module.js',
  'view_video_library_module.js',
  'view_prompt_dialog_module.js',
  'view_spotlight_tour_module.js',
  'app_styles_module.js',
  'help_strings.js',
];

const WAVE_G_SOURCES = [
  'view_educator_hub_modal_source.jsx',
  'student_interaction_source.jsx',
  'view_student_save_adventure_source.jsx',
  'live_aac_source.jsx',
  'view_video_library_source.jsx',
  'view_prompt_dialog_source.jsx',
  'view_spotlight_tour_source.jsx',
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
    'X', 'Sparkles', 'Save', 'Download', 'Send', 'FolderOpen', 'MapIcon',
    'Lock', 'RefreshCw', 'History', 'Wifi', 'CheckCircle2', 'Pencil',
    'MonitorPlay', 'PlayCircle', 'ExternalLink', 'AlertTriangle', 'Edit3',
    'ArrowRight', 'BookOpen', 'CheckSquare', 'Quote', 'Star', 'Trophy',
  ].forEach((name) => { window[name] = Stub; });
  window.AlloIcons = new Proxy({}, { get: () => Stub });
  [
    'ui_font_library_module.js',
    'view_educator_hub_modal_module.js',
    'student_interaction_module.js',
    'view_student_save_adventure_module.js',
    'live_aac_module.js',
    'view_video_library_module.js',
    'view_prompt_dialog_module.js',
    'view_spotlight_tour_module.js',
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

describe('Wave G: Delivery integrity, SSR safety, and Help Mode completeness', () => {
  it('keeps 4-way mirror parity across all 9 Wave G deliverables, manifest SRI across all 3 hosts, and live ?v= pins in AlloFlowANTI.txt', () => {
    const mirrorDirs = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];

    for (const file of WAVE_G_DELIVERABLES) {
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

    const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
    for (const pinned of ['student_interaction_module.js', 'view_student_save_adventure_module.js', 'app_styles_module.js']) {
      const sha8 = createHash('sha256').update(readFileSync(resolve(process.cwd(), pinned))).digest('hex').slice(0, 8);
      expect(anti).toContain(`${pinned}?v=${sha8}`);
    }
  });

  it('registers every Wave G data-help-key in help_strings.js (>20 chars) and stays bare-VM SSR safe', () => {
    const helpMap = vm.runInNewContext('(' + readFileSync(resolve(process.cwd(), 'help_strings.js'), 'utf8') + ')');
    const seen = new Set();
    for (const file of WAVE_G_SOURCES) {
      const src = readFileSync(resolve(process.cwd(), file), 'utf8');
      for (const match of src.matchAll(/["']?data-help-key["']?\s*[:=]\s*["']([a-zA-Z0-9_.-]+)["']/g)) {
        seen.add(match[1]);
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(55);
    for (const key of seen) {
      expect(typeof helpMap[key], `Missing help_strings.js key: ${key}`).toBe('string');
      expect(helpMap[key].trim().length, `Help string too short for ${key}`).toBeGreaterThan(20);
    }

    // Bare Node VM SSR load (no window/document)
    for (const ssrFile of ['view_prompt_dialog_module.js', 'student_interaction_module.js', 'view_student_save_adventure_module.js']) {
      const code = readFileSync(resolve(process.cwd(), ssrFile), 'utf8');
      expect(() => vm.runInNewContext(code, { console })).not.toThrow();
    }
  });
});

describe('Wave G: Runtime clarity, Reading Settings, Listen/Stop, Bionic & WCAG a11y', () => {
  it('EducatorHubModal syncs readingTheme, exposes Aa + Listen/Stop, fixes polls-signups layout, and passes axe', async () => {
    installMockReadingSettings('warm');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic': '1' }, s);

    const { EducatorHubModal } = window.AlloModules.EducatorHubModal;
    mount(React.createElement(EducatorHubModal, {
      showEducatorHub: true,
      isTeacherMode: true,
      setShowEducatorHub: vi.fn(),
      t: () => '',
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.querySelector('[data-educator-hub-reading-settings="true"]')).toBeTruthy();

    const pollsBtn = dialog.querySelector('[data-hub-id="polls-signups"] button[data-hub-launch="true"]');
    expect(pollsBtn.className).toContain('w-full');
    // Logical padding (pe-*) keeps the label clear of the favorite star in left-to-right and right-to-left languages.
    expect(pollsBtn.className).toMatch(/(?:^|\s)pe-1[2-6](?:\s|$)/);
    expect(pollsBtn.className).toContain('min-h-11');

    const listenBtn = dialog.querySelector('[data-educator-hub-listen="true"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);

    expect(dialog.querySelector('#educator-hub-subtitle [data-bionic="1"]')).toBeTruthy();
    await expectZeroAxeViolations(dialog);
  });

  it('StudentSubmitModal & DraftFeedbackInterface sync readingTheme, expose Aa + privacy-safe Listen/Stop, and pass axe', async () => {
    installMockReadingSettings('dark');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const { StudentSubmitModal, DraftFeedbackInterface } = window.AlloModules;
    mount(React.createElement(StudentSubmitModal, {
      isOpen: true,
      onClose: vi.fn(),
      onSubmit: vi.fn(async () => ({ ok: true, delivery: 'mailbox' })),
      currentNickname: 'Bright Otter',
      history: [{ id: '1', type: 'quiz' }],
      submissionMethod: 'mailbox',
    }));

    const backdrop = host.querySelector('[data-student-interaction="true"]');
    const dialog = host.querySelector('[role="dialog"]');
    expect(backdrop.getAttribute('data-reading-theme')).toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.querySelector('[data-student-submit-reading-settings="true"]')).toBeTruthy();

    const listenBtn = dialog.querySelector('[data-student-submit-listen="true"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    // Privacy contract: never speak the private codename aloud
    expect(speakSpy.mock.calls[0][0]).not.toContain('Bright');
    expect(speakSpy.mock.calls[0][0]).not.toContain('Otter');
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);
    await expectZeroAxeViolations(dialog);

    // DraftFeedbackInterface revision state
    await act(async () => {
      root.render(React.createElement(DraftFeedbackInterface, {
        status: 'revision',
        draftText: 'Revised paragraph about ecosystems.',
        setDraftText: vi.fn(),
        previousDraft: 'Original short draft.',
        gradingDetails: {
          rawScore: 72,
          breakdown: [{ criterion: 'Evidence', score: 3, max: 5, reason: 'Add one quote from the text.' }],
        },
        onSubmit: vi.fn(),
        onCancel: vi.fn(),
      }));
    });
    const revRoot = host.querySelector('[data-student-interaction="true"]');
    expect(revRoot.getAttribute('data-reading-theme')).toBe('dark');
    expect(revRoot.querySelector('[data-draft-reading-settings="true"]')).toBeTruthy();
    expect(revRoot.querySelector('[data-draft-listen="true"]')).toBeTruthy();
    expect(revRoot.querySelector('#mastery-new-draft-textarea')?.getAttribute('data-help-key')).toBe('mastery_draft_input');
    await expectZeroAxeViolations(revRoot);
  });

  it('StudentSaveAdventurePanel syncs readingTheme on both sections, preserves exact student_* button keys, and passes axe', async () => {
    installMockReadingSettings('highContrast');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };

    const { StudentSaveAdventurePanel } = window.AlloModules.StudentSaveAdventurePanel;
    mount(React.createElement(StudentSaveAdventurePanel, {
      globalPoints: 20,
      adventureUnlockXp: 50,
      hasSaveableWork: false,
      t: (k) => k,
    }));

    const sections = Array.from(host.querySelectorAll('section[data-student-save-adventure="true"]'));
    expect(sections).toHaveLength(2);
    expect(sections[0].getAttribute('data-reading-theme')).toBe('highContrast');
    expect(sections[1].getAttribute('data-reading-theme')).toBe('highContrast');
    expect(host.querySelector('[data-student-save-reading-settings="true"]')).toBeTruthy();

    // Critical contract: section button[data-help-key^="student_"] stays strictly 3 buttons
    const studentBtnKeys = Array.from(host.querySelectorAll('section button[data-help-key^="student_"]'))
      .map((b) => b.getAttribute('data-help-key'));
    expect(studentBtnKeys).toEqual(['student_load_file', 'student_save_work', 'student_submit_work']);

    const listenBtn = host.querySelector('[data-student-save-listen="true"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);
    await expectZeroAxeViolations(host);
  });

  it('LiveAacBoardDialog puts readingTheme on .allo-docsuite card, exposes Aa + Speak/Stop toggle, and passes axe', async () => {
    installMockReadingSettings('highContrast');
    const { LiveAac } = window.AlloModules;
    const payload = LiveAac.buildLive({
      type: 'board',
      title: 'Core Board',
      cols: 2,
      words: [
        { id: 'w1', label: 'More', category: 'other' },
        { id: 'w2', label: 'Help', category: 'verb' },
      ],
    });
    const onSpeak = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { stop: stopSpy };

    mount(React.createElement(LiveAac.LiveAacBoardDialog, {
      payload,
      onDismiss: vi.fn(),
      onSpeak,
      t: (k, fb) => fb || k,
    }));

    const backdrop = host.querySelector('[data-live-aac="true"][role="dialog"]');
    const card = host.querySelector('[data-help-key="live_aac_board"]');
    expect(backdrop.getAttribute('data-reading-theme')).toBeNull();
    expect(card.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(card.querySelector('[data-live-aac-reading-settings="true"]')).toBeTruthy();

    await act(async () => { card.querySelector('button[data-aac-cell="true"]').click(); });
    const speakBtn = Array.from(card.querySelectorAll('button')).find((b) => b.textContent.includes('Speak sentence'));
    expect(speakBtn).toBeTruthy();
    await act(async () => { speakBtn.click(); });
    expect(speakBtn.getAttribute('aria-pressed')).toBe('true');
    expect(speakBtn.textContent).toContain('Stop');
    await act(async () => { speakBtn.click(); });
    expect(stopSpy).toHaveBeenCalled();
    expect(speakBtn.getAttribute('aria-pressed')).toBe('false');
    await expectZeroAxeViolations(backdrop);
  });

  it('VideoLibraryOverlay syncs readingTheme on dialog, exposes Aa, and passes axe', async () => {
    installMockReadingSettings('warm');
    const { VideoLibraryOverlay } = window.AlloModules.VideoLibrary;
    mount(React.createElement(VideoLibraryOverlay, {
      onClose: vi.fn(),
      t: () => '',
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.getAttribute('data-help-key')).toBe('video_library_modal');
    expect(dialog.querySelector('[data-video-library-reading-settings="true"]')).toBeTruthy();
    await expectZeroAxeViolations(dialog);
  });

  it('PromptDialog syncs readingTheme, exposes Aa + Listen/Stop with w-11 h-11, and passes axe in choice mode', async () => {
    installMockReadingSettings('warm');
    const speakSpy = vi.fn(() => new Promise(() => {}));
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic': '1' }, s);

    const { PromptDialog } = window.AlloModules.PromptDialog;
    mount(React.createElement(PromptDialog, {
      promptDialog: {
        title: 'Choose a Source',
        message: 'Pick which text to use for this glossary.',
        choices: [
          { value: 'orig', label: 'Original Text', description: 'Keep the full original passage.' },
          { value: 'simp', label: 'Adapted Text', description: 'Use the simplified reading level.' },
        ],
        onSubmit: vi.fn(),
        onCancel: vi.fn(),
      },
      setPromptDialog: vi.fn(),
      t: () => '',
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.querySelector('[data-prompt-dialog-reading-settings="true"]')).toBeTruthy();
    expect(dialog.querySelector('#alloflow-prompt-description [data-bionic="1"]')).toBeTruthy();

    const listenBtn = dialog.querySelector('[data-prompt-dialog-listen="true"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { listenBtn.click(); });
    expect(stopSpy).toHaveBeenCalledTimes(1);
    await expectZeroAxeViolations(dialog);
  });

  it('SpotlightTourView syncs readingTheme, exposes data-help-ignore Aa, upgrades Guided Tour button to min-h-11, and passes axe', async () => {
    installMockReadingSettings('warm');
    window.__alloUseBionic = () => true;
    window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic': '1' }, s);

    const SpotlightTourView = window.AlloModules.SpotlightTourView;
    mount(React.createElement(SpotlightTourView, {
      t: (k, opts) => (opts && opts.defaultValue) || k,
      tourRect: { top: 80, left: 80, right: 200, bottom: 120, width: 120, height: 40 },
      spotlightMessage: { title: 'Quick Tip', text: 'Use **Reading Settings** to adjust font and spacing.' },
      setIsSpotlightMode: vi.fn(),
      setSpotlightMessage: vi.fn(),
      onOpenInTour: vi.fn(),
    }));

    const panel = host.querySelector('#spotlight-message-panel');
    expect(panel.getAttribute('data-reading-theme')).toBe('warm');
    const rsBtn = panel.querySelector('[data-spotlight-reading-settings="true"]');
    expect(rsBtn).toBeTruthy();
    expect(rsBtn.getAttribute('data-help-ignore')).toBe('true');

    const openTourBtn = panel.querySelector('[data-spotlight-open-tour="true"]');
    expect(openTourBtn.className).toContain('min-h-11');
    expect(panel.querySelector('#spotlight-message-body [data-bionic="1"]')).toBeTruthy();
    await expectZeroAxeViolations(panel);
  });
});
