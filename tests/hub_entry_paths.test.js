import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const dependency = name => require(resolve('desktop/web-app/node_modules', name));
const React = dependency('react');
const { act } = React;
const { createRoot } = dependency('react-dom/client');
let Educator, Learning, host, root;
const find = selector => host.querySelector(selector);
const all = selector => Array.from(host.querySelectorAll(selector));
const visible = () => all('[data-hub-id]:not([hidden])').map(el => el.dataset.hubId);
const shortcutIds = () => all('[data-educator-specialist-shortcut]').map(el => el.dataset.educatorSpecialistShortcut);
const keys = (target, key) => act(() => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
});
const search = text => {
  const input = find('#learning-hub-search, #educator-hub-search');
  act(() => {
    input.focus();
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  return input;
};

function mount(Component, props = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  const noop = () => {};
  const defaults = {
    t: () => '', isTeacherMode: true,
    setShowEducatorHub: vi.fn(), setShowBehaviorLens: vi.fn(), setShowReportWriter: vi.fn(),
    openTextAdaptation: noop, openTeachingWorkspace: noop, openTeacherDashboard: noop,
    openSubmissionInbox: noop, openDirectionsComposer: noop, setBridgeSendOpen: noop,
    setShowLearningHub: vi.fn(), setIsReadingLibraryOpen: vi.fn(), setShowStemLab: vi.fn(),
    setIsOpenGrooveOpen: noop, setStemLabTool: noop, setLabToolData: noop, setIsLinguaPracticeOpen: noop,
    setIsTestPrepHubOpen: noop, setShowLearningWebExplorer: noop, setIsTimelineStudioOpen: noop,
    ...props,
  };
  const render = next => act(() => root.render(React.createElement(Component, { ...defaults, ...next })));
  render({});
  return { render, ...defaults };
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule('view_educator_hub_modal_module.js');
  loadAlloModule('view_learning_hub_modal_module.js');
  Educator = window.AlloModules.EducatorHubModal.EducatorHubModal;
  Learning = window.AlloModules.LearningHubModal.LearningHubModal;
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  host = root = null;
  localStorage.clear();
  sessionStorage.clear();
  delete window.__alloAiUsable;
  delete window.__alloStudentAiDisabled;
  delete window.__alloOfflineOnly;
  delete window.callGemini;
  vi.restoreAllMocks();
});

describe('Professional tools entry', () => {
  it('uses the actual specialist role and retains the same eligible directory for each role', () => {
    localStorage.setItem('alloflow_hub_educator_role', 'specialist');
    const { render } = mount(Educator);
    const staff = visible();
    expect(staff).toHaveLength(31);
    expect(shortcutIds()).toEqual([]);
    render({ userRole: 'specialist' });
    expect(visible()).toEqual(staff);
    expect(shortcutIds()).toEqual(['behavior-lens', 'report-writer']);
    render({ userRole: 'specialist', setShowBehaviorLens: undefined });
    expect(shortcutIds()).toEqual(['report-writer']);
    render({ userRole: 'specialist', setShowReportWriter: null });
    expect(shortcutIds()).toEqual(['behavior-lens']);
    const staffOnly = [
      'text-adaptation', 'rubrics', 'directions', 'teaching-workspace', 'teacher-dashboard', 'gradebook',
      'iep-planning', 'report-writer', 'research-suite', 'professional-development', 'leadership-hub',
      'school-rewards', 'communications-studio', 'family-bridge',
    ];
    const independent = staff.filter(id => !staffOnly.includes(id));
    render({ userRole: 'specialist', isIndependentMode: true });
    expect(visible()).toEqual(independent);
    expect(shortcutIds()).toEqual([]);
    render({ userRole: 'specialist', isParentMode: true });
    expect(visible()).toEqual(independent.filter(id => !['assessment-center', 'dynamic-assessment', 'behavior-lens'].includes(id)));
    expect(shortcutIds()).toEqual([]);
    render({ userRole: 'specialist', isTeacherMode: false });
    expect(find('[role="dialog"]')).toBeNull();
  });

  it.each([['behavior-lens', 'setShowBehaviorLens'], ['report-writer', 'setShowReportWriter']])(
    'launches %s through its real button once even with a saved preference and collapsed category',
    (id, handler) => {
      localStorage.setItem('alloflow_hub_educator_role', 'family');
      localStorage.setItem('alloflow_hub_educator_collapsed', '["teach"]');
      localStorage.setItem('alloflow_hub_educator_favorites', JSON.stringify([id]));
      const props = mount(Educator, { userRole: 'specialist' });
      expect(visible()).not.toContain(id);
      expect(find('.eh-recent')).toBeNull();
      const actual = find('[data-hub-id="' + id + '"] [data-hub-launch]');
      const click = vi.spyOn(actual, 'click');
      const button = find('[data-educator-specialist-shortcut="' + id + '"]');
      expect(button.textContent).toContain(actual.querySelector('.font-bold').textContent);
      act(() => button.click());
      expect(click).toHaveBeenCalledTimes(1);
      expect(props[handler]).toHaveBeenCalledExactlyOnceWith(true);
      expect(props.setShowEducatorHub).toHaveBeenCalledExactlyOnceWith(false);
      expect(JSON.parse(localStorage.getItem('alloflow_hub_educator_recent'))).toEqual([id]);
      expect(JSON.parse(localStorage.getItem('alloflow_hub_educator_usage'))[id]).toBe(1);
    }
  );

  it('keeps a returning specialist’s active routine and shortcuts together', () => {
    const key = 'alloflow_hub_educator_routines_v1_staff';
    const saved = { active: 'lesson', done: { lesson: [true, false, false] }, resume: true };
    sessionStorage.setItem(key, JSON.stringify(saved));
    mount(Educator, { userRole: 'specialist' });
    expect(find('#educator-routines').hidden).toBe(false);
    expect(find('[data-educator-step="0"] input').checked).toBe(true);
    expect(shortcutIds()).toEqual(['behavior-lens', 'report-writer']);
    expect(JSON.parse(sessionStorage.getItem(key))).toEqual(saved);
  });

  it('suspends shortcuts during search and moves focus to the actual matching launcher', () => {
    mount(Educator, { userRole: 'specialist' });
    const input = search('fba');
    expect(visible()).toEqual(['behavior-lens']);
    expect(shortcutIds()).toEqual([]);
    keys(input, 'ArrowDown');
    expect(document.activeElement).toBe(find('[data-hub-id="behavior-lens"] [data-hub-launch]'));
    input.focus();
    keys(input, 'Escape');
    expect(shortcutIds()).toEqual(['behavior-lens', 'report-writer']);
  });
});

describe('Learning Tools entry', () => {
  it('keeps roles and recents out of filtered results and matches saved English names on translated cards', () => {
    window.callGemini = vi.fn();
    localStorage.setItem('alloflow_hub_learning_collapsed', '["core"]');
    localStorage.setItem('alloflow_hub_learning_recent', '["storyforge","poettree","litlab"]');
    localStorage.setItem('alloflow_hub_learning_favorites', '["sel-hub","storyforge"]');
    const { setShowLearningHub, setIsReadingLibraryOpen } = mount(Learning, {
      t: key => key === 'learning_hub.reading_library_title' ? 'Bücherhaus' : '',
    });
    expect(all('[data-hub-quick-id]').map(el => el.dataset.hubQuickId)).toEqual(['sel-hub', 'storyforge']);
    expect(all('[data-hub-recommendation]')).toHaveLength(0);
    expect(visible()).not.toContain('reading-library');
    const input = search('reading library');
    expect(visible()).toEqual(['reading-library']);
    expect(find('[data-hub-quick-id], [data-hub-recommendation]')).toBeNull();
    const launcher = find('[data-hub-id="reading-library"] [data-hub-launch]');
    expect(launcher.textContent).toContain('Bücherhaus');
    keys(input, 'ArrowDown');
    expect(document.activeElement).toBe(launcher);
    input.focus();
    keys(input, 'Enter');
    expect(setIsReadingLibraryOpen).toHaveBeenCalledExactlyOnceWith(true);
    expect(setShowLearningHub).toHaveBeenCalledExactlyOnceWith(false);
    expect(JSON.parse(localStorage.getItem('alloflow_hub_learning_recent'))[0]).toBe('reading-library');
    expect(localStorage.getItem('alloflow_hub_learning_collapsed')).toBe('["core"]');
  });

  it('keeps every favorite and recent item in More options and restores the summary on Escape', () => {
    localStorage.setItem('alloflow_hub_learning_recent', '["storyforge","poettree","litlab"]');
    localStorage.setItem('alloflow_hub_learning_favorites', '["sel-hub","storyforge"]');
    const { setShowLearningHub } = mount(Learning);
    const options = find('[data-hub-more-options]');
    act(() => { options.open = true; options.dispatchEvent(new Event('toggle')); });
    expect(find('[data-hub-quick-id]')).toBeNull();
    const list = options.querySelector('[data-help-key="learning_hub_quick_access"]');
    expect(list.querySelectorAll('[aria-pressed]')).toHaveLength(4);
    const manage = find('[data-help-key="learning_hub_manage_favorites"]');
    act(() => { manage.focus(); manage.click(); });
    expect(options.querySelectorAll('[data-hub-favorite]')).toHaveLength(16);
    keys(manage, 'Escape');
    expect(options.open).toBe(false);
    expect(document.activeElement).toBe(options.querySelector('summary'));
    expect(setShowLearningHub).not.toHaveBeenCalled();
    expect(all('[data-hub-quick-id]')).toHaveLength(2);
  });

  it('uses the same category on mobile and desktop and restores focus after no matches', () => {
    window.__alloAiUsable = () => false;
    mount(Learning, { userRole: 'family' });
    expect(all('[data-hub-recommendation]').map(el => el.dataset.hubRecommendation)).toEqual(['reading-library', 'sel-hub']);
    const picker = find('[data-hub-section-filter-bar] select');
    act(() => { picker.value = 'create'; picker.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(find('[data-hub-section-filter="create"]').getAttribute('aria-pressed')).toBe('true');
    expect(visible()).toEqual(['storyforge', 'litlab', 'poettree', 'open-groove', 'allohaven']);
    expect(find('[data-hub-recommendation]')).toBeNull();
    const input = search('no such tool');
    expect(visible()).toEqual([]);
    keys(input, 'ArrowDown');
    expect(document.activeElement).toBe(input);
    const clear = find('[role="status"] button');
    act(() => { clear.focus(); clear.click(); });
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('');
    expect(picker.value).toBe('all');
    expect(visible()).toHaveLength(10);
  });

  it('keeps teacher and offline messages independent of a saved student recommendation preference', () => {
    localStorage.setItem('alloflow_hub_learning_role', 'student');
    localStorage.setItem('alloflow_hub_learning_recent', '["research-hub"]');
    window.__alloStudentAiDisabled = true;
    const { render } = mount(Learning);
    const note = () => find('[data-hub-ai-hidden-note]')?.textContent;
    expect(note()).toContain('hidden in this session');
    expect(note()).not.toContain('students');
    expect(find('[data-hub-quick-id]')).toBeNull();
    render({ isTeacherMode: false });
    expect(note()).toContain('turned off for students');
    window.__alloOfflineOnly = true;
    act(() => window.dispatchEvent(new Event('alloflow:ai-config-changed')));
    expect(note()).toContain('hidden in this session');
    delete window.__alloStudentAiDisabled;
    delete window.__alloOfflineOnly;
    window.callGemini = vi.fn();
    act(() => window.dispatchEvent(new Event('alloflow:student-ai-config-changed')));
    expect(note()).toBeUndefined();
    expect(visible()).toHaveLength(16);
    expect(find('[data-hub-quick-id="research-hub"]')).toBeTruthy();
    render({ setIsReadingLibraryOpen: undefined });
    expect(visible()).not.toContain('reading-library');
    expect(visible()).toHaveLength(15);
  });
});
