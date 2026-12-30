// Wave J resource clarity, accessibility, Reading Settings bridge, Bionic Reading,
// strictly privacy-safe Listen/Stop read-aloud, dark/high-contrast/reading-theme parity,
// SSR safety, and Help Mode regressions across MTSS Triage, SpEd Timelines,
// Disproportionality Analyzer, Brand Profile Editor, Onboarding Coach, and Maine SLD Case Lab.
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

const WAVE_J_DELIVERABLES = [
  'mtss_triage_module.js',
  'sped_timelines_module.js',
  'dispro_analyzer_module.js',
  'brand_profile_editor_module.js',
  'onboarding_coach_module.js',
  'maine_sld_practice_module.js',
  'help_strings.js',
];

const WAVE_J_SOURCES = [
  'mtss_triage_source.jsx',
  'sped_timelines_source.jsx',
  'dispro_analyzer_source.jsx',
  'brand_profile_editor_source.jsx',
  'onboarding_coach_source.jsx',
  'maine_sld_practice_source.jsx',
  'maine_sld_state_workspace_source.jsx',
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
    'brand_profile_module.js',
    'mtss_triage_module.js',
    'sped_timelines_module.js',
    'dispro_analyzer_module.js',
    'brand_profile_editor_module.js',
    'onboarding_coach_module.js',
    'maine_sld_practice_module.js',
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

describe('Wave J Resource Clarity, Reading Settings, Privacy Safety, SSR & Help Mode', () => {
  it('1. maintains 4-way mirror parity, 3-host manifest SRI/bytes sync, content-hash & fixed pins, 0 untyped buttons, and 100% Help Mode key coverage', () => {
    const mirrorDirs = presentCopies(['', 'desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/']);
    const hostFiles = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];

    for (const file of WAVE_J_DELIVERABLES) {
      const rootBuf = readFileSync(resolve(process.cwd(), file));
      for (const dir of mirrorDirs.slice(1)) {
        const mBuf = readFileSync(resolve(process.cwd(), dir + file));
        expect(mBuf.equals(rootBuf), `mirror mismatch: ${dir + file}`).toBe(true);
      }
    }

    const disproSha8 = createHash('sha256').update(readFileSync(resolve(process.cwd(), 'dispro_analyzer_module.js'))).digest('hex').slice(0, 8);
    const msldSha8 = createHash('sha256').update(readFileSync(resolve(process.cwd(), 'maine_sld_practice_module.js'))).digest('hex').slice(0, 8);

    const releaseIds = [];
    for (const h of hostFiles) {
      const src = readFileSync(resolve(process.cwd(), h), 'utf8');
      // 2026-12-14: the mt080301 / st080301 tokens were retired on 2026-12-06 (674ad195a5). fec534c0da
      // (2026-12-07) set the wave-83 token on both loaders in the commit that last changed both modules.
      expect(src, `${h} MTSS fixed pin`).toContain('mtss_triage_module.js?v=20261207_w83');
      expect(src, `${h} SpEd fixed pin`).toContain('sped_timelines_module.js?v=20261207_w83');
      expect(src, `${h} retired MTSS pin`).not.toContain('mtss_triage_module.js?v=mt080301');
      expect(src, `${h} retired SpEd pin`).not.toContain('sped_timelines_module.js?v=st080301');
      expect(src, `${h} Dispro hash pin`).toContain(`dispro_analyzer_module.js?v=${disproSha8}`);
      if (h === 'AlloFlowANTI.txt') {
        expect(src, `${h} Maine SLD hash pin`).toContain(`maine_sld_practice_module.js?v=${msldSha8}`);
      }
      const manifest = bdm.readEmbeddedManifest(src);
      releaseIds.push(manifest.releaseId);
      for (const mod of WAVE_J_DELIVERABLES.filter((f) => f.endsWith('_module.js'))) {
        const buf = readFileSync(resolve(process.cwd(), mod));
        const sri = 'sha384-' + createHash('sha384').update(buf).digest('base64');
        expect(manifest.assets[mod], `${h} manifest ${mod}`).toEqual({ bytes: buf.length, integrity: sri });
      }
    }
    expect(new Set(releaseIds).size).toBe(1);

    const hsRaw = readFileSync(resolve(process.cwd(), 'help_strings.js'), 'utf8');
    const hsObj = vm.runInNewContext('(' + hsRaw.slice(indexOfOrThrow(hsRaw, '{'), hsRaw.lastIndexOf('}') + 1) + ')');
    const keyRe = /(?:['"]?data-help-key['"]?|['"]?helpKey['"]?)\s*[:=]\s*["']([a-z0-9_]+)["']/g;
    for (const srcFile of WAVE_J_SOURCES) {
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

  it('2. MtssTriagePanel loads SSR-safe, sets data-reading-theme on dialog, enforces FERPA Listen boundary, guards Reading Settings Escape, and passes axe', async () => {
    const code = readFileSync(resolve(process.cwd(), 'mtss_triage_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const { MtssTriagePanel } = window.AlloModules.MtssTriage;
    await mountNode(React.createElement(MtssTriagePanel, { onClose, addToast: vi.fn(), t: () => '' }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();
    expect(dialog.getAttribute('aria-describedby')).toBe('mtss-subtitle');

    const paste = dialog.querySelector('#mtss-paste');
    expect(paste).not.toBeNull();
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    await act(async () => {
      nativeSetter.call(paste, 'SECRET_MTSS_S1, 42');
      paste.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const aaBtn = dialog.querySelector('[data-mtss-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-mtss-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_MTSS_S1');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('3. SpedTimelinesPanel loads SSR-safe, sets data-reading-theme + aria-describedby, enforces FERPA Listen boundary, guards Reading Settings Escape, and passes axe', async () => {
    const code = readFileSync(resolve(process.cwd(), 'sped_timelines_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    installMockReadingSettings('dark');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    localStorage.setItem('allo_sped_cases_v1', JSON.stringify([
      { id: 'c1', code: 'SECRET_IEP_99', type: 'initial_eval', provider: 'SECRET_PROVIDER_Z', keyDate: '2026-10-01', dueDate: '2026-12-10' },
    ]));

    const { SpedTimelinesPanel } = window.AlloModules.SpedTimelines;
    await mountNode(React.createElement(SpedTimelinesPanel, { onClose, addToast: vi.fn(), t: () => '' }));

    const dialog = host.querySelector('[data-sped-timelines="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();
    expect(dialog.getAttribute('aria-describedby')).toBe('spedtl-subtitle');

    const aaBtn = dialog.querySelector('[data-spedtl-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-spedtl-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_IEP_99');
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_PROVIDER_Z');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('4. DisproAnalyzerPanel loads SSR-safe, upgrades SVG dark/HC CSS & >=12px fonts, enforces FERPA Listen boundary, guards Reading Settings Escape, and passes axe', async () => {
    const code = readFileSync(resolve(process.cwd(), 'dispro_analyzer_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    const disproSrc = readFileSync(resolve(process.cwd(), 'dispro_analyzer_source.jsx'), 'utf8');
    expect(disproSrc).not.toContain('fill="#898781"');
    expect(disproSrc.match(/fontSize="(9|10|11)"/g) || []).toEqual([]);

    installMockReadingSettings('highContrast');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const { DisproAnalyzerPanel } = window.AlloModules.DisproAnalyzer;
    await mountNode(React.createElement(DisproAnalyzerPanel, { onClose, addToast: vi.fn(), t: () => '' }));

    const dialog = host.querySelector('[data-dispro-analyzer="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();
    expect(dialog.getAttribute('aria-describedby')).toBe('dispro-subtitle');

    const styleEl = document.getElementById('allo-dispro-analyzer-a11y-css');
    expect(styleEl.textContent).toContain('.dispro-svg-label');
    expect(styleEl.textContent).toContain('.theme-contrast');

    const aaBtn = dialog.querySelector('[data-dispro-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-dispro-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('5. BrandProfileEditor propagates data-reading-theme while isolating live brand preview, enforces privacy-safe Listen, guards Reading Settings Escape, and passes axe', async () => {
    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const BrandProfileEditor = window.AlloModules.BrandProfileEditor;
    await mountNode(React.createElement(BrandProfileEditor, { onClose, addToast: vi.fn() }));

    const dialog = host.querySelector('[data-brand-profile-editor="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();
    expect(dialog.getAttribute('aria-describedby')).toBe('brand-settings-subtitle');
    expect(dialog.querySelector('[data-brand-preview="true"]')).not.toBeNull();

    const nameInput = dialog.querySelector('input[aria-label="Profile name"]');
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      nativeSetter.call(nameInput, 'SECRET_DISTRICT_NAME_404');
      nameInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const aaBtn = dialog.querySelector('[data-brand-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-brand-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_DISTRICT_NAME_404');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('6. OnboardingCoach loads SSR-safe, adds dark/HC/reading-theme CSS, exposes Aa + static Listen, guards Reading Settings Escape, upgrades <12px fonts, and passes axe', async () => {
    const code = readFileSync(resolve(process.cwd(), 'onboarding_coach_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    const ocSrc = readFileSync(resolve(process.cwd(), 'onboarding_coach_source.jsx'), 'utf8');
    expect(ocSrc.match(/fontSize:\s*'(10|11)px'/g) || []).toEqual([]);

    installMockReadingSettings('dark');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };

    const { OnboardingCoach } = window.AlloModules.OnboardingCoach;
    await mountNode(React.createElement(OnboardingCoach, {
      t: () => '',
      setRunTour: vi.fn(),
      selectRoleMode: vi.fn(),
    }));

    const launcher = host.querySelector('[data-help-key="onboarding_ask_allobot_button"]');
    expect(launcher).not.toBeNull();
    await act(async () => { launcher.click(); });

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const styleEl = document.getElementById('allo-onboarding-coach-a11y-css');
    expect(styleEl.textContent).toContain('.theme-dark');
    expect(styleEl.textContent).toContain('.theme-contrast');

    const aaBtn = dialog.querySelector('[data-onboarding-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-onboarding-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);

    // Escape inside Reading Settings drawer must NOT close OnboardingCoach dialog
    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('7. MaineSldPracticePanel loads SSR-safe, adds true HC & reading-theme CSS, upgrades <12px fonts, exposes Aa + privacy-safe Listen, guards Reading Settings Escape, and passes axe', async () => {
    const code = readFileSync(resolve(process.cwd(), 'maine_sld_practice_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    const msldSrc = readFileSync(resolve(process.cwd(), 'maine_sld_practice_source.jsx'), 'utf8');
    expect(msldSrc.match(/font-size:11px/g) || []).toEqual([]);

    installMockReadingSettings('highContrast');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const { MaineSldPracticePanel } = window.AlloModules.MaineSldPractice;
    await mountNode(React.createElement(MaineSldPracticePanel, { onClose, t: () => '' }));

    const dialog = host.querySelector('[data-testid="maine-sld-panel"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(dialog.getAttribute('data-help-key')).toBe('maine_sld_panel');

    const styleEl = dialog.querySelector('style');
    expect(styleEl.textContent).toContain('.theme-contrast .msld');
    expect(styleEl.textContent).toContain('[data-reading-theme=highContrast]');

    const aaBtn = dialog.querySelector('[data-msld-reading-settings="true"]');
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-msld-listen="true"]');
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });
});
