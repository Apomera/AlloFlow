// The compact header kept Dashboard, Session and Setup but dropped the
// teacher/student switch, so checking the student side meant expanding the
// header first. It now carries the same gated switch, labeled.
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
