// Compact and expanded headers share the same gated teacher/student switch.
// On phones it belongs in the first row when opening More from either workspace.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const STRINGS = { 'header.view_student': 'Switch to Student View', 'header.view_teacher': 'Switch to Teacher View', 'header.nav_student_view': 'Student view', 'header.nav_teacher_view': 'Teacher view' };
let React, createRoot, act, HeaderBar, root, host;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloRoleContext = React.createContext({});
  window.AlloActiveViewContext = React.createContext({ activeView: 'simplified' });
  window.AlloThemeContext = React.createContext({ theme: 'light', colorOverlay: 'none' });
  loadAlloModule(process.env.ALLO_HEADER_CANDIDATE || 'view_header_module.js');
  ({ HeaderBar } = window.AlloModules.HeaderBar);
});

beforeEach(() => { localStorage.setItem('allo_header_collapsed', 'true'); });
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove(); root = null; host = null;
  localStorage.clear();
});

// HeaderBar takes ~150 props; unnamed callbacks default to no-ops.
function mount(role, extra = {}) {
  const base = { t: key => STRINGS[key] || key, APP_CONFIG: {}, isStudentLinkMode: false, history: [], ...extra };
  const props = new Proxy(base, { get: (o, k) => k in o ? o[k] : (typeof k === 'string' && /^(set|handle|on|toggle|open|close|start|join)/.test(k) ? () => {} : undefined) });
  const Header = () => HeaderBar(props);
  const renderRole = value => act(() => root.render(React.createElement(window.AlloRoleContext.Provider, { value }, React.createElement(Header))));
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  renderRole(role);
  return renderRole;
}
const toggle = () => host.querySelector('[data-compact-view-toggle]');
const expandedControls = { UiLanguageSelector: () => null, GlobalMuteButton: () => null, AnimatedNumber: () => null };

describe('Fast voice in the header', () => {
  const fast = 'af_heart_fast';
  const preview = () => document.querySelector('[data-kokoro-fast-test-voice]');
  const strings = {
    'header.audio_cache_fast_voice': 'Schnelle Stimme',
    'header.audio_cache_ready': 'Bereit',
    'header.voice_preview': 'Vorschau',
    'header.voice_preview_named': 'Vorschau {voice}',
    'voice_engine.preparing': 'Sprach-Engine wird vorbereitet…',
    'voice_engine.downloading_model': 'Sprachmodell wird heruntergeladen'
  };
  const openVoice = (extra = {}) => {
    localStorage.setItem('allo_header_collapsed', 'false');
    vi.stubGlobal('Worker', class {});
    const speak = vi.fn(async () => 'blob:voice-preview');
    const addToast = vi.fn();
    vi.stubGlobal('_kokoroFastTTS', { ready: true, isVoiceReady: id => id === fast, speak });
    const t = (key, params) => (strings[key] || key).replace('{voice}', params?.voice || '');
    mount({ isTeacherMode: true }, {
      ...expandedControls, t, addToast, selectedVoice: fast, showVoiceSettings: true,
      KOKORO_VOICES: [{ id: fast, label: 'Heart' }], voiceVolume: 0.4, voiceSpeed: 1.25, ...extra
    });
    return { speak, addToast };
  };

  afterEach(() => vi.unstubAllGlobals());

  it('asks for a delayed voice list on opening and updates the open picker without downloading a model', () => {
    const promote = vi.fn();
    const load = vi.fn();
    vi.stubGlobal('__alloPromoteModule', promote);
    vi.stubGlobal('__loadKokoroFastTTS', load);
    vi.stubGlobal('AlloModules', { ...window.AlloModules, VoiceConfig: undefined });
    openVoice({ KOKORO_VOICES: [] });
    const options = () => document.querySelectorAll('#header-spoken-output-voice option[value="af_heart_fast"]');
    expect(promote).toHaveBeenCalledWith('VoiceConfig');
    expect(options()).toHaveLength(0);
    window.AlloModules.VoiceConfig = { KOKORO_VOICES: [{ id: fast, label: 'Heart' }] };
    act(() => { window.dispatchEvent(new Event('alloflow:module-registry-changed')); });
    expect(options()).toHaveLength(1);
    expect(load).not.toHaveBeenCalled();
  });

  it('does not pull a deferred voice list into the closed toolbar', () => {
    const promote = vi.fn();
    vi.stubGlobal('__alloPromoteModule', promote);
    openVoice({ KOKORO_VOICES: [], showVoiceSettings: false });
    expect(promote).not.toHaveBeenCalledWith('VoiceConfig');
  });

  it('offers one localized preview and respects global mute', async () => {
    vi.stubGlobal('__alloGlobalMuted', true);
    const { speak, addToast } = openVoice();
    expect(preview()).toBe(document.querySelector('[data-voice-preview="kokoro-fast"]'));
    expect(preview().textContent).toBe('Vorschau');
    expect(preview().getAttribute('aria-label')).toContain('Schnelle Stimme');
    expect(document.querySelector('[data-kokoro-fast-cache-badge]').textContent).toBe('Bereit');
    await act(async () => { preview().click(); });
    expect(speak).not.toHaveBeenCalled();
    expect(addToast).toHaveBeenCalledWith(expect.stringMatching(/unmute/i), 'warning');
  });

  it('explains zero volume without starting a sample', async () => {
    const { speak, addToast } = openVoice({ voiceVolume: 0 });
    await act(async () => { preview().click(); });
    expect(speak).not.toHaveBeenCalled();
    expect(addToast).toHaveBeenCalledWith(expect.stringMatching(/raise the voice volume/i), 'warning');
  });

  it('disables the one preview when spoken output is off', () => {
    localStorage.setItem('alloflow_ai_config', JSON.stringify({ ttsProvider: 'off' }));
    const { speak } = openVoice();
    expect(preview().disabled).toBe(true);
    preview().click();
    expect(speak).not.toHaveBeenCalled();
  });

  it('does not play a different Fast voice if the selected one failed to load', async () => {
    const load = vi.fn(async () => false);
    vi.stubGlobal('__loadKokoroFastTTS', load);
    const { speak, addToast } = openVoice({
      selectedVoice: 'af_wren_fast', KOKORO_VOICES: [{ id: 'af_wren_fast', label: 'Wren' }]
    });
    await act(async () => { preview().click(); });
    expect(load).toHaveBeenCalledExactlyOnceWith(null, 'af_wren_fast');
    expect(speak).not.toHaveBeenCalled();
    expect(addToast).toHaveBeenCalledWith(expect.stringContaining('Wren'), 'error');
    expect(preview().disabled).toBe(false);
  });

  it('uses the selected voice, volume and speed, then stops on mute', async () => {
    const audio = { play: vi.fn(), pause: vi.fn(), removeAttribute: vi.fn() };
    vi.stubGlobal('Audio', class { constructor() { return audio; } });
    const { speak } = openVoice();
    await act(async () => { preview().click(); });
    expect(speak).toHaveBeenCalledWith(expect.stringContaining('AlloFlow'), fast, 1, expect.objectContaining({ signal: expect.anything() }));
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(audio.volume).toBe(0.4);
    expect(audio.playbackRate).toBe(1.25);
    expect(preview().disabled).toBe(true);
    act(() => { window.dispatchEvent(new CustomEvent('alloflow-mute-changed', { detail: { muted: true } })); });
    expect(audio.pause).toHaveBeenCalledTimes(1);
    expect(preview().disabled).toBe(false);
  });

  it('names the progress bar and prevents a second request during preparation', () => {
    vi.stubGlobal('__kokoroFastTTSDownloading', true);
    openVoice({ selectedVoice: 'af_wren_fast', KOKORO_VOICES: [{ id: 'af_wren_fast', label: 'Wren' }] });
    const meter = document.querySelector('[data-kokoro-fast-progress]');
    expect(meter.getAttribute('aria-label')).toBe(strings['voice_engine.downloading_model']);
    expect(meter.hasAttribute('value')).toBe(false);
    expect(document.querySelector('[data-kokoro-fast-cache-badge]').textContent).toBe(strings['voice_engine.preparing']);
    expect(preview().disabled).toBe(true);
  });
});

describe('privacy reminder while starting up', () => {
  it.each(['missing', 'key'])('keeps the appropriate notice visible when labels return %s', mode => {
    const t = key => key.startsWith('header.pii_warning_') && mode === 'missing' ? undefined : STRINGS[key] || key;
    const update = mount({ isTeacherMode: true }, { t });
    const notice = () => host.querySelector('.allo-premium-pii-text').textContent;
    expect(notice()).toMatch(/student names/);
    update({ isParentMode: true });
    expect(notice()).toMatch(/student names/);
    update({ isIndependentMode: true });
    expect(notice()).toMatch(/student names/);
    update({ isTeacherMode: false });
    expect(notice()).toMatch(/your real name/);
  });
});

describe('student status translations', () => {
  it.each([
    ['french_canadian', false], ['hebrew', false],
    ['chin_hakha', true], ['karen', true]
  ])('uses the %s pack for the compact status button and dialog', (slug, homework) => {
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const t = key => key.split('.').reduce((v, k) => v?.[k], pack);
    mount({ isTeacherMode: false, isIndependentMode: false, isParentMode: false }, {
      t, activeSessionCode: homework ? null : 'Q7P3T',
      liveStatus: homework ? { mode: 'homework' } : {
        signals: { current: 'ok', options: [{ id: 'ok', label: '✓' }], send: vi.fn() },
        changeCodename: vi.fn()
      }
    });
    const trigger = host.querySelector('[data-live-status-trigger]');
    expect(trigger.title).toBe(homework ? pack.header.homework_status : pack.header.live_session_status);
    expect(trigger.textContent).toContain(homework ? pack.common.student : pack.header.signal_sent_prefix);
    act(() => trigger.click());
    const title = document.getElementById('header-live-status-title');
    expect(title.textContent).toBe(homework ? pack.header.homework : pack.header.live_session_title);
    if (!homework) {
      const dialog = title.closest('[role="dialog"]');
      expect(dialog.textContent).toContain(pack.header.connection_label);
      expect(dialog.textContent).toContain(pack.header.set_codename);
    }
  });
  it.each(['hebrew', 'french_canadian'])('keeps the expanded %s header and disconnect control localized', slug => {
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const t = (key, args) => key.split('.').reduce((v, k) => v?.[k], pack)?.replace?.('{code}', args?.code);
    const leave = vi.fn();
    localStorage.setItem('allo_header_collapsed', 'false');
    mount({ isTeacherMode: false, isIndependentMode: false, isParentMode: false }, {
      ...expandedControls,
      t, activeSessionCode: 'Q7P3T', sessionData: {}, liveStatus: { leave }
    });
    const header = host.querySelector('header');
    expect(header.getAttribute('aria-label')).toBe(pack.common.main_application_header);
    expect(header.textContent).toContain(pack.header.synced_session_code.replace('{code}', 'Q7P3T'));
    const disconnect = [...header.querySelectorAll('button')].find(el => el.getAttribute('aria-label') === pack.common.disconnect);
    act(() => disconnect.click());
    expect(leave).toHaveBeenCalledOnce();
  });
});

describe('compact header view switch', () => {
  it.each(['Teacher Grading Dashboard', 'Lesson Map', 'Adapted Reading'])('identifies %s when another activity remains mounted', lessonContextLabel => {
    mount({ isTeacherMode: true, isIndependentMode: false, isParentMode: false }, { lessonContextLabel });
    const labels = [...host.querySelectorAll('header .sr-only')].map(el => el.textContent.trim());
    expect(labels).toContain('/ ' + lessonContextLabel);
    expect(labels).not.toContain('/ Simplified');
  });

  it.each([true, false])('reserves a quiet place for the voice control only when the Map requests it (%s)', enabled => {
    mount({ isTeacherMode: true, isIndependentMode: false, isParentMode: false }, {
      ...expandedControls, lessonMapMode: true, lessonMapVoiceSlot: enabled
    });
    const marker = '[data-lesson-map-voice-slot]';
    const slot = host.querySelector('.allo-premium-compact-cluster + ' + marker);
    expect(!!slot).toBe(enabled);
    if (enabled) {
      expect(slot.getAttribute('aria-hidden')).toBe('true');
      expect(slot.tabIndex).toBe(-1);
    }
    vi.useFakeTimers();
    try {
      act(() => host.querySelector('[data-help-key="header_settings_toggle"]').click());
      act(() => vi.advanceTimersByTime(50));
      expect(host.querySelector('header').getAttribute('data-header-expanded')).toBe('true');
      expect(host.querySelector(marker)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it.each([[390, 844, false], [844, 390, false], [1366, 768, true]])('reclaims reading space after a confirmed role switch at %i x %i', (width, height, staysOpen) => {
    const prior = [window.innerWidth, window.innerHeight];
    try {
      window.innerWidth = width;
      window.innerHeight = height;
      localStorage.setItem('allo_header_collapsed', 'false');
      const role = { isTeacherMode: true, isIndependentMode: false, isParentMode: false, setIsTeacherMode: vi.fn() };
      const update = mount(role, expandedControls);
      const trigger = host.querySelector('[data-help-key="header_view_student"]');
      const expanded = () => host.querySelector('header').getAttribute('data-header-expanded') === 'true';
      trigger.focus();
      act(() => trigger.click());
      expect(expanded()).toBe(true);
      update({ ...role, isTeacherMode: false });
      expect(expanded()).toBe(staysOpen);
      expect(localStorage.getItem('allo_header_collapsed')).toBe('false');
      if (!staysOpen) expect(document.activeElement).toBe(host.querySelector('[data-help-key="header_settings_toggle"]'));
    } finally {
      [window.innerWidth, window.innerHeight] = prior;
    }
  });

  it.each([[390, false], [1366, true]])('remembers the handoff across Student Focus at %ipx without changing the saved preference', (width, staysOpen) => {
    const prior = window.innerWidth;
    try {
      window.innerWidth = width;
      localStorage.setItem('allo_header_collapsed', 'false');
      const role = { isTeacherMode: true, isIndependentMode: false, isParentMode: false, setIsTeacherMode: vi.fn() };
      const props = { ...expandedControls, headerSessionRef: React.createRef() };
      const unmountForFocus = () => { act(() => root.unmount()); host.remove(); root = null; };
      const expanded = () => host.querySelector('header').getAttribute('data-header-expanded') === 'true';
      mount(role, props);
      expect(expanded()).toBe(true);
      unmountForFocus();
      mount({ ...role, isTeacherMode: false }, props);
      expect(expanded()).toBe(staysOpen);
      unmountForFocus();
      mount({ ...role, isTeacherMode: false }, props);
      expect(expanded()).toBe(staysOpen);
      expect(localStorage.getItem('allo_header_collapsed')).toBe('false');
      unmountForFocus();
      mount({ ...role, isTeacherMode: false }, { ...props, headerSessionRef: React.createRef() });
      expect(expanded()).toBe(true);
    } finally {
      window.innerWidth = prior;
    }
  });

  it('keeps More open while a phone user is at the access-code prompt, then folds on confirmation', () => {
    const width = window.innerWidth;
    try {
      window.innerWidth = 390;
      localStorage.setItem('allo_header_collapsed', 'false');
      const setIsGateOpen = vi.fn();
      const role = { isTeacherMode: false, isIndependentMode: false, isParentMode: false, setIsTeacherMode: vi.fn() };
      const update = mount(role, { ...expandedControls, APP_CONFIG: { _cfg_validation_key: 'k' }, setIsGateOpen });
      const trigger = host.querySelector('[data-help-key="header_view_teacher"]');
      trigger.focus();
      act(() => trigger.click());
      expect(setIsGateOpen).toHaveBeenCalledWith(true);
      expect(role.setIsTeacherMode).not.toHaveBeenCalled();
      update({ ...role });
      expect(host.querySelector('[data-header-expanded="true"]')).not.toBeNull();
      expect(document.activeElement).toBe(trigger);
      update({ ...role, isTeacherMode: true });
      expect(toggle().textContent).toBe('Student view');
      expect(localStorage.getItem('allo_header_collapsed')).toBe('false');
    } finally {
      window.innerWidth = width;
    }
  });

  it('switches a teacher to student view in one click, labeled', () => {
    const setIsTeacherMode = vi.fn();
    mount({ isTeacherMode: true, isIndependentMode: false, isParentMode: false, setIsTeacherMode });
    expect(host.querySelector('[data-help-key="header_rerun_wizard"]'), 'compact header is mounted').not.toBeNull();
    expect(toggle().title).toBe('Switch to Student View');
    expect(toggle().getAttribute('aria-label')).toBe('Switch to Student View');
    expect(toggle().textContent).toBe('Student view');
    expect(toggle().closest('nav'), 'outside the scrolling nav').toBeNull();
    act(() => toggle().click());
    expect(setIsTeacherMode).toHaveBeenCalledWith(false);
  });

  it('switches back to teacher view without a code when none is configured', () => {
    const setIsTeacherMode = vi.fn();
    mount({ isTeacherMode: false, isIndependentMode: false, isParentMode: false, setIsTeacherMode });
    expect(toggle().textContent).toBe('Teacher view');
    act(() => toggle().click());
    expect(setIsTeacherMode).toHaveBeenCalledWith(true);
  });

  it('asks for the access code before returning to teacher view when one is set', () => {
    const setIsTeacherMode = vi.fn(), setPendingRole = vi.fn(), setIsGateOpen = vi.fn();
    mount({ isTeacherMode: false, isIndependentMode: false, isParentMode: false, setIsTeacherMode }, { APP_CONFIG: { _cfg_validation_key: 'k' }, setPendingRole, setIsGateOpen });
    act(() => toggle().click());
    expect(setIsTeacherMode).not.toHaveBeenCalled();
    expect(setPendingRole).toHaveBeenCalledWith('toggle_view');
    expect(setIsGateOpen).toHaveBeenCalledWith(true);
  });

  it('stays hidden for student links and independent learners, like the expanded header', () => {
    mount({ isTeacherMode: false, isIndependentMode: false, isParentMode: false }, { isStudentLinkMode: true });
    expect(toggle()).toBeNull();
    act(() => root.unmount()); host.remove(); root = null;
    mount({ isTeacherMode: true, isIndependentMode: true, isParentMode: false });
    expect(toggle()).toBeNull();
  });

  it('keeps one switch: the expanded header uses the same gated handler', () => {
    // Both buttons must share one handler for the access-code prompt.
    const src = readFileSync('view_header_source.jsx', 'utf8');
    const expanded = sliceBetween(src, 'id="tour-header-tools"', 'data-help-key={isTeacherMode ? "header_view_student" : "header_view_teacher"}', { file: 'view_header_source.jsx', label: 'expanded view switch' });
    expect(expanded).toContain('{viewModeAvailable && (');
    expect(expanded).toContain('onClick={toggleViewMode}');
    expect(src.split("setPendingRole('toggle_view')").length - 1, 'one gate, not two copies').toBe(1);
  });
});

describe('phone role and workspace routes', () => {
  const more = () => host.querySelector('[data-help-key="header_settings_toggle"]');
  const workspace = () => host.querySelector('[data-header-lesson-map-toggle]');
  const currentRole = () => host.querySelector('[data-header-current-role]');
  const press = button => act(() => { button.focus(); button.click(); });
  const toggleBar = () => {
    press(more());
    act(() => vi.advanceTimersByTime(50));
    expect(document.activeElement).toBe(more());
  };
  const escape = element => act(() => {
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  });
  const checkDestination = (button, label) => {
    expect(button.querySelector('span:not([aria-hidden])').textContent).toBe(label);
    expect(button.getAttribute('aria-label').toLowerCase()).toContain(label.toLowerCase());
  };
  let priorWidth;
  beforeEach(() => {
    priorWidth = window.innerWidth;
    window.innerWidth = 390;
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    window.innerWidth = priorWidth;
  });

  it('does not request a deferred command label while the notebook is empty', () => {
    const t = vi.fn(key => STRINGS[key] || key);
    mount({ isTeacherMode: true }, { ...expandedControls, t, notebookEntryCount: 0, setShowNotebook: vi.fn() });
    toggleBar();
    expect(host.querySelector('[data-help-key="header_open_notebook"]')).toBeNull();
    expect(t.mock.calls.map(([key]) => key)).not.toContain('cmd.open_notebook');
  });

  it('keeps the localized notebook label, count and action when notes are available', () => {
    const setShowNotebook = vi.fn();
    const t = key => key === 'cmd.open_notebook' ? 'Abrir mi cuaderno' : STRINGS[key] || key;
    mount({ isTeacherMode: true }, { ...expandedControls, t, notebookEntryCount: 2, setShowNotebook });
    toggleBar();
    const button = host.querySelector('[data-help-key="header_open_notebook"]');
    expect(button.getAttribute('aria-label')).toBe('Abrir mi cuaderno (2)');
    expect(button.title).toBe(button.getAttribute('aria-label'));
    expect(button.textContent).toContain('Abrir mi cuaderno');
    press(button);
    expect(setShowNotebook).toHaveBeenCalledExactlyOnceWith(true);
  });

  it.each([
    ['spanish_latin_america', true], ['spanish_castilian', false],
    ['arabic', true], ['arabic', false],
  ])('keeps More and the role round trip distinct from workspace navigation in %s (map %s)', (slug, lessonMapMode) => {
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const t = key => key.split('.').reduce((v, k) => v?.[k], pack);
    const role = { isTeacherMode: true, setIsTeacherMode: vi.fn() };
    const onToggleLessonMap = vi.fn(), handleSetActiveViewToDashboard = vi.fn();
    const update = mount(role, {
      ...expandedControls, t, lessonMapMode, onToggleLessonMap, handleSetActiveViewToDashboard
    });
    const destination = lessonMapMode ? pack.lesson_map.rail_full_workspace : pack.lesson_map.title;
    const phoneMore = () => more().querySelector('.allo-compact-phone-label').textContent.trim();
    expect(phoneMore().endsWith(pack.common.more)).toBe(true);
    expect(phoneMore()).not.toContain(pack.lesson_map.workspace_menu);
    expect(currentRole().textContent).toBe(pack.roles.teacher);
    checkDestination(toggle(), pack.header.nav_student_view);
    checkDestination(workspace(), destination);
    expect(host.querySelector('.allo-premium-pii-text').textContent).toBe(pack.header.pii_warning_plain);

    toggleBar();
    expect(host.querySelector('.allo-expanded-pii-chip').textContent).toContain(pack.header.pii_warning_plain);
    checkDestination(workspace(), destination);
    const student = host.querySelector('[data-help-key="header_view_student"]');
    expect(host.querySelector('[data-more-current="tools"] #tour-header-tools button')).toBe(student);
    checkDestination(student, pack.header.nav_student_view);
    press(student);
    expect(role.setIsTeacherMode).toHaveBeenLastCalledWith(false);
    update({ ...role, isTeacherMode: false });
    expect(document.activeElement).toBe(more());
    expect(currentRole().textContent).toBe(pack.roles.student);
    expect(workspace()).toBeNull();

    toggleBar();
    const teacher = host.querySelector('[data-help-key="header_view_teacher"]');
    checkDestination(teacher, pack.header.nav_teacher_view);
    press(teacher);
    expect(role.setIsTeacherMode).toHaveBeenLastCalledWith(true);
    update(role);
    expect(document.activeElement).toBe(more());
    expect(onToggleLessonMap).not.toHaveBeenCalled();
    expect(handleSetActiveViewToDashboard).not.toHaveBeenCalled();
    checkDestination(workspace(), destination);
    press(workspace());
    expect(onToggleLessonMap).toHaveBeenCalledOnce();
    expect(role.setIsTeacherMode).toHaveBeenCalledTimes(2);
  });

  it.each([true, false])('opens on Tools again after Escape from another section (map %s)', lessonMapMode => {
    window.innerWidth = 320;
    mount({ isTeacherMode: true }, { ...expandedControls, lessonMapMode });
    const workspaceAction = lessonMapMode ? 'Switch to Full Workspace' : 'Open Lesson Map';
    expect(workspace().getAttribute('aria-label')).toBe(workspaceAction);
    toggleBar();
    expect(workspace().getAttribute('aria-label')).toBe(workspaceAction);
    const deck = host.querySelector('#allo-expanded-controls');
    deck.scrollTop = 80;
    const language = host.querySelector('[data-more-section="language"]');
    press(language);
    expect(deck.scrollTop).toBe(0);
    expect(language.getAttribute('aria-pressed')).toBe('true');
    escape(language);
    expect(document.activeElement).toBe(more());
    expect(more().getAttribute('aria-expanded')).toBe('false');
    toggleBar();
    const student = host.querySelector('[data-more-current="tools"] [data-help-key="header_view_student"]');
    expect(student).not.toBeNull();
    student.focus();
    escape(student);
    expect(document.activeElement).toBe(more());
  });

  it('does not reopen if Escape arrives during a pending Collapse', () => {
    mount({ isTeacherMode: true }, expandedControls);
    toggleBar();
    press(more());
    escape(document);
    act(() => vi.advanceTimersByTime(50));
    expect(more().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(more());
  });

  it('leaves Escape to a modal while the header is open', () => {
    mount({ isTeacherMode: true }, expandedControls);
    toggleBar();
    const modal = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    document.body.append(modal);
    try {
      escape(more());
      expect(more().getAttribute('aria-expanded')).toBe('true');
    } finally {
      modal.remove();
    }
    escape(more());
    expect(more().getAttribute('aria-expanded')).toBe('false');
  });

  it('shows the active learner role after a family handoff and keeps the adult controls gated', () => {
    const role = { isTeacherMode: true, isParentMode: true, setIsTeacherMode: vi.fn() };
    const setIsGateOpen = vi.fn(), setPendingRole = vi.fn();
    const update = mount(role, {
      ...expandedControls, APP_CONFIG: { _cfg_validation_key: 'k' }, setIsGateOpen, setPendingRole
    });
    expect(host.querySelector('[data-help-key="header_home_behavior_tools"]')).not.toBeNull();
    toggleBar();
    press(host.querySelector('[data-help-key="header_view_student"]'));
    update({ ...role, isTeacherMode: false });
    expect(currentRole().textContent).toBe('Student');
    expect(host.querySelector('[data-help-key="header_home_behavior_tools"]')).toBeNull();
    toggleBar();
    expect(host.querySelector('[data-help-key="header_home_behavior_tools"]')).toBeNull();
    press(host.querySelector('[data-help-key="header_view_teacher"]'));
    expect(setPendingRole).toHaveBeenCalledWith('toggle_view');
    expect(setIsGateOpen).toHaveBeenCalledWith(true);
    expect(role.setIsTeacherMode.mock.calls).toEqual([[false]]);
  });

  it.each([true, false])('keeps role switching unavailable in both layouts (student link %s)', isStudentLinkMode => {
    mount({ isTeacherMode: !isStudentLinkMode, isIndependentMode: !isStudentLinkMode }, {
      ...expandedControls, isStudentLinkMode
    });
    const switches = '[data-help-key="header_view_student"], [data-help-key="header_view_teacher"]';
    expect(host.querySelector(switches)).toBeNull();
    toggleBar();
    expect(host.querySelector(switches)).toBeNull();
    expect(host.querySelector('[data-help-key="header_educator_hub"]')).toBeNull();
    expect(host.querySelector('[data-help-key="header_settings_voice"]')).not.toBeNull();
  });
});
