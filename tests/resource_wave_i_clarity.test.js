// Wave I resource clarity, accessibility, Reading Settings bridge, Bionic Reading,
// privacy-safe Listen/Stop read-aloud, dark/high-contrast/reading-theme parity,
// FERPA boundaries, SSR safety, and Help Mode regressions across QuickStart Wizard,
// UDL Walkthrough Studio, Walkthrough Copilot, Seating Chart Studio, Meeting Docs &
// Protocols, and Family Announcements.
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

const WAVE_I_DELIVERABLES = [
  'quickstart_module.js',
  'udl_walkthrough_module.js',
  'walkthrough_copilot_cdn_module.js',
  'seating_chart_module.js',
  'meeting_docs_module.js',
  'family_announcements_module.js',
  'help_strings.js',
];

const WAVE_I_SOURCES = [
  'quickstart_source.jsx',
  'udl_walkthrough_source.jsx',
  'walkthrough_copilot_source.jsx',
  'seating_chart_source.jsx',
  'meeting_docs_source.jsx',
  'family_announcements_source.jsx',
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
  if (!window.AlloLanguageContext) {
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
  }
  [
    'ui_font_library_module.js',
    'quickstart_module.js',
    'udl_walkthrough_module.js',
    'walkthrough_copilot_cdn_module.js',
    'seating_chart_module.js',
    'meeting_docs_module.js',
    'family_announcements_module.js',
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

describe('Wave I Resource Clarity, Reading Settings, Privacy Safety, SSR & Help Mode', () => {
  it('1. maintains 4-way mirror parity, 3-host manifest SRI/bytes sync, content-hash pins + preserved udl_walkthrough pin, 0 untyped buttons, and 100% Help Mode key coverage', () => {
    const mirrorDirs = presentCopies(['', 'desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/']);
    const hostFiles = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];

    for (const file of WAVE_I_DELIVERABLES) {
      const rootBuf = readFileSync(resolve(process.cwd(), file));
      for (const dir of mirrorDirs.slice(1)) {
        const mBuf = readFileSync(resolve(process.cwd(), dir + file));
        expect(mBuf.equals(rootBuf), `mirror mismatch: ${dir + file}`).toBe(true);
      }
    }

    const pinnedMods = [
      'walkthrough_copilot_cdn_module.js',
      'meeting_docs_module.js',
      'family_announcements_module.js',
    ];
    const sha8Map = {};
    for (const mod of pinnedMods) {
      sha8Map[mod] = createHash('sha256').update(readFileSync(resolve(process.cwd(), mod))).digest('hex').slice(0, 8);
    }

    const walkthroughSha8 = createHash('sha256').update(readFileSync(resolve(process.cwd(), 'udl_walkthrough_module.js'))).digest('hex').slice(0, 8);
    const releaseIds = [];
    for (const h of hostFiles) {
      const src = readFileSync(resolve(process.cwd(), h), 'utf8');
      // 2026-12-14: the fixed token uw080307 was retired in e35c2905db (2026-12-03); the module is
      // content-pinned now, as tests/pd_walkthrough_bridge.test.js and core_udl_views_phase8 require.
      expect(src, `${h} udl_walkthrough content pin`).toContain(`udl_walkthrough_module.js?v=${walkthroughSha8}`);
      expect(src, `${h} retired udl_walkthrough token`).not.toContain('udl_walkthrough_module.js?v=uw080307');
      for (const mod of pinnedMods) {
        expect(src, `${h} pin for ${mod}`).toContain(`${mod}?v=${sha8Map[mod]}`);
      }
      const manifest = bdm.readEmbeddedManifest(src);
      releaseIds.push(manifest.releaseId);
      for (const mod of WAVE_I_DELIVERABLES.filter((f) => f.endsWith('_module.js'))) {
        const buf = readFileSync(resolve(process.cwd(), mod));
        const sri = 'sha384-' + createHash('sha384').update(buf).digest('base64');
        expect(manifest.assets[mod], `${h} manifest ${mod}`).toEqual({ bytes: buf.length, integrity: sri });
      }
    }
    expect(new Set(releaseIds).size).toBe(1);

    const hsRaw = readFileSync(resolve(process.cwd(), 'help_strings.js'), 'utf8');
    const hsObj = vm.runInNewContext('(' + hsRaw.slice(indexOfOrThrow(hsRaw, '{'), hsRaw.lastIndexOf('}') + 1) + ')');
    const keyRe = /(?:['"]?data-help-key['"]?|['"]?helpKey['"]?)\s*[:=]\s*["']([a-z0-9_]+)["']/g;
    for (const srcFile of WAVE_I_SOURCES) {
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

  it('2. QuickStartWizard propagates data-reading-theme on inner dialog, exposes Aa + privacy-safe Listen, guards Reading Settings Escape, renders Bionic copy, and passes axe', async () => {
    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy };
    const onClose = vi.fn();

    const Wizard = window.AlloModules.QuickStartWizard;
    await mountNode(React.createElement(Wizard, {
      isOpen: true,
      onClose,
      onComplete: vi.fn(),
      onUpload: vi.fn(),
      onLookupStandards: null,
      onCallGemini: () => Promise.resolve(''),
      onWebSearch: null,
      existingText: 'PRIVATE_LESSON_SOURCE_TOKEN_987',
      t: () => null,
    }));

    const outerDialog = host.querySelector('[role="dialog"]');
    expect(outerDialog).not.toBeNull();
    expect(outerDialog.getAttribute('data-reading-theme')).toBeNull();
    const innerPanel = host.querySelector('[data-help-key="quickstart_panel"]');
    expect(innerPanel).not.toBeNull();
    expect(innerPanel.getAttribute('data-reading-theme')).toBe('warm');

    const aaBtn = host.querySelector('[data-quickstart-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = host.querySelector('[data-quickstart-listen="true"]');
    expect(listenBtn).not.toBeNull();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('PRIVATE_LESSON_SOURCE_TOKEN_987');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(innerPanel.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(outerDialog)).toEqual([]);
  });

  it('3. UdlWalkthroughPanel propagates data-reading-theme, wires aria-describedby, exposes Aa + privacy-safe Listen, guards Reading Settings Escape, upgrades SVG fonts >=12px, and passes axe', async () => {
    installMockReadingSettings('dark');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const udlSrc = readFileSync(resolve(process.cwd(), 'udl_walkthrough_source.jsx'), 'utf8');
    expect(udlSrc.match(/fontSize="(10|11)"/g) || []).toEqual([]);

    const Panel = window.AlloModules.UdlWalkthrough.UdlWalkthroughPanel;
    await mountNode(React.createElement(Panel, { isOpen: true, onClose, t: () => null }));

    const dialog = host.querySelector('[data-udl-walkthrough="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();
    expect(dialog.getAttribute('aria-describedby')).toBe('udlwalk-subtitle');
    expect(dialog.querySelector('#udlwalk-subtitle')).not.toBeNull();

    const aaBtn = dialog.querySelector('[data-udl-walkthrough-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-udl-walkthrough-listen="true"]');
    expect(listenBtn).not.toBeNull();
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

  it('4. WalkthroughCopilotPanel adds allo-docsuite + scoped WCAG CSS + data-reading-theme, exposes Aa + non-aria-pressed Listen, guards Reading Settings Escape, and passes axe', async () => {
    installMockReadingSettings('highContrast');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const Panel = window.AlloModules.WalkthroughCopilot.WalkthroughCopilotPanel;
    await mountNode(React.createElement(Panel, { isOpen: true, onClose, t: () => null }));

    const dialog = host.querySelector('[data-walkthrough-copilot="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.className).toContain('allo-docsuite');
    expect(dialog.getAttribute('data-reading-theme')).toBe('highContrast');
    expect(dialog.getAttribute('data-help-key')).toBe('wcop_panel');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const styleEl = document.getElementById('allo-wcop-a11y-css');
    expect(styleEl).not.toBeNull();
    expect(styleEl.textContent).toContain('forced-colors: active');
    expect(styleEl.textContent).toContain('prefers-reduced-motion: reduce');

    const aaBtn = dialog.querySelector('[data-wcop-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    // Header Listen button deliberately omits aria-pressed so practice scenario buttons remain first aria-pressed
    const listenBtn = dialog.querySelector('[data-wcop-listen="true"]');
    expect(listenBtn).not.toBeNull();
    expect(listenBtn.getAttribute('aria-pressed')).toBeNull();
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

  it('5. SeatingChartPanel is SSR-safe in bare Node VM, fixes SVG board contrast CSS, enforces FERPA Listen boundary, guards Reading Settings Escape, and passes axe', async () => {
    const code = readFileSync(resolve(process.cwd(), 'seating_chart_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const SeatingChart = window.AlloModules.SeatingChart;
    const tpl = SeatingChart._testing.buildTemplate('rows', 2);
    const layout = {
      id: 'layout-wave-i',
      name: 'Room 204',
      seats: tpl.seats,
      furniture: tpl.furniture,
      assignments: { [tpl.seats[0].id]: 'SECRET_STUDENT_ADA' },
    };
    const rosterKey = {
      className: 'Period 2',
      students: { SECRET_STUDENT_ADA: 'g1', SECRET_STUDENT_LIN: 'g1' },
      groups: { g1: { name: 'Blue', color: '#4f46e5' } },
      seating: {
        version: 1,
        activeLayoutId: layout.id,
        solveSeed: 1,
        layouts: { [layout.id]: layout },
        constraints: [],
      },
    };

    await mountNode(React.createElement(SeatingChart.SeatingChartPanel, {
      isOpen: true,
      onClose,
      rosterKey,
      setRosterKey: vi.fn(),
      t: (k) => (k === 'common.close' ? 'Close' : k),
      addToast: vi.fn(),
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();

    const styleEl = document.getElementById('seating-chart-a11y');
    expect(styleEl).not.toBeNull();
    expect(styleEl.textContent).toContain('.seating-board-bar');
    expect(styleEl.textContent).toContain('.seating-front-label');
    expect(styleEl.textContent).not.toContain('*, *::before, *::after');

    const aaBtn = dialog.querySelector('[data-seating-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-seating-listen="true"]');
    expect(listenBtn).not.toBeNull();
    await act(async () => { listenBtn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_STUDENT_ADA');
    expect(speakSpy.mock.calls[0][0]).not.toContain('SECRET_STUDENT_LIN');

    const { btn } = appendFakeReadingSettingsDrawer();
    await act(async () => {
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    expect(dialog.querySelector('[data-bionic="1"]')).not.toBeNull();
    expect(await runAxe(dialog)).toEqual([]);
  });

  it('6. MeetingDocsPanel is SSR-safe in bare Node VM, wires aria-describedby + data-reading-theme, enforces FERPA Listen boundary, guards Reading Settings Escape, and passes axe', async () => {
    const code = readFileSync(resolve(process.cwd(), 'meeting_docs_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    installMockReadingSettings('dark');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const Panel = window.AlloModules.MeetingDocs.MeetingDocsPanel;
    await mountNode(React.createElement(Panel, { isOpen: true, onClose, t: () => null }));

    const dialog = host.querySelector('[data-meeting-docs="true"][role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('dark');
    expect(dialog.parentElement.getAttribute('data-reading-theme')).toBeNull();
    expect(dialog.getAttribute('aria-describedby')).toBe('meetdocs-subtitle');
    expect(dialog.querySelector('#meetdocs-subtitle')).not.toBeNull();

    const aaBtn = dialog.querySelector('[data-meetdocs-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-meetdocs-listen="true"]');
    expect(listenBtn).not.toBeNull();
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

  it('7. FamilyAnnouncementsPanel is SSR-safe in bare Node VM, puts data-reading-theme on dialog (not backdrop), wires aria-describedby, enforces FERPA Listen boundary, guards Reading Settings Escape, and passes axe', async () => {
    const code = readFileSync(resolve(process.cwd(), 'family_announcements_module.js'), 'utf8');
    expect(() => vm.runInNewContext(code, { console, setTimeout, clearTimeout })).not.toThrow();

    installMockReadingSettings('warm');
    const openSpy = vi.fn();
    window.__alloOpenReadingSettings = openSpy;
    const speakSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: vi.fn() };
    const onClose = vi.fn();

    const Panel = window.AlloModules.FamilyAnnouncements.FamilyAnnouncementsPanel;
    await mountNode(React.createElement(Panel, { onClose, t: () => null }));

    const backdrop = host.querySelector('[data-famann-root="true"]');
    expect(backdrop).not.toBeNull();
    expect(backdrop.getAttribute('data-reading-theme')).toBeNull();
    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-reading-theme')).toBe('warm');
    expect(dialog.getAttribute('aria-describedby')).toBe('famann-subtitle');
    expect(dialog.querySelector('#famann-subtitle')).not.toBeNull();

    const aaBtn = dialog.querySelector('[data-famann-reading-settings="true"]');
    expect(aaBtn).not.toBeNull();
    await act(async () => { aaBtn.click(); });
    expect(openSpy).toHaveBeenCalledTimes(1);

    const listenBtn = dialog.querySelector('[data-famann-listen="true"]');
    expect(listenBtn).not.toBeNull();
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
