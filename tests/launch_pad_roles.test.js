import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const modules = resolve('desktop/web-app/node_modules');
let React, createRoot, act, LaunchPad;
const mounts = [];

beforeAll(() => {
  React = require(resolve(modules, 'react'));
  ({ createRoot } = require(resolve(modules, 'react-dom/client')));
  ({ act } = require(resolve(modules, 'react-dom/test-utils')));
  const { transformSync } = require('@babel/core');
  const code = transformSync(readFileSync('view_launch_pad_source.jsx', 'utf8'), {
    babelrc: false, configFile: false,
    plugins: [['@babel/plugin-transform-react-jsx', { useBuiltIns: false }]],
  }).code;
  LaunchPad = new Function('Unplug', code + '\nreturn LaunchPadView;')(() => null);
  global.IS_REACT_ACT_ENVIRONMENT = true;
});

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  window.React = React;
  window.AlloLanguageContext = React.createContext({ currentUiLanguage: 'English' });
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
});

afterEach(() => {
  for (const { root, host } of mounts.splice(0)) {
    act(() => root.unmount());
    host.remove();
  }
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  localStorage.clear();
});

function mount(overrides = {}) {
  const props = {
    t: key => key, APP_CONFIG: {}, onChooseRole: vi.fn(),
    setHasSelectedMode: vi.fn(), setGuidedMode: vi.fn(), setHasSelectedRole: vi.fn(),
    setShowWizard: vi.fn(), setIsTeacherMode: vi.fn(), setShowLearningHub: vi.fn(),
    setShowEducatorHub: vi.fn(), setPendingRole: vi.fn(), setIsGateOpen: vi.fn(),
    setShowAIBackendModal: vi.fn(), ...overrides,
  };
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  mounts.push({ root, host });
  act(() => root.render(React.createElement(LaunchPad, props)));
  return { host, props, query: selector => host.querySelector(selector) };
}

function click(element) {
  expect(element).not.toBeNull();
  act(() => element.click());
  act(() => vi.advanceTimersByTime(40));
}

function type(input, value) {
  act(() => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('role-first launch pathways', () => {
  it('names every role button and exposes independent learning without entering Student', () => {
    const b = mount();
    const doors = [...b.host.querySelectorAll('.lp-role-grid .lp-card')];
    expect(doors.map(button => b.query('#' + button.getAttribute('aria-labelledby')).textContent))
      .toEqual(['Teacher', 'Student', 'Family', 'Professional tools']);
    for (const button of doors) {
      expect(button.tagName).toBe('BUTTON');
      expect(button.type).toBe('button');
      for (const id of button.getAttribute('aria-describedby').split(' ')) expect(b.query('#' + id)).not.toBeNull();
    }
    expect(b.query('[data-pathway="adult"]').textContent).toBe('Learn independently');
    expect(b.query('.lp-choice-section')).toBeNull();
    expect(b.query('#launch-pad-student-panel')).toBeNull();
    expect(b.props.onChooseRole).not.toHaveBeenCalled();
  });

  it.each([
    [null, 'teacher', 'teacher_full'],
    ['full', 'teacher_full', 'teacher'],
    ['guided', 'teacher', 'teacher_full'],
  ])('uses the explicit teacher preference %s, with the other workspace available', (preference, primary, alternate) => {
    if (preference) localStorage.setItem('alloflow_teacher_workspace', preference);
    const b = mount();
    click(b.query('[data-pathway="teacher"]'));
    click(b.query('.lp-role-cell .lp-role-link'));
    expect(b.props.onChooseRole.mock.calls).toEqual([[primary, {}], [alternate, {}]]);
  });

  it.each([['family', 'family'], ['specialist', 'specialist'], ['adult', 'adult']])('dispatches %s through the host gate', (pathway, role) => {
    const b = mount();
    click(b.query('[data-pathway="' + pathway + '"]'));
    expect(b.props.onChooseRole).toHaveBeenCalledExactlyOnceWith(role, {});
    expect(b.props.setIsTeacherMode).not.toHaveBeenCalled();
  });

  it('joins only an explicit, exactly-five-character code and never silently truncates', () => {
    const b = mount();
    click(b.query('[data-pathway="student"]'));
    const input = b.query('#launch-pad-class-code');
    const join = b.query('button[type="submit"]');
    expect(document.activeElement).toBe(input);
    expect(b.query('[data-pathway="student"]').getAttribute('aria-expanded')).toBe('true');
    for (const invalid of ['ABC1', 'ABC123', 'ABC!1']) {
      type(input, invalid);
      expect(join.disabled).toBe(true);
      act(() => input.closest('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
      act(() => vi.advanceTimersByTime(40));
      expect(b.props.onChooseRole).not.toHaveBeenCalled();
    }
    type(input, ' ab-c12 ');
    expect(join.disabled).toBe(false);
    expect(b.props.onChooseRole).not.toHaveBeenCalled();
    click(join);
    expect(b.props.onChooseRole).toHaveBeenCalledExactlyOnceWith('student_code', { code: 'ABC12' });
  });

  it('keeps class entry visible when the keyboard reduces the viewport without stealing focus', () => {
    const viewport = Object.assign(new EventTarget(), { offsetTop: 20, height: 360 });
    vi.stubGlobal('visualViewport', viewport);
    const b = mount();
    click(b.query('[data-pathway="student"]'));
    const input = b.query('#launch-pad-class-code');
    const pad = b.query('.lp-root');
    type(input, 'AB');
    const rect = vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({ top: 540, bottom: 584 });
    viewport.dispatchEvent(new Event('resize'));
    expect(pad.scrollTop).toBeGreaterThanOrEqual(204);
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('AB');
    const adjusted = pad.scrollTop;
    rect.mockReturnValue({ top: 200, bottom: 244 });
    window.dispatchEvent(new Event('resize'));
    expect(pad.scrollTop).toBe(adjusted);
    b.query('.lp-student-option > button').focus();
    rect.mockReturnValue({ top: 480, bottom: 524 });
    viewport.dispatchEvent(new Event('resize'));
    expect(pad.scrollTop).toBe(adjusted);
    expect(b.props.onChooseRole).not.toHaveBeenCalled();
  });

  it('dismisses Student with Escape and returns focus to its disclosure', () => {
    const b = mount();
    const student = b.query('[data-pathway="student"]');
    click(student);
    act(() => b.query('#launch-pad-class-code').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(b.query('#launch-pad-student-panel')).toBeNull();
    expect(student.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(student);
  });

  it('offers exploration without a class code', () => {
    const b = mount();
    click(b.query('[data-pathway="student"]'));
    click(b.query('.lp-student-option > button'));
    expect(b.props.onChooseRole).toHaveBeenCalledExactlyOnceWith('student_explore', {});
  });

  it('treats the previous role as a hint, never automatic navigation', () => {
    localStorage.setItem('alloflow_last_role', 'parent');
    const b = mount();
    expect(document.activeElement).toBe(b.query('[data-pathway="family"]'));
    expect(b.query('#launch-pad-family-last').textContent).toBe('Last time');
    expect(b.props.onChooseRole).not.toHaveBeenCalled();
    expect(b.query('[data-pathway="teacher"]')).not.toBeNull();
  });

  it('resumes only after an explicit action and identifies the saved workspace', () => {
    const onResumeWorkspace = vi.fn();
    const b = mount({ resumeWorkspace: { role: 'teacher', workspace: 'guided' }, onResumeWorkspace });
    const resume = b.query('.lp-resume');
    // The guided door opens the Lesson Map unless the teacher switched the map off, so that is what Continue is named.
    expect(b.query('#launch-pad-resume-workspace').textContent).toBe('Teacher - Lesson Map');
    expect(document.activeElement).toBe(resume);
    expect(onResumeWorkspace).not.toHaveBeenCalled();
    click(resume);
    expect(onResumeWorkspace).toHaveBeenCalledOnce();
    expect(b.props.onChooseRole).not.toHaveBeenCalled();
  });

  it.each([
    ['guided', 'off', 'Teacher - Guided Mode'],
    ['guided', 'on', 'Teacher - Lesson Map'],
    ['full', 'on', 'Teacher - Full Workspace'],
  ])('names the resume workspace %s with the Lesson Map %s as "%s"', (workspace, lessonMap, label) => {
    localStorage.setItem('alloflow_lesson_map_mode', lessonMap);
    const b = mount({ resumeWorkspace: { role: 'teacher', workspace }, onResumeWorkspace: vi.fn() });
    expect(b.query('#launch-pad-resume-workspace').textContent).toBe(label);
    // Reading the preference to build a label must not change it.
    expect(localStorage.getItem('alloflow_lesson_map_mode')).toBe(lessonMap);
  });

  it.each(['student', 'constructor'])('does not expose unsupported remembered role %s as a resume action', role => {
    const b = mount({ resumeWorkspace: { role }, onResumeWorkspace: vi.fn() });
    expect(b.query('.lp-resume')).toBeNull();
  });

  it('keeps the coach interactive inside the pad while concealing background workspace', () => {
    const b = mount({ companion: React.createElement('button', { id: 'test-coach' }, 'Help') });
    const coach = b.query('#test-coach');
    expect(coach.closest('[data-alloflow-launch-pad]')).not.toBeNull();
    expect(coach.closest('[inert], [aria-hidden="true"]')).toBeNull();
    click(coach);
    expect(b.props.onChooseRole).not.toHaveBeenCalled();
  });

  it('survives unavailable preference storage without starting setup', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage denied'); });
    const b = mount();
    expect(b.query('[data-pathway="teacher"]')).not.toBeNull();
    expect(b.query('.lp-voice-disclosure').open).toBe(false);
    expect(b.query('#launch-pad-language-list')).toBeNull();
    expect(b.props.setShowAIBackendModal).not.toHaveBeenCalled();
    click(b.query('[data-pathway="teacher"]'));
    expect(b.props.onChooseRole).toHaveBeenCalledExactlyOnceWith('teacher', {});
  });

  it('retains the original native workspace choices for older hosts', () => {
    const b = mount({ onChooseRole: undefined });
    expect(b.host.querySelectorAll('.lp-card')).toHaveLength(4);
    expect(b.query('.lp-role-grid')).toBeNull();
    click(b.query('[data-pathway="guided"]'));
    expect(b.props.setHasSelectedMode).toHaveBeenCalledWith(true);
    expect(b.props.setGuidedMode).toHaveBeenCalledWith(true);
  });

  it('offers compact links to Packets and the Lesson Library, opening the catalog in-app when wired', () => {
    for (const opts of [{}, { onChooseRole: undefined }]) {
      const b = mount(opts);
      const nav = b.query('nav.lp-extra-links');
      expect(nav).not.toBeNull();
      const links = [...nav.querySelectorAll('a.lp-extra-link')];
      expect(links.map((a) => [a.textContent, a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('rel')])).toEqual([
        ['Quick practice files', 'https://alloflow.dev/packets.html', '_blank', 'noopener noreferrer'],
        ['Open a saved practice file', 'https://alloflow.dev/packets-open.html', '_blank', 'noopener noreferrer'],
        ['Ready-made lessons', 'https://alloflow.dev/packs', '_blank', 'noopener noreferrer'],
      ]);
      expect(b.host.querySelectorAll('.lp-card')).toHaveLength(4);
    }
    const onOpenCommunityCatalog = vi.fn();
    const wired = mount({ onOpenCommunityCatalog });
    const catalogBtn = wired.query('button.lp-extra-link[data-launch-pad-catalog="true"]');
    expect(catalogBtn).not.toBeNull();
    expect(catalogBtn.textContent).toBe('Ready-made lessons');
    click(catalogBtn);
    expect(onOpenCommunityCatalog).toHaveBeenCalledOnce();
    expect(wired.query('nav.lp-extra-links a[href="https://alloflow.dev/packs"]')).toBeNull();
  });

  it('opens the included practice tools in the bundled desktop app without a trip to the public site', () => {
    vi.stubGlobal('_isDesktopBundledApp', true);
    const bundled = mount({ onOpenCommunityCatalog: vi.fn() });
    const link = bundled.query('nav.lp-extra-links a.lp-extra-link');
    expect(link.getAttribute('href')).toBe('/app/packets.html');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(bundled.query('a[href="/app/packets-open.html"]').target).toBe('_blank');
    expect(bundled.query('.lp-extra-links a[target="_self"]')).toBeNull();
    expect(bundled.query('#launch-pad-practice-hint').textContent).toMatch(/included on this device/);
    expect(bundled.query('[data-launch-pad-catalog="true"]')).not.toBeNull();
    vi.stubGlobal('_isDesktopBundledApp', false);
    expect(mount().query('nav.lp-extra-links a.lp-extra-link').href).toBe('https://alloflow.dev/packets.html');
  });

  it('distinguishes first-use setup from a saved file and keeps class codes out of the links', () => {
    const b = mount();
    click(b.query('[data-pathway="student"]'));
    type(b.query('#launch-pad-class-code'), 'ABC12');
    const help = b.query('#launch-pad-practice-hint');
    expect(help.textContent).toMatch(/Connect the first time.*launcher.*practice file separately/);
    const links = [...b.host.querySelectorAll('[aria-describedby="launch-pad-practice-hint"]')];
    expect(links.map(a => a.href)).toEqual(['https://alloflow.dev/packets.html', 'https://alloflow.dev/packets-open.html']);
    const fallback = b.query('.lp-extra-links a[target="_self"]');
    expect(fallback.href).toBe(links[0].href);
    expect(fallback.rel).toBe('noreferrer');
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    for (const link of links.concat(fallback)) {
      // Intercept the native navigation without allowing JSDOM to leave the test page.
      link.addEventListener('click', e => e.preventDefault(), { once: true });
      click(link);
    }
    expect(open).not.toHaveBeenCalled();
    expect(b.props.onChooseRole).not.toHaveBeenCalled();
    expect(b.query('#launch-pad-class-code').value).toBe('ABC12');
    expect(mount({ _isCanvasEnv: true }).query('.lp-extra-links a[target="_self"]')).toBeNull();
  });

  it('keeps Lesson Map visible and re-enables it on click even after a previous off preference', () => {
    localStorage.setItem('alloflow_teacher_workspace', 'full');
    localStorage.setItem('alloflow_lesson_map_mode', 'off');
    const b = mount();
    const mapLink = b.query('.lp-role-cell .lp-role-link');
    expect(mapLink.textContent).toBe('Open Lesson Map instead');
    click(mapLink);
    expect(localStorage.getItem('alloflow_lesson_map_mode')).toBe('on');
    expect(b.props.onChooseRole).toHaveBeenCalledExactlyOnceWith('teacher', {});
  });
});
