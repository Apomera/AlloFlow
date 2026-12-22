// Wave K resource clarity, accessibility, Reading Settings bridge, Bionic Reading,
// strictly privacy-safe & media-safe Listen/Stop read-aloud, dark/high-contrast/reading-theme parity,
// SSR safety, and Help Mode regressions across Assignment Center, Directions Composer,
// Large File Transcription Modal, End Session Preview, Video Reference Player Overlay, and XP Modal.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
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

const WAVE_K_DELIVERABLES = [
  'view_assignment_center_module.js',
  'view_directions_composer_module.js',
  'large_file_module.js',
  'view_end_session_preview_module.js',
  'view_video_ref_player_module.js',
  'view_xp_modal_module.js',
  'help_strings.js',
];

const WAVE_K_SOURCES = [
  'view_assignment_center_source.jsx',
  'view_directions_composer_source.jsx',
  'large_file_source.jsx',
  'view_end_session_preview_source.jsx',
  'view_video_ref_player_source.jsx',
  'view_xp_modal_source.jsx',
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

async function runAxe(el) {
  const res = await axe.run(el, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return res.violations;
}

beforeAll(() => {
  React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
  ReactDOMClient = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  [
    'ui_font_library_module.js',
    'view_assignment_center_module.js',
    'view_directions_composer_module.js',
    'large_file_module.js',
    'view_end_session_preview_module.js',
    'view_video_ref_player_module.js',
    'view_xp_modal_module.js',
  ].forEach((m) => loadAlloModule(m));
  window.__alloUseBionic = () => true;
  window.__alloBionicReact = (s) => React.createElement('span', { 'data-bionic': '1' }, s);
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  document.querySelectorAll('[data-allo-reading-settings]').forEach((el) => el.remove());
  delete window.AlloSpeechPlayer;
  window.__alloMuted = false;
  window._alloGlobalMute = false;
  window._alloGlobalMuted = false;
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '', overflow: '' };
  document.body.style.overflow = '';
  document.body.className = '';
  localStorage.clear();
  sessionStorage.clear();
});

function mountNode(el) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  return act(async () => {
    root.render(el);
    await Promise.resolve();
  });
}

function appendFakeReadingSettingsDrawer() {
  const drawer = document.createElement('div');
  drawer.setAttribute('data-allo-reading-settings', 'true');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Close reading settings';
  drawer.appendChild(btn);
  document.body.appendChild(drawer);
  return { drawer, btn };
}

describe('Wave K Resource Clarity, Reading Settings, Privacy/Media Safety, SSR & Help Mode', () => {
  it('1. maintains 4-way mirror parity, 3-host manifest SRI/bytes sync, bare-VM SSR safety, 0 untyped buttons, and 100% Help Mode key coverage', () => {
    const mirrorDirs = presentCopies(['', 'desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/']);
    const hostFiles = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];

    for (const file of WAVE_K_DELIVERABLES) {
      const rootBuf = readFileSync(resolve(process.cwd(), file));
      for (const dir of mirrorDirs.slice(1)) {
        const mBuf = readFileSync(resolve(process.cwd(), dir + file));
        expect(mBuf.equals(rootBuf), `mirror mismatch: ${dir + file}`).toBe(true);
      }
      if (file.endsWith('_module.js')) {
        const code = rootBuf.toString('utf8');
        expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout }), `SSR bare VM failed for ${file}`).not.toThrow();
      }
    }

    const releaseIds = [];
    for (const h of hostFiles) {
      const src = readFileSync(resolve(process.cwd(), h), 'utf8');
      const manifest = bdm.readEmbeddedManifest(src);
      releaseIds.push(manifest.releaseId);
      for (const mod of WAVE_K_DELIVERABLES.filter((f) => f.endsWith('_module.js'))) {
        const buf = readFileSync(resolve(process.cwd(), mod));
        const sri = 'sha384-' + createHash('sha384').update(buf).digest('base64');
        expect(manifest.assets[mod], `${h} manifest ${mod}`).toEqual({ bytes: buf.length, integrity: sri });
      }
    }
    expect(new Set(releaseIds).size).toBe(1);

    const hsRaw = readFileSync(resolve(process.cwd(), 'help_strings.js'), 'utf8');
    expect((hsRaw.match(/WCAG 2\.1/g) || []).length).toBe(1);
    const hsObj = vm.runInNewContext('(' + hsRaw.slice(indexOfOrThrow(hsRaw, '{'), hsRaw.lastIndexOf('}') + 1) + ')');
    const keyRe = /(?:['"]?data-help-key['"]?|['"]?helpKey['"]?)\s*[:=]\s*["']([a-z0-9_]+)["']/g;
    for (const srcFile of WAVE_K_SOURCES) {
      const txt = readFileSync(resolve(process.cwd(), srcFile), 'utf8');
      const untyped = txt.match(/<button\b(?![^>]*\btype=)/g) || [];
      expect(untyped, `untyped buttons in ${srcFile}`).toEqual([]);
      for (const m of txt.matchAll(keyRe)) {
        const k = m[1];
        expect(typeof hsObj[k], `missing help_strings.js key ${k} (${srcFile})`).toBe('string');
        expect(hsObj[k].length, `short help copy for ${k}`).toBeGreaterThan(20);
      }
    }
  });

  it('2. AssignmentCenterModal sets data-reading-theme on dialog, enforces FERPA Listen boundary, keeps Close first, guards Reading Settings Escape, and passes axe', async () => {
    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const { AssignmentCenterModal } = window.AlloModules.AssignmentCenter;
    await mountNode(React.createElement(AssignmentCenterModal, {
      isOpen: true,
      onClose,
      title: 'SECRET_ASSIGNMENT_UNIT_99',
      rowViews: [{
        id: 'a-1',
        title: 'SECRET_STUDENT_PROMPT_XYZ',
        status: 'active',
        statusLabel: 'Active',
        typeLabel: 'Study Pack',
        canCopyLink: true,
        onCopyLink: () => {},
      }],
      t: (_k, fallback) => fallback || '',
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const firstBtn = dialog.querySelector('button:not([disabled])');
    expect(firstBtn.getAttribute('aria-label')).toMatch(/close/i);

    const aaBtn = dialog.querySelector('[data-assignment-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-assignment-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_ASSIGNMENT_UNIT_99');
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_STUDENT_PROMPT_XYZ');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('3. DirectionsComposerView sets data-reading-theme, enforces FERPA Listen boundary, guards Reading Settings Escape, removes text-[11px], and passes axe', async () => {
    const dirSrc = readFileSync(resolve(process.cwd(), 'view_directions_composer_source.jsx'), 'utf8');
    expect(dirSrc).not.toContain('text-[11px]');

    installMockReadingSettings('dark');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const closeSpy = vi.fn();
    const Icon = () => React.createElement('span', { 'aria-hidden': 'true' });

    const { DirectionsComposerView } = window.AlloModules.DirectionsComposer;
    await mountNode(React.createElement(DirectionsComposerView, {
      ArrowRight: Icon,
      ClipboardList: Icon,
      Sparkles: Icon,
      X: Icon,
      _alloDirectionsGoalResources: [],
      _alloGoalOptionsForResource: () => [],
      _alloStationStyle: () => ({}),
      _mbDirectionsChoiceDraftChoices: [],
      _mbDirectionsChoicePreviewItems: [],
      _mbDirectionsChoiceReady: false,
      _mbDirectionsChoiceStaleCount: 0,
      addDirectionsToPack: vi.fn(),
      deriveDirectionsDraft: vi.fn(),
      directionsDeriving: false,
      generateUUID: () => 'goal-1',
      mbDirectionsDraft: { title: 'SECRET_DIR_TITLE_77', body: 'SECRET_DIR_STEP_88', objectives: [], choiceBoard: { enabled: false, choices: [] } },
      mbDirectionsGoalRes: '',
      mbDirectionsGoalText: '',
      setMbDirectionsDraft: vi.fn(),
      setMbDirectionsGoalRes: vi.fn(),
      setMbDirectionsGoalText: vi.fn(),
      setShowDirectionsChoicePreview: vi.fn(),
      setShowDirectionsComposer: closeSpy,
      showDirectionsChoicePreview: false,
      t: () => '',
    }));

    const dialog = host.querySelector('[data-directions-composer="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const aaBtn = dialog.querySelector('[data-directions-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-directions-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_DIR_TITLE_77');
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_DIR_STEP_88');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(closeSpy).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('4. LargeFileTranscriptionModal sets data-reading-theme, enforces FERPA Listen boundary (no file.name), keeps Close first, guards Reading Settings Escape, and passes axe', async () => {
    installMockReadingSettings('highContrast');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const Modal = window.AlloModules.LargeFileTranscriptionModal;
    await mountNode(React.createElement(Modal, {
      isOpen: true,
      file: { name: 'SECRET_IEP_AUDIO_RECORDING.mp3', size: 32 * 1024 * 1024, type: 'audio/mpeg' },
      onClose,
      onConfirm: vi.fn(),
      progress: 0,
      totalChunks: 0,
      status: '',
      isProcessing: false,
      t: (k) => (k === 'common.close' ? 'Close' : k === 'common.cancel' ? 'Cancel' : ''),
    }));

    const dialog = host.querySelector('[data-large-file-modal="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const firstBtn = dialog.querySelector('button:not([disabled])');
    expect(firstBtn.getAttribute('aria-label')).toMatch(/close/i);

    const aaBtn = dialog.querySelector('[data-large-file-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-large-file-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_IEP_AUDIO_RECORDING');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('5. EndSessionPreview sets data-reading-theme, keeps <summary> first focusable, enforces FERPA Listen boundary, guards Reading Settings Escape, and passes axe', async () => {
    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onKeepOpen = vi.fn();

    const { EndSessionPreview } = window.AlloModules.EndSessionPreview;
    await mountNode(React.createElement(EndSessionPreview, {
      preview: {
        summary: {
          participants: { SECRET_CODENAME_FOX: {}, SECRET_CODENAME_OWL: {} },
          absentCodenames: [],
          unmatchedCodenames: [],
        },
        busy: false,
        followUpBusy: '',
      },
      note: 'SECRET_TEACHER_SESSION_NOTE_123',
      canSaveSummary: true,
      groupNamesById: {},
      copyToClipboard: () => {},
      getConnectedCount: () => 2,
      onNoteChange: () => {},
      onKeepOpen,
      onComplete: () => {},
    }));

    const dialog = host.querySelector('[data-end-session-preview="true"] [role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const firstFocusable = dialog.querySelector('summary, button:not([disabled]), textarea, input');
    expect(firstFocusable.tagName).toBe('SUMMARY');

    const aaBtn = dialog.querySelector('[data-end-session-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-end-session-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_TEACHER_SESSION_NOTE_123');
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_CODENAME_FOX');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onKeepOpen).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('6. VideoRefPlayerOverlay sets data-reading-theme, keeps Close first, coordinates media-safe Listen with <video> pause/play, enforces >=44px speed pills, and passes axe', async () => {
    installMockReadingSettings('dark');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };
    const onClose = vi.fn();

    const { VideoRefPlayerOverlay } = window.AlloModules.VideoRefPlayer;
    await mountNode(React.createElement(VideoRefPlayerOverlay, {
      item: {
        id: 'v1',
        title: 'Lab Safety Demo',
        data: {
          title: 'Lab Safety Demo',
          durationSec: 95,
          hasCaptions: true,
          fileName: 'SECRET_STUDENT_CLIP_404.webm',
          hostedUrl: 'https://example.invalid/SECRET_TOKEN_999.mp4',
        },
      },
      onClose,
      addToast: () => {},
      t: () => '',
    }));

    const dialog = host.querySelector('[data-video-ref-player="true"][role="dialog"]');
    const card = host.querySelector('[data-video-ref-player="true"] .allo-docsuite');
    expect(dialog).not.toBeNull();
    expect(card).not.toBeNull();
    expect(card.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.getAttribute('data-reading-theme')).toBeNull();

    const firstBtn = dialog.querySelector('button:not([disabled])');
    expect(firstBtn.getAttribute('aria-label')).toMatch(/close/i);

    // Load a local video file so <video> and playback speed controls mount for media-coordination checks
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:wave-k-mock-video');
    URL.revokeObjectURL = vi.fn();
    try {
      const fileInput = dialog.querySelector('input[type="file"]');
      expect(fileInput).not.toBeNull();
      const mockFile = new File([new Uint8Array([1, 2, 3, 4])], 'SECRET_STUDENT_CLIP_404.webm', { type: 'video/webm' });
      if (typeof mockFile.arrayBuffer !== 'function') {
        mockFile.arrayBuffer = async () => new Uint8Array([1, 2, 3, 4]).buffer;
      }
      await act(async () => {
        Object.defineProperty(fileInput, 'files', { value: [mockFile], configurable: true });
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise((r) => setTimeout(r, 20));
      });

      const speedButtons = [...dialog.querySelectorAll('button[aria-pressed]')].filter((b) => /×/.test(b.textContent));
      expect(speedButtons.length).toBeGreaterThanOrEqual(4);
      for (const sb of speedButtons) {
        expect(sb.className).toContain('min-w-11');
        expect(sb.className).toContain('min-h-11');
      }

      const aaBtn = dialog.querySelector('[data-video-ref-reading-settings="true"]');
      await act(async () => { aaBtn.click(); });
      expect(openSpy).toHaveBeenCalledTimes(1);

      const videoEl = dialog.querySelector('video');
      expect(videoEl).not.toBeNull();
      const pauseSpy = vi.spyOn(videoEl, 'pause').mockImplementation(() => {});

      const listenBtn = dialog.querySelector('[data-video-ref-listen="true"]');
      await act(async () => { listenBtn.click(); });
      expect(speakSpy).toHaveBeenCalledTimes(1);
      expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_STUDENT_CLIP_404');
      expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_TOKEN_999');
      expect(pauseSpy).toHaveBeenCalled();

      await act(async () => {
        videoEl.dispatchEvent(new Event('play'));
      });
      expect(stopSpy).toHaveBeenCalled();
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('7. XPModal sets data-reading-theme, fixes dark/HC Trophy & shimmer contrast, removes text-[11px], keeps Close first & list last, and passes axe', async () => {
    const xpSrc = readFileSync(resolve(process.cwd(), 'view_xp_modal_source.jsx'), 'utf8');
    expect(xpSrc).not.toContain('text-[11px]');
    expect(xpSrc).not.toContain('bg-white/20');
    expect(xpSrc).toContain('xp-trophy-icon');
    expect(xpSrc).toContain('xp-level-pill');

    installMockReadingSettings('highContrast');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const closeModal = vi.fn();

    const { XPModal } = window.AlloModules.XPModal;
    await mountNode(React.createElement(XPModal, {
      currentLevelXP: 120,
      globalLevel: 3,
      globalPoints: 620,
      globalProgress: 48,
      globalXPNext: 250,
      handleSetShowXPModalToFalse: closeModal,
      pointHistory: [
        { id: '1', activity: 'SECRET_ACTIVITY_TITLE_55', points: 40, timestamp: Date.now() },
      ],
      t: (k) => ({
        'common.close': 'Close level progress',
        'common.progress': 'Level progress',
        'common.xp': 'XP',
        'learner.level': 'Level',
        'student_dashboard.level_abbr': 'LVL',
        'student_dashboard.level_progress': 'Level Progress',
        'student_dashboard.total_xp': 'Total XP',
        'modals.xp_history': 'Recent Activity',
      }[k] || ''),
    }));

    const dialog = host.querySelector('[data-xp-modal="true"] [role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const focusables = [...dialog.querySelectorAll('button:not([disabled]), ul[tabindex="0"]')];
    expect(focusables[0].getAttribute('aria-label')).toMatch(/close/i);
    expect(focusables[focusables.length - 1].tagName).toBe('UL');

    const aaBtn = dialog.querySelector('[data-xp-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-xp-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_ACTIVITY_TITLE_55');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(closeModal).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });
});
