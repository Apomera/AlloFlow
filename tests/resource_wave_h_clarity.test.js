// Wave H resource clarity, accessibility, Reading Settings bridge, Bionic Reading,
// Listen/Stop read-aloud, dark/high-contrast/reading-theme parity, FERPA/mic safety,
// SSR safety, and Help Mode regressions across Research Hub, Research Hub Educator,
// Speech Setup / Dictation Source Studio, School Rewards, Communications Studio,
// and Admin / Leadership Hub.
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

const WAVE_H_DELIVERABLES = [
  'research_hub_module.js',
  'research_hub_educator_module.js',
  'speech_setup_module.js',
  'school_rewards_module.js',
  'communications_studio_module.js',
  'admin_hub_module.js',
  'help_strings.js',
];

const WAVE_H_SOURCES = [
  'research_hub_source.jsx',
  'research_hub_educator_source.jsx',
  'speech_setup_source.jsx',
  'school_rewards_source.jsx',
  'communications_studio_source.jsx',
  'admin_hub_source.jsx',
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
    'voice_module.js',
    'research_hub_module.js',
    'research_hub_educator_module.js',
    'speech_setup_module.js',
    'school_rewards_module.js',
    'communications_studio_module.js',
    'admin_hub_module.js',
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

describe('Wave H Resource Clarity, Reading Settings, Privacy/Mic Safety & Help Mode', () => {
  it('1. maintains 4-way mirror parity, 3-host manifest SRI/bytes sync, admin_hub pin, 0 untyped buttons, and 100% Help Mode key coverage', () => {
    const mirrorDirs = presentCopies(['', 'desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/']);
    const hostFiles = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];

    for (const file of WAVE_H_DELIVERABLES) {
      const rootBuf = readFileSync(resolve(process.cwd(), file));
      for (const dir of mirrorDirs.slice(1)) {
        const mBuf = readFileSync(resolve(process.cwd(), dir + file));
        expect(mBuf.equals(rootBuf), `mirror mismatch: ${dir + file}`).toBe(true);
      }
    }

    const adminSha8 = createHash('sha256').update(readFileSync(resolve(process.cwd(), 'admin_hub_module.js'))).digest('hex').slice(0, 8);
    const releaseIds = [];
    for (const h of hostFiles) {
      const src = readFileSync(resolve(process.cwd(), h), 'utf8');
      expect(src, `${h} admin_hub pin`).toContain(`admin_hub_module.js?v=${adminSha8}`);
      const manifest = bdm.readEmbeddedManifest(src);
      releaseIds.push(manifest.releaseId);
      for (const mod of WAVE_H_DELIVERABLES.filter((f) => f.endsWith('_module.js'))) {
        const buf = readFileSync(resolve(process.cwd(), mod));
        const sri = 'sha384-' + createHash('sha384').update(buf).digest('base64');
        expect(manifest.assets[mod], `${h} manifest ${mod}`).toEqual({ bytes: buf.length, integrity: sri });
      }
    }
    expect(new Set(releaseIds).size).toBe(1);

    // Load help_strings.js & verify every static Wave H help key is registered (>20 chars)
    const hsRaw = readFileSync(resolve(process.cwd(), 'help_strings.js'), 'utf8');
    const hsObj = vm.runInNewContext('(' + hsRaw.slice(indexOfOrThrow(hsRaw, '{'), hsRaw.lastIndexOf('}') + 1) + ')');
    for (const srcFile of WAVE_H_SOURCES) {
      const txt = readFileSync(resolve(process.cwd(), srcFile), 'utf8');
      const untyped = txt.match(/<button\b(?![^>]*\btype=)/g) || [];
      expect(untyped, `untyped buttons in ${srcFile}`).toEqual([]);
      for (const m of txt.matchAll(/(?:data-help-key|helpKey)=["']([a-z0-9_]+)["']/g)) {
        const k = m[1];
        expect(typeof hsObj[k], `missing help_strings.js key ${k} (${srcFile})`).toBe('string');
        expect(hsObj[k].length, `short help copy for ${k}`).toBeGreaterThan(20);
      }
    }
  });

  it('2. ResearchHub propagates data-reading-theme on dialog, exposes Aa + privacy-safe Listen, guards Reading Settings Escape, eliminates <12px fonts, and passes axe', async () => {
    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };
    const onClose = vi.fn();

    const rhSrc = readFileSync(resolve(process.cwd(), 'research_hub_source.jsx'), 'utf8');
    expect(rhSrc.match(/fontSize:\s*'(8|9|10|11)px'/g) || []).toEqual([]);

    const ResearchHub = window.AlloModules.ResearchHub;
    await mountNode(React.createElement(ResearchHub, {
      isOpen: true,
      onClose,
      studentCodename: 'SECRET-OWL-99',
      isTeacherMode: true,
      t: (k) => (k === 'common.close' ? 'Close' : ''),
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const aaBtn = dialog.querySelector('[data-research-hub-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    expect(aaBtn.style.minHeight).toBe('44px');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    // Listen button must never speak studentCodename
    const listenBtn = dialog.querySelector('[data-research-hub-listen="true"]');
    expect(listenBtn).not.toBeNull();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET-OWL-99');

    // Escape inside Reading Settings drawer must NOT close ResearchHub
    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    // Bionic spans present on prose
    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('3. ResearchHubEducator propagates data-reading-theme, uses plain teacher-friendly copy, adds storage progressbar ARIA, keeps every button typed, and passes axe', async () => {
    installMockReadingSettings('dark');
    const rheSrc = readFileSync(resolve(process.cwd(), 'research_hub_educator_source.jsx'), 'utf8');
    expect(rheSrc.match(/fontSize:\s*'(8|9|10|11)px'/g) || []).toEqual([]);
    for (const leaked of ['modelSnapshots[] is empty', 'buildLog[] is empty', 'criteriaWeightLog flag:', 'predictionVsRealityRadio set to', 'qualifierRevisionLog is THE', 'qFormatRejected count:', 'authorshipLog:', 'Compare students by aiCallCount']) {
      expect(rheSrc).not.toContain(leaked);
    }

    const edView = window.ResearchHub && window.ResearchHub.getEducatorView ? window.ResearchHub.getEducatorView() : null;
    expect(edView).not.toBeNull();
    const journal = {
      questionTitle: 'How does shade affect seedling height?',
      activeLane: 'scientific',
      activeMethodPack: 'empirical',
      loopBacks: [{ whyChipId: 'evidence_gap', returnedToOrigin: true }],
      modelSnapshots: [],
      sources: [],
      capturedArtifacts: [],
      aiHistory: [],
    };
    await mountNode(edView.render({ t: () => '', journal, onExit: vi.fn(), primitives: {}, constants: {} }));

    const edRoot = host.querySelector('[data-research-hub-educator="true"]');
    expect(edRoot).not.toBeNull();
    expect(edRoot.getAttribute('data-reading-theme')).toBe('dark');
    expect(edRoot.querySelectorAll('button').length).toBeGreaterThanOrEqual(2);
    expect([...edRoot.querySelectorAll('button')].every((b) => b.getAttribute('type') === 'button')).toBe(true);
    expect(edRoot.querySelector('[data-educator-copy-summary="true"]')).not.toBeNull();
    const bar = edRoot.querySelector('[data-educator-storage-health="true"]');
    if (bar) {
      expect(bar.getAttribute('role')).toBe('progressbar');
      expect(bar.getAttribute('aria-valuemin')).toBe('0');
      expect(bar.getAttribute('aria-valuemax')).toBe('100');
    }
    expect(edRoot.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(edRoot)).toEqual([]);
  });

  it('4. SpeechSetup loads SSR-safe in bare Node VM, layers backdrop below Reading Settings, stops TTS on mic check, guards Reading Settings Escape, and passes axe', async () => {
    // Bare Node VM SSR load
    const code = readFileSync(resolve(process.cwd(), 'speech_setup_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    // Backdrop z-index must sit strictly between LaunchPad (2147483000) and Reading Settings (2147483005)
    const ssSrc = readFileSync(resolve(process.cwd(), 'speech_setup_source.jsx'), 'utf8');
    const zMatch = ssSrc.match(/\.allo-ss-backdrop\{[^}]*z-index:(\d+)/);
    expect(zMatch).not.toBeNull();
    const zVal = Number(zMatch[1]);
    expect(zVal).toBeGreaterThan(2147483000);
    expect(zVal).toBeLessThan(2147483005);

    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };
    const origCheck = window.AlloFlowVoice.startMicrophoneCheck;
    window.AlloFlowVoice.startMicrophoneCheck = vi.fn(() => ({
      cancel: vi.fn(),
      promise: new Promise(() => {}),
    }));

    try {
      const onClose = vi.fn();
      const { SpeechSetupPanel, DictationStudio } = window.AlloModules.SpeechSetup;
      await mountNode(React.createElement(SpeechSetupPanel, { onClose, t: () => '' }));

      const dialog = host.querySelector('[role="dialog"]');
      expect(dialog).not.toBeNull();
      expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
      expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

      const aaBtn = dialog.querySelector('[data-speech-setup-reading-settings="true"]');
      expect(aaBtn).not.toBeNull();
      await act(async () => { aaBtn.click(); });
      expect(openSpy).toHaveBeenCalledTimes(1);

      // Start Listen, then click Start test -> TTS MUST stop immediately before mic opens
      const listenBtn = dialog.querySelector('[data-speech-setup-listen="true"]');
      expect(listenBtn).not.toBeNull();
      await act(async () => { listenBtn.click(); });
      expect(speakSpy).toHaveBeenCalledTimes(1);

      const startTestBtn = Array.from(dialog.querySelectorAll('button')).find((b) => /Start test/i.test(b.textContent || ''));
      expect(startTestBtn).toBeDefined();
      await act(async () => { startTestBtn.click(); });
      expect(stopSpy).toHaveBeenCalled();

      // Escape inside Reading Settings drawer must NOT close SpeechSetupPanel
      const { btn } = appendFakeReadingSettingsDrawer();
      await act(async () => {
        btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      });
      expect(onClose).not.toHaveBeenCalled();
      expect(await runAxe(dialog)).toEqual([]);

      // Verify DictationSourceStudio also carries data-reading-theme + min-h-11 summary
      await mountNode(React.createElement(DictationStudio, { value: '', onChange: vi.fn(), t: () => '' }));
      const studio = host.querySelector('[data-testid="dictation-source-studio"]');
      expect(studio.getAttribute('data-reading-theme')).toBe('warm');
      expect(studio.querySelector('summary').className).toContain('min-h-11');
      expect(await runAxe(studio)).toEqual([]);
    } finally {
      window.AlloFlowVoice.startMicrophoneCheck = origCheck;
    }
  });

  it('5. SchoolRewards fixes dark/HC emerald-100 contrast, keeps Manual first ahead of Aa/Listen, never speaks portalUrl, guards Reading Settings Escape, and passes axe', async () => {
    installMockReadingSettings('highContrast');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const { SchoolRewardsPanel, _testing } = window.AlloModules.SchoolRewards;
    expect(_testing.SR_THEME_STYLES).toContain('.theme-dark .sr-root .bg-emerald-100');
    expect(_testing.SR_THEME_STYLES).toContain('.theme-contrast .sr-root .bg-emerald-100');
    expect(_testing.SR_THEME_STYLES).not.toContain('prefers-color-scheme');

    const secretUrl = 'https://script.google.com/macros/s/SECRET_DEPLOY_12345/exec';
    await mountNode(React.createElement(SchoolRewardsPanel, {
      onClose,
      portalUrl: secretUrl,
      initialPath: 'join',
      t: () => '',
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    // First focusable element in header MUST remain Manual (school_rewards_panel.test.js lockstep)
    const firstFocusable = dialog.querySelector('a, button');
    expect(firstFocusable.getAttribute('data-help-key')).toBe('schoolrewards_manual');

    const aaBtn = dialog.querySelector('[data-school-rewards-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-school-rewards-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_DEPLOY_12345');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('6. CommunicationsStudio propagates data-reading-theme, enforces strict FERPA Listen boundary, adds Help Mode keys, guards Reading Settings Escape, and passes axe', async () => {
    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const { CommunicationsStudioPanel } = window.AlloModules.CommunicationsStudio;
    await mountNode(React.createElement(CommunicationsStudioPanel, {
      isOpen: true,
      onClose,
      t: () => '',
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.className).toContain('allo-docsuite');
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.getAttribute('data-help-key')).toBe('comms_panel');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    // Type sensitive teacher note, then press Listen -> MUST NEVER speak entered notes!
    const textarea = dialog.querySelector('textarea');
    expect(textarea).not.toBeNull();
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    await act(async () => {
      nativeSetter.call(textarea, 'PRIVATE_STUDENT_NOTE_XYZ_555');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const listenBtn = dialog.querySelector('[data-comms-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('PRIVATE_STUDENT_NOTE_XYZ_555');

    const aaBtn = dialog.querySelector('[data-comms-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('7. AdminHubPanel propagates data-reading-theme, exposes Aa + privacy-safe Listen, upgrades guide link to 44px, guards Reading Settings Escape, and passes axe', async () => {
    installMockReadingSettings('dark');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const { AdminHubPanel } = window.AlloModules.AdminHub;
    await mountNode(React.createElement(AdminHubPanel, {
      onClose,
      openTool: vi.fn(),
      addToast: vi.fn(),
      t: () => '',
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.className).toContain('allo-docsuite');
    expect(dialog.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const guideLink = dialog.querySelector('[data-help-key="adminhub_guide_link"]');
    expect(guideLink).not.toBeNull();
    expect(guideLink.className).toContain('min-h-11');

    const aaBtn = dialog.querySelector('[data-admin-hub-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-admin-hub-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).toContain('Leadership Hub');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });
});
