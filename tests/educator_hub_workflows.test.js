import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const dependency = name => require(resolve('desktop/web-app/node_modules', name));
const React = dependency('react');
const { act } = React;
const { createRoot } = dependency('react-dom/client');
const Core = require('../teaching_workspace_core_module.js');
const key = 'alloflow_hub_educator_';
let Hub, host, root;
const find = selector => host.querySelector(selector);
const all = selector => Array.from(host.querySelectorAll(selector));
const visibleIds = () => all('[data-hub-id]:not([hidden])').map(el => el.dataset.hubId);
const click = selector => act(() => {
  const button = find(selector);
  expect(button, selector).toBeTruthy();
  expect(button.closest('[hidden]'), selector + ' should be visible').toBeNull();
  button.click();
});
const search = text => act(() => {
  const input = find('#educator-hub-search');
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, text);
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
});
const press = (key, extra = {}) => act(() => {
  find('#educator-hub-search').dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }));
});
const choose = (selector, value) => act(() => {
  const select = find(selector);
  select.value = value;
  select.dispatchEvent(new window.Event('change', { bubbles: true }));
});

function mount(overrides = {}) {
  const props = {
    showEducatorHub: true, isTeacherMode: true, setShowEducatorHub: vi.fn(),
    openTeacherDashboard: vi.fn(), openTeachingWorkspace: vi.fn(), setBridgeSendOpen: vi.fn(),
    openDirectionsComposer: vi.fn(), openWhiteboard: vi.fn(), setShowClassAnalytics: vi.fn(),
    t: () => '', ...overrides,
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  const render = next => act(() => root.render(React.createElement(Hub, { ...props, ...next })));
  render({});
  return { props, render };
}

function unmount() {
  if (!root) return;
  act(() => root.unmount());
  host.remove();
  root = null;
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule('view_educator_hub_modal_module.js');
  loadAlloModule('allo_commands_module.js');
  Hub = window.AlloModules.EducatorHubModal.EducatorHubModal;
});
afterEach(() => {
  unmount();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
  delete window.AlloSpeechPlayer;
});

describe('Educator Tools in the compiled hub', () => {
  it('finds teacher tasks in natural phrases and matches short acronyms only as words', () => {
    mount();
    for (const [term, expected] of [
      ['make an exit ticket', ['teaching-workspace', 'polls-signups']],
      ['make a worksheet', ['document', 'page-designer']],
      ['make a PDF accessible', ['pdf-accessibility']],
      ['RTI', ['assessment-center']], ['math probe', ['assessment-center']],
      ['fluency probe', ['assessment-center']], ['first then board', ['symbol-studio']],
      ['translate a letter', ['communications-studio']], ['read aloud', ['teaching-workspace', 'reading-supports']],
      ['vocabulary', ['teaching-workspace']], ['lesson notes', ['teaching-workspace']],
      ['seguimiento del progreso', ['assessment-center']], ['جدول مصور', ['symbol-studio']],
      ['جدول مصوّر', ['symbol-studio']],
    ]) {
      search(term);
      expect(visibleIds(), term).toEqual(expected);
    }
    for (const term of ['make an exit ticket', 'boleto de salida', 'بطاقة الخروج']) {
      search(term);
      expect(find('[data-educator-match="check"]'), term).toBeTruthy();
    }
    search('RTI');
    click('[data-help-key="educator_hub_favorites_only"]');
    expect(visibleIds()).toEqual([]);
    expect(find('[data-educator-match]')).toBeNull();
  });

  it('finds the existing Text Adaptation editor only where the host can open it', () => {
    const openTextAdaptation = vi.fn();
    const { props, render } = mount();
    const adaptation = '[data-hub-id="text-adaptation"]';
    expect(find(adaptation)).toBeNull();
    render({ openTextAdaptation });
    for (const term of ['adapt text', 'please simplify the text', 'level text', 'adapt a passage',
      'adaptar un texto', 'simplificar texto', 'تكييف النص', 'تبسيط النَّص']) {
      search(term);
      expect(visibleIds(), term).toEqual(['text-adaptation']);
    }
    expect(openTextAdaptation).not.toHaveBeenCalled();
    choose('[data-hub-section-filter-bar] select', 'teach');
    press('Enter');
    expect(openTextAdaptation).not.toHaveBeenCalled();
    choose('[data-hub-section-filter-bar] select', 'plan');
    click(adaptation + ' [data-hub-favorite]');
    click('[data-help-key="educator_hub_favorites_only"]');
    expect(visibleIds()).toEqual(['text-adaptation']);
    press('Enter');
    expect(openTextAdaptation).toHaveBeenCalledExactlyOnceWith();
    expect(props.setShowEducatorHub).toHaveBeenCalledWith(false);
    for (const unavailable of [{ isParentMode: true }, { isIndependentMode: true }, { openTextAdaptation: null }]) {
      render({ openTextAdaptation, ...unavailable });
      expect(find(adaptation)).toBeNull();
      expect(visibleIds()).not.toContain('text-adaptation');
    }
  });

  it('labels the selected Studio tool and routes explicit tasks without changing a generic launch', () => {
    const openSymbolStudioAt = vi.fn();
    const setIsSymbolStudioOpen = vi.fn();
    const { render } = mount({ openSymbolStudioAt, setIsSymbolStudioOpen });
    for (const [query, tab] of [
      ['make a visual schedule', 'schedule'], ['جدول مصوّر', 'schedule'], ['horario visual', 'schedule'],
      ['first-then board', 'quickboards'], ['primero después', 'quickboards'],
      ['communication board', 'board'], ['crear un tablero de comunicación', 'board'],
    ]) {
      search(query);
      expect(visibleIds(), query).toEqual(['symbol-studio']);
      expect(find('[data-hub-destination]')?.dataset.hubDestination).toBe(tab);
      press('Enter');
      expect(openSymbolStudioAt).toHaveBeenLastCalledWith(tab);
    }
    expect(openSymbolStudioAt).toHaveBeenCalledTimes(7);
    expect(setIsSymbolStudioOpen).not.toHaveBeenCalled();
    search('Symbol Studio');
    expect(find('[data-hub-destination]')).toBeNull();
    press('Enter');
    expect(setIsSymbolStudioOpen).toHaveBeenCalledExactlyOnceWith(true);
    search('first then');
    click('[data-educator-view="routines"]');
    click('[data-educator-routine="visual"]');
    expect(find('[data-routine-launch="symbol-studio"]').textContent).toContain('Sequences');
    click('[data-routine-launch="symbol-studio"]');
    expect(openSymbolStudioAt).toHaveBeenLastCalledWith('schedule');
    click('[data-educator-view="browse"]');
    render({ openSymbolStudioAt: undefined });
    expect(find('[data-hub-destination]')).toBeNull();
    click('[data-hub-id="symbol-studio"] [data-hub-launch]');
    expect(setIsSymbolStudioOpen).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem(key + 'recent')).not.toContain('first then');
  });

  it('starts a blank exit ticket from search without reusing private fields from a hidden routine', () => {
    const { props, render } = mount();
    click('[data-educator-view="routines"]');
    click('[data-educator-routine="check"]');
    find('[data-ticket-topic]').value = 'Hidden topic';
    find('[data-ticket-evidence]').value = 'Hidden private note';
    click('[data-educator-view="browse"]');
    search('make an exit ticket');
    expect(find('[data-hub-destination="exit"]').textContent).toBe('Open a new exit ticket');
    press('Enter');
    expect(props.openTeachingWorkspace).not.toHaveBeenCalled();
    click('[data-hub-id="teaching-workspace"] [data-hub-launch]');
    const starter = props.openTeachingWorkspace.mock.calls[0][0].sequence;
    expect(starter.steps).toHaveLength(3);
    expect(JSON.stringify(starter)).not.toContain('Hidden');
    expect(find('[data-ticket-evidence]').value).toBe('Hidden private note');
    search('Teaching Workspace');
    click('[data-hub-id="teaching-workspace"] [data-hub-launch]');
    expect(props.openTeachingWorkspace).toHaveBeenLastCalledWith();
    render({ isParentMode: true });
    search('exit ticket');
    expect(find('[data-hub-destination="exit"]')).toBeNull();
    expect(find('[data-hub-id="teaching-workspace"]')).toBeNull();
  });

  it('opens the selected set of directions without putting the title in recent tools or progress', () => {
    const { props } = mount({ rehearsalGuides: [{ id: 'a', title: 'Title one' }, { id: 'b', title: 'Title two' }] });
    click('[data-educator-view="routines"]');
    click('[data-educator-routine="lesson"]');
    choose('[data-rehearsal-guide]', 'b');
    click('[data-routine-launch="teaching-workspace"]');
    expect(props.openTeachingWorkspace).toHaveBeenCalledWith({ guideId: 'b', source: 'educator-routine' });
    expect(JSON.stringify([sessionStorage, localStorage])).not.toContain('Title two');
    expect(find('.eh-progress').textContent).toContain('0 of 3');
  });

  it('keeps recents and usage unchanged when the document picker is canceled', () => {
    mount();
    const pick = vi.spyOn(window.HTMLInputElement.prototype, 'click').mockImplementation(function () {
      this.dispatchEvent(new Event('cancel'));
    });
    search('make a PDF accessible');
    press('Enter');
    expect(pick).toHaveBeenCalledOnce();
    expect(localStorage.getItem(key + 'recent')).toBeNull();
    expect(localStorage.getItem(key + 'usage')).toBeNull();
    expect(find('#educator-hub-search').value).toBe('make a PDF accessible');
  });
  it('searches tasks and localized names, reveals collapsed cards and restores the original view', () => {
    localStorage.setItem(key + 'collapsed', '["teach"]');
    const { props } = mount({ t: k => k === 'educator_hub.assessment_center_title' ? 'Évaluation de classe' : '' });
    expect(visibleIds()).not.toContain('assessment-center');
    search('monitoring PROGRESS');
    expect(visibleIds()).toEqual(['assessment-center', 'iep-planning']);
    expect(find('#educator-browse [aria-live="polite"]').textContent).toBe('2 tools available');
    search('curriculum based measurement');
    expect(visibleIds()).toEqual(['assessment-center']);
    expect(find('#educator-browse [aria-live="polite"]').textContent).toBe('1 tool available');
    expect(find('[data-hub-section-toggle="teach"]').hidden).toBe(true);
    search('evaluation classe');
    expect(visibleIds()).toEqual(['assessment-center']);
    press('Enter', { isComposing: true });
    press('Enter', { metaKey: true });
    expect(props.setShowClassAnalytics).not.toHaveBeenCalled();
    press('Enter');
    expect(props.setShowClassAnalytics).toHaveBeenCalledWith(true);
    press('Escape');
    expect(find('#educator-hub-search').value).toBe('');
    expect(visibleIds()).not.toContain('assessment-center');
    expect(JSON.parse(localStorage.getItem(key + 'collapsed'))).toEqual(['teach']);
    search('visual-schedule');
    expect(visibleIds()).toEqual(['symbol-studio']);
    search('report card comments');
    expect(visibleIds()).toEqual(['communications-studio']);
  });

  it('combines category, favorites and search, clearing all filters without losing stars', () => {
    mount({ pdfFixResult: { finalText: 'sample' } });
    click('[data-hub-id="family-bridge"] [data-hub-favorite]');
    click('[data-help-key="educator_hub_favorites_only"]');
    expect(visibleIds()).toEqual(['family-bridge']);
    expect(find('[data-educator-last-audit]').hidden).toBe(true);
    choose('[data-hub-section-filter-bar] select', 'plan');
    search('schedule');
    expect(visibleIds()).toHaveLength(0);
    expect(find('.eh-results').textContent).toContain('No tools match');
    click('.eh-results button');
    expect(visibleIds()).toHaveLength(29);
    expect(document.activeElement).toBe(find('#educator-hub-search'));
    expect(find('[data-educator-last-audit]').hidden).toBe(false);
    expect(find('[data-hub-id="family-bridge"] [data-hub-favorite]').getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem(key + 'recent')).toBe(null);
  });

  it('does not launch a tool for ambiguous or punctuation-only searches, and reads only results', () => {
    const speak = vi.fn();
    const stop = vi.fn();
    window.AlloSpeechPlayer = { speak, stop };
    const { props } = mount();
    search('lesson');
    expect(visibleIds().length).toBeGreaterThan(1);
    press('Enter');
    search('—');
    press('Enter');
    expect(props.setShowEducatorHub).not.toHaveBeenCalled();
    search('progress monitoring');
    click('[data-educator-hub-listen]');
    expect(speak).toHaveBeenCalledWith('Educator Tools. Assessment Center, IEP planning');
    search('picture cards');
    expect(stop).toHaveBeenCalled();
  });

  it('routes family conversations separately from the student send panel in the hub and routine', () => {
    const conversation = vi.fn();
    const { props, render } = mount({ openFamilyConversation: conversation });
    click('[data-hub-id="family-bridge"] [data-hub-launch]');
    expect(conversation).toHaveBeenCalledTimes(1);
    expect(props.setBridgeSendOpen).not.toHaveBeenCalled();
    click('[data-hub-bridge-send]');
    expect(props.setBridgeSendOpen).toHaveBeenCalledExactlyOnceWith(true);
    click('[data-educator-view="routines"]');
    click('[data-educator-routine="family"]');
    click('[data-routine-launch="family-bridge"]');
    expect(conversation).toHaveBeenCalledTimes(2);
    expect(props.setBridgeSendOpen).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(key + 'usage'))).toEqual({ 'family-bridge': 3 });
    render({ isParentMode: true });
    expect(find('[data-hub-bridge-send]')).toBeNull();
    expect(find('[data-routine-launch="family-bridge"]')).toBeNull();
  });

  it('keeps actual launches across parent unmount, ranks local usage and supports independent clearing', () => {
    const open = vi.fn();
    const close = vi.fn(() => root.render(null));
    mount({ setShowEducatorHub: close, setBridgeSendOpen: open });
    click('[data-hub-id="family-bridge"] [data-hub-launch]');
    expect(find('[role="dialog"]')).toBeNull();
    expect(open).toHaveBeenCalledExactlyOnceWith(true);
    expect(JSON.parse(localStorage.getItem(key + 'recent'))).toEqual(['family-bridge']);
    expect(JSON.parse(localStorage.getItem(key + 'usage'))).toEqual({ 'family-bridge': 1 });
    unmount();
    mount();
    click('[data-educator-view="personal"]');
    expect(find('[data-help-key="educator_hub_recommended"]').textContent).toContain('Family Bridge');
    click('[data-hub-clear-recent]');
    expect(localStorage.getItem(key + 'recent')).toBeNull();
    expect(find('[data-help-key="educator_hub_recommended"]').textContent).toContain('Family Bridge');
    click('[data-educator-clear-usage]');
    expect(find('[data-help-key="educator_hub_recommended"]').textContent).not.toContain('Family Bridge');
    expect(localStorage.getItem(key + 'usage')).toBeNull();
  });

  it.each(['es-419', 'ar'])('passes the language of the translated exit ticket through to the lesson (%s)', lang => {
    const before = document.documentElement.lang;
    try {
      document.documentElement.lang = lang;
      const { props } = mount();
      click('[data-educator-view="routines"]');
      click('[data-educator-routine="check"]');
      click('[data-routine-launch="teaching-workspace"]');
      const seq = Core.createTeachingSequence(props.openTeachingWorkspace.mock.calls[0][0].sequence);
      expect(seq.lessonLanguage).toBe(lang);
      expect(Core.buildPublicStagePayload({ sequence: seq, step: seq.steps[0] }).lessonLanguage).toBe(lang);
    } finally { document.documentElement.lang = before; }
  });

  it('opens a fresh, editable Teaching Workspace exit ticket without marking it done or exposing cues to students', () => {
    const { props } = mount();
    click('[data-educator-view="routines"]');
    expect(all('[data-educator-routine]')).toHaveLength(6);
    click('[data-educator-routine="check"]');
    expect(document.activeElement).toBe(find('[data-active-routine] h3'));
    click('[data-routine-launch="teaching-workspace"]');
    expect(props.openTeachingWorkspace).toHaveBeenCalledTimes(1);
    expect(props.setShowEducatorHub).toHaveBeenCalledWith(false);
    const seq = Core.createTeachingSequence(props.openTeachingWorkspace.mock.calls[0][0].sequence);
    expect(seq.steps).toHaveLength(3);
    const paper = new DOMParser().parseFromString(Core.renderFullSequenceWorksheetHtml({ sequence: seq }), 'text/html').body.textContent;
    for (const step of seq.steps) {
      expect(step.publicPrompt).toBeTruthy();
      expect(step.paper.prompt).toBe(step.publicPrompt);
      expect(step.privateCue.lookFor).toBeTruthy();
      expect(step.activity).toMatchObject({ allowPaper: true, allowDigital: true, aiRequired: false });
      expect(step.resourceId).toBe('');
      const stage = Core.buildPublicStagePayload({ sequence: seq, step });
      expect(stage.prompt).toBe(step.publicPrompt);
      expect(paper).toContain(step.publicPrompt);
      for (const cue of [step.privateCue.say, step.privateCue.lookFor, step.privateCue.nextMove]) {
        expect(JSON.stringify(stage)).not.toContain(cue);
        expect(paper).not.toContain(cue);
      }
    }
    expect(find('.eh-progress').textContent).toContain('0 of 3');
    expect(JSON.parse(localStorage.getItem(key + 'usage'))).toEqual({ 'teaching-workspace': 1 });
  });

  it('finds a guided routine by goal and separates a tailored topic from private evidence, progress and copied text', async () => {
    const { props } = mount();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    search('ticket exit');
    expect(visibleIds()).toContain('teaching-workspace');
    expect(visibleIds()).toContain('polls-signups');
    click('[data-educator-match="check"]');
    expect(document.activeElement).toBe(find('[data-active-routine] h3'));
    click('.eh-ticket summary');
    expect(find('.eh-progress span').dir).toBe('auto');
    expect(find('[data-ticket-topic]').dir).toBe('auto');
    expect(find('[data-ticket-evidence]').dir).toBe('auto');
    find('[data-ticket-topic]').value = '  Equivalent fractions  ';
    find('[data-ticket-evidence]').value = 'Look for equal areas across both models';
    click('[data-educator-step="0"] input[type="checkbox"]');
    await act(async () => { find('[data-educator-routine-copy]').click(); });
    expect(writeText).toHaveBeenCalledTimes(1);
    click('[data-routine-launch="teaching-workspace"]');
    const sequence = Core.createTeachingSequence(props.openTeachingWorkspace.mock.calls[0][0].sequence);
    const step = sequence.steps[0];
    expect(sequence.title).toBe('Exit ticket · Equivalent fractions');
    expect(step.privateCue.lookFor).toBe('Look for equal areas across both models');
    const worksheet = Core.renderFullSequenceWorksheetHtml({ sequence });
    const stage = Core.buildPublicStagePayload({ sequence, step });
    expect(stage.prompt).toContain('Equivalent fractions');
    expect(worksheet).toContain('Equivalent fractions');
    expect(worksheet + JSON.stringify(stage)).not.toContain(step.privateCue.lookFor);
    const hubData = JSON.stringify([sessionStorage, localStorage, writeText.mock.calls]);
    expect(hubData).not.toContain('Equivalent fractions');
    expect(hubData).not.toContain(step.privateCue.lookFor);
  });

  it('shows a matching routine when no tool matches without bypassing role or favorite filters', () => {
    const { render } = mount();
    search('understanding reteach');
    expect(visibleIds()).toEqual([]);
    expect(find('[data-educator-match="check"]')).toBeTruthy();
    click('[data-help-key="educator_hub_favorites_only"]');
    expect(find('[data-educator-match]')).toBeNull();
    click('[data-help-key="educator_hub_favorites_only"]');
    press('Enter');
    expect(find('[data-active-routine="check"]')).toBeTruthy();
    render({ isParentMode: true });
    search('exit ticket');
    expect(find('[data-educator-match]')).toBeNull();
    expect(find('[data-ticket-topic]')).toBeNull();
  });

  it('keeps batch progress and cancel visible when document intake starts from a routine', async () => {
    const setPdfBatchQueue = vi.fn();
    const addToast = vi.fn();
    mount({ setPdfBatchQueue, addToast });
    const picker = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
    const reading = vi.fn();
    const abort = vi.fn();
    vi.stubGlobal('FileReader', class {
      readAsDataURL(file) { reading(file.name); }
      abort() { abort(); this.onabort?.(); }
    });
    click('[data-educator-view="routines"]');
    click('[data-educator-routine="access"]');
    click('[data-routine-launch="pdf-accessibility"]');
    const input = picker.mock.instances[0];
    expect(input.type).toBe('file');
    expect(input.multiple).toBe(true);
    let pending;
    await act(async () => {
      pending = input.onchange({ target: { files: ['a.pdf', 'b.pdf'].map(name => new File(['test'], name, { type: 'application/pdf' })) } });
      await Promise.resolve();
    });
    expect(reading).toHaveBeenCalledExactlyOnceWith('a.pdf');
    expect(find('.eh-batch').closest('[hidden]')).toBeNull();
    expect(find('[data-routine-launch="pdf-accessibility"]').disabled).toBe(true);
    click('[data-educator-view="personal"]');
    await act(async () => {
      find('.eh-batch button').click();
      await pending;
    });
    expect(abort).toHaveBeenCalledTimes(1);
    expect(find('.eh-batch')).toBeNull();
    expect(setPdfBatchQueue).not.toHaveBeenCalled();
    expect(addToast).toHaveBeenCalledWith('PDF batch preparation cancelled.', 'info');
  });

  it('resumes each manual checklist after tool use, keeps only fixed IDs and flags and confirms reset', () => {
    const { props } = mount();
    search('do not retain this text');
    click('[data-educator-view="routines"]');
    click('[data-educator-routine="lesson"]');
    click('[data-educator-step="0"] input');
    click('[data-routine-launch="directions"]');
    expect(props.openDirectionsComposer).toHaveBeenCalledTimes(1);
    expect(JSON.parse(sessionStorage.getItem(key + 'routines_v1_staff'))).toEqual({
      active: 'lesson', done: { lesson: [true, false, false] }, resume: true,
    });
    unmount();
    mount();
    expect(find('[data-active-routine="lesson"]')).toBeTruthy();
    expect(find('.eh-progress').textContent).toContain('1 of 3');
    click('[data-educator-routines-back]');
    click('[data-educator-routine="support"]');
    click('[data-educator-step="2"] input');
    click('[data-educator-routines-back]');
    click('[data-educator-routine="lesson"]');
    expect(find('[data-educator-step="0"] input').checked).toBe(true);
    click('[data-educator-reset]');
    expect(find('.eh-progress').textContent).toContain('1 of 3');
    click('[data-educator-reset]');
    expect(find('.eh-progress').textContent).toContain('0 of 3');
    expect(JSON.parse(sessionStorage.getItem(key + 'routines_v1_staff')).done.support[2]).toBe(true);
    click('[data-educator-view="browse"]');
    unmount();
    mount();
    expect(find('#educator-browse').hidden).toBe(false);
  });

  it('changes role while a routine is active without leaking staff actions through any panel', () => {
    const ids = ['teacher-dashboard', 'directions', 'teaching-workspace', 'family-bridge',
      'communications-studio', 'leadership-hub', 'research-suite', 'assessment-center'];
    localStorage.setItem(key + 'favorites', JSON.stringify(ids));
    localStorage.setItem(key + 'recent', JSON.stringify(ids.slice(0, 5)));
    localStorage.setItem(key + 'usage', JSON.stringify({ 'teacher-dashboard': 999 }));
    const { render } = mount();
    click('[data-educator-view="routines"]');
    click('[data-educator-routine="family"]');
    click('[data-educator-step="0"] input');
    render({ isParentMode: true });
    for (const id of ids) expect(find('[data-hub-id="' + id + '"]')).toBeNull();
    expect(find('[data-active-routine]')).toBeNull();
    click('[data-educator-view="personal"]');
    choose('#educator-hub-role', 'leader');
    expect(find('#educator-personal').textContent).not.toMatch(/Teacher Dashboard|Family Bridge|Communications Studio|Leadership Hub|Assessment Center/);
    click('[data-educator-view="routines"]');
    expect(all('[data-educator-routine]').map(el => el.dataset.educatorRoutine)).toEqual(['access', 'visual']);
    render({ isIndependentMode: true });
    expect(find('[data-hub-id="assessment-center"]')).toBeTruthy();
    for (const id of ids.slice(0, -1)) expect(find('[data-hub-id="' + id + '"]')).toBeNull();
    render({ isTeacherMode: false });
    expect(find('[role="dialog"]')).toBeNull();
  });

  it('uses a selectable text fallback when copying is unavailable, without including private context', async () => {
    mount({ pdfFixResult: { finalText: 'do not include this' } });
    search('private query');
    click('[data-educator-view="routines"]');
    click('[data-educator-routine="visual"]');
    click('[data-educator-step="1"] input');
    await act(async () => { find('[data-educator-routine-copy]').click(); });
    const output = find('#educator-routines textarea');
    expect(document.activeElement).toBe(output);
    expect(output.value).toContain('[x] Symbol Studio');
    expect(output.value).not.toMatch(/private query|do not include this/);
    expect(output.selectionEnd).toBe(output.value.length);
    click('[data-educator-step="1"] input');
    expect(find('#educator-routines textarea')).toBeNull();
  });

  it('renders legacy hosts without dead entries and accepts missing or blocked storage', () => {
    localStorage.setItem(key + 'favorites', '{');
    sessionStorage.setItem(key + 'routines_v1_staff', '{"active":"__proto__","done":{"visual":["true",1]}}');
    const legacy = { openTeachingWorkspace: null, openTeacherDashboard: null, openDirectionsComposer: null, setBridgeSendOpen: null };
    mount(legacy);
    expect(visibleIds()).toHaveLength(25);
    click('[data-educator-view="routines"]');
    expect(all('[data-educator-routine]').map(el => el.dataset.educatorRoutine)).toEqual(['access', 'visual', 'support']);
    click('[data-educator-routine="visual"]');
    expect(find('.eh-progress').textContent).toContain('0 of 3');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    click('[data-educator-step="0"] input');
    unmount();
    mount(legacy);
    expect(find('.eh-progress').textContent).toContain('1 of 3');
    vi.restoreAllMocks();
    click('[data-educator-routines-back]');
  });

  it('routes voice through the mounted hub, including translated labels, routines and the same recent-tool tracking', () => {
    const { props } = mount({ t: k => k === 'educator_hub.directions_title' ? 'Instrucciones de clase' : '' });
    const fallback = vi.fn();
    const voice = window.AlloModules.AlloCommands.createEducatorHubDialogAdapter({
      getState: () => ({ isOpen: true, isTeacherOnly: true }), invoke: fallback,
    });
    function speak(phrase) {
      const command = voice.parse(phrase);
      expect(command, phrase).toBeTruthy();
      let answer;
      act(() => { answer = voice.execute(command.commandId, command.params, {}); });
      expect(answer.ok, phrase).toBe(true);
      return answer.narration;
    }
    expect(speak('list tools')).toContain('29 tools');
    expect(speak('what can I say')).toContain('exit ticket');
    expect(voice.help({ appLanguage: 'es' })).toContain('boleto de salida');
    speak('mis herramientas');
    expect(find('#educator-personal').hidden).toBe(false);
    speak('exit ticket');
    expect(find('[data-active-routine="check"]')).toBeTruthy();
    expect(props.openTeachingWorkspace).not.toHaveBeenCalled();
    find('[data-ticket-evidence]').value = 'Private success cue';
    expect(speak('list tools')).not.toContain('Private success cue');
    expect(speak('what can I say')).toContain('open a new exit ticket');
    expect(voice.help({ appLanguage: 'es' })).toContain('nuevo boleto de salida');
    expect(speak('open a new exit ticket')).toBe('Opening a new exit ticket.');
    expect(props.openTeachingWorkspace).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(key + 'recent'))[0]).toBe('teaching-workspace');
    speak('abrir instrucciones de clase');
    expect(props.openDirectionsComposer).toHaveBeenCalledOnce();
    expect(JSON.parse(localStorage.getItem(key + 'recent'))[0]).toBe('directions');
    speak('class analytics');
    expect(props.setShowClassAnalytics).toHaveBeenCalledWith(true);
    expect(fallback).not.toHaveBeenCalled();
  });

  it('rejects a pending voice command after a role change, while another dialog is on top, and after unmount', () => {
    const { props, render } = mount();
    const state = { isOpen: true, isTeacherOnly: true };
    const voice = window.AlloModules.AlloCommands.createEducatorHubDialogAdapter({ getState: () => state, invoke: vi.fn() });
    const command = voice.parse('open teacher dashboard');
    const run = () => voice.execute(command.commandId, command.params, {});
    const dialog = find('#educator-hub-dialog');
    dialog.setAttribute('inert', '');
    expect(run().ok).toBe(false);
    expect(voice.help({})).toEqual([]);
    dialog.removeAttribute('inert');
    state.isTeacherOnly = false;
    expect(run().ok).toBe(false);
    render({ isParentMode: true });
    expect(voice.parse('exit ticket')).toBeNull();
    expect(voice.help({}).join(' ')).not.toContain('exit ticket');
    expect(voice.parse('teaching workspace')).toBeNull();
    expect(run().ok).toBe(false);
    unmount();
    expect(dialog.__alloEducatorTools).toBeUndefined();
    expect(run().ok).toBe(false);
    expect(props.openTeacherDashboard).not.toHaveBeenCalled();
  });

  it('starts fresh for repeated titles, follows the selected guide and never seeds a rehearsal with teacher-only fields', () => {
    const source = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    const from = source.indexOf('  const openTeachingWorkspace = React.useCallback');
    const through = source.indexOf('  const closeTeachingWorkspace =', from);
    expect(from).toBeGreaterThan(0);
    expect(through).toBeGreaterThan(from);
    const guides = [
      { type: 'directions', id: 'first', title: 'الماء', data: { body: 'Draw a delta.', objectives: [] } },
      { type: 'directions', id: 'last', title: 'الماء', data: { body: 'Sketch a leaf or describe one.', objectives: [
        { label: 'Name a source of light.', note: 'Private note' },
      ], teacherAnswer: 'Private answer' } },
      { type: 'teacher-note', id: 'hidden', title: 'Private resource' },
    ];
    let next = 0;
    const deps = {
      React: { useCallback: fn => fn }, window: {}, history: guides, leveledTextLanguage: 'Arabic',
      sourceTopic: '', isTeacherMode: true, activeUnitId: 'all', units: [], t: () => '', addToast: vi.fn(),
      setTeachingLaunch: vi.fn(), setTeachingWorkspaceSequence: vi.fn(), setShowTeachingWorkspace: vi.fn(),
      setShowDirectionsComposer: vi.fn(), setTeachingWorkspaceIntake: vi.fn(),
      getFilteredHistory: () => guides, _alloStudentSafeResources: rows => rows.filter(row => row.type !== 'teacher-note'),
      _alloNormalizeDirectionsData: value => value, getSpeechLangCode: () => 'ar',
      alloStableIdentityId: prefix => prefix + '-' + (++next),
    };
    const open = new Function(...Object.keys(deps), source.slice(from, through) + '\nreturn openTeachingWorkspace;')(...Object.values(deps));
    open();
    open();
    open({ guideId: 'first' });
    open({ guideId: 'missing' });
    const lessons = deps.setTeachingWorkspaceSequence.mock.calls.map(([seed]) => Core.createDirectionsSequence(seed));
    expect(lessons).toHaveLength(3);
    expect(new Set(lessons.map(lesson => lesson.id)).size).toBe(3);
    expect(lessons[0].lessonLanguage).toBe('ar');
    expect(lessons[0].steps[0].publicPrompt).toContain('Sketch a leaf or describe one.');
    expect(lessons[0].steps[0].publicPrompt).toContain('Name a source of light.');
    expect(lessons[2].steps[0].publicPrompt).toBe('Draw a delta.');
    expect(JSON.stringify(deps.setTeachingWorkspaceSequence.mock.calls)).not.toContain('Private');
    expect(deps.addToast).toHaveBeenCalledTimes(1);
  });

  it('returns a selected response to its source step, without sending private cues to the poll or mixing sessions', () => {
    // Exercise the host's actual props with synthetic events. No session,
    // transport or student account is created.
    const src = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    const between = (start, end) => {
      const a = src.indexOf(start);
      const b = src.indexOf(end, a);
      expect(a).toBeGreaterThan(0);
      expect(b).toBeGreaterThan(a);
      return src.slice(a, b);
    };
    let intake = null;
    let preset = null;
    const show = vi.fn();
    const openDefault = vi.fn();
    const callbacks = new Function('activeSessionCode', 'teachingWorkspaceIntake', 'livePollPreset',
      'setTeachingWorkspaceIntake', 'setLivePollPreset', 'setShowTeachingWorkspace', 'openTeachingWorkspace',
      [
        'const teachingWorkspaceSequence = { id: "synthetic-sequence" };',
        'const setShowLivePollingPanel = () => {};',
        between('const currentTeachingIntake =', 'useEffect('),
        'return {',
        between('onLaunchOpenResponse: activeSessionCode', 'onOpenLiveDock: activeSessionCode'),
        between('onSendToTeachingWorkspace: (item)', 'transportKind:'),
        '};',
      ].join('\n'));
    const render = (session = 'one') => callbacks(session, intake, preset,
      val => { intake = val; }, val => { preset = val; }, show, openDefault);
    const step = { stepId: 'exit-why', publicPrompt: 'Explain your model', privateCue: { say: 'Private model note' } };
    render().onLaunchOpenResponse(step);
    expect(preset.prompt).toBe(step.publicPrompt);
    expect(JSON.stringify(preset)).not.toContain('Private model note');
    render().onSendToTeachingWorkspace({ id: 'test-a', text: 'Test response' });
    expect(show).toHaveBeenLastCalledWith(true);
    expect(openDefault).not.toHaveBeenCalled();
    expect(preset).toBeNull();
    expect(intake).toEqual({ session: 'one', stepId: 'exit-why', items: [{ id: 'test-a', text: 'Test response' }] });
    render().onLaunchOpenResponse(step, ['test-a']);
    render().onSendToTeachingWorkspace({ id: 'test-a', text: 'Updated response' });
    expect(intake.items).toEqual([{ id: 'test-a', text: 'Updated response' }]);
    render().onLaunchOpenResponse(step, []);
    expect(intake.items).toEqual([]);
    render().onSendToTeachingWorkspace({ id: 'test-a', text: 'First class only' });
    render().onLaunchOpenResponse(step, ['test-a']);
    render('two').onSendToTeachingWorkspace({ id: 'test-b', text: 'New session' });
    expect(openDefault).toHaveBeenCalledOnce();
    expect(intake).toEqual({ session: 'two', stepId: '', items: [{ id: 'test-b', text: 'New session' }] });
    expect(render(null).onLaunchOpenResponse).toBeNull();
  });

  it('resumes the initiating teacher step on poll cancellation without reopening unrelated polls', () => {
    const source = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    const start = source.indexOf('const closeLivePollAndResume =');
    const end = source.indexOf('\n  };', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const showWorkspace = vi.fn();
    const showPolling = vi.fn();
    const setPreset = vi.fn();
    const cancel = new Function('livePollPreset', 'currentTeachingIntake', 'teachingWorkspaceSequence',
      'setShowTeachingWorkspace', 'setShowLivePollingPanel', 'setLivePollPreset',
      source.slice(start, end + 5) + '\ncloseLivePollAndResume();');
    const workspace = { source: 'teaching-workspace' };
    const other = { source: 'adventure-free-response' };
    const close = (preset, intake) => cancel(preset, intake, {}, showWorkspace, showPolling, setPreset);
    close(workspace, { stepId: 'exit-why' });
    expect(showWorkspace).toHaveBeenCalledWith(true);
    expect(showPolling).toHaveBeenCalledWith(false);
    expect(setPreset.mock.calls[0][0](workspace)).toBeNull();
    close(workspace, null);
    close(other, null);
    expect(showWorkspace).toHaveBeenCalledTimes(1);
    expect(setPreset.mock.calls.at(-1)[0](other)).toBe(other);
    expect(source).toContain('pollReturnRef: activeSessionCode ? teachingPollReturnRef : null');
    expect(source).toMatch(/if \(!currentTeachingIntake \|\| [^\n]+\{\s*teachingPollReturnRef\.current = null;/);
    expect(source).toContain('onClose: closeLivePollAndResume,');
  });

  it('wires the same real openers in the host and its generated copies', () => {
    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx', 'desktop/web-app/src/AlloFlowANTI.txt']) {
      const src = readFileSync(resolve(file), 'utf8');
      const at = src.indexOf('<EducatorHubModal ');
      const mount = src.slice(at, src.indexOf('/>', at));
      expect(mount, file).toContain('openTeachingWorkspace={openTeachingWorkspace}');
      expect(mount, file).toContain('openTextAdaptation={openTextAdaptation}');
      expect(mount, file).toContain('openSubmissionInbox={canUseEducatorInbox ? openEducatorInbox : undefined}');
      expect(src.includes('const canUseEducatorInbox = isTeacherMode && !isParentMode && !isIndependentMode;'), file).toBe(true);
      const inbox = src.slice(src.indexOf('isOpen={isSubmissionInboxOpen}')).split('/>', 1)[0];
      expect(inbox, file).toContain('initialPanel={inboxRequest?.panel}');
      expect(inbox, file).toContain('initialRubricText={inboxRequest?.rubricText}');
      expect(mount, file).toContain('openTeacherDashboard={handleSetActiveViewToDashboard}');
      expect(mount, file).toContain('setBridgeSendOpen={setBridgeSendOpen}');
      expect(mount, file).toContain("openFamilyConversation={() => setBridgeSendOpen('conversation')}");
      expect(src.includes("['BridgeSendModal', 'ViewGeminiBridgeModule']"), file).toBe(true);
      expect(src.includes('<CDNModuleGate moduleKey="BridgeSendModal" accessibleModal'), file).toBe(true);
      expect(mount, file).toMatch(/openDirectionsComposer=\{\(\) => \{[^}]+\{\}\); setShowDirectionsComposer\(true\)/);
    }
  });
});

describe('Educator task panels', () => {
  function enter(query, id) {
    search(query);
    expect(visibleIds(), query).toContain(id);
    click('[data-hub-id="' + id + '"] [data-hub-launch]');
    expect(find('[data-educator-task]')?.dataset.educatorTask).toBe(id);
    expect(document.activeElement).toBe(find('#eh-task-heading'));
  }
  function write(selector, value) {
    const input = find(selector);
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set;
    act(() => {
      setter.call(input, value);
      input.dispatchEvent(new Event(input.type === 'range' ? 'change' : 'input', { bubbles: true }));
    });
  }
  const output = () => find('[data-task-output] [data-task-text]').textContent;
  it('limits staff-only panels to teachers and clears a draft on a role change', () => {
    const openSubmissionInbox = vi.fn();
    const { render } = mount({ openSubmissionInbox });
    const staff = ['rubrics', 'gradebook', 'iep-planning'];
    for (const id of staff) expect(visibleIds()).toContain(id);
    enter('help me write an IEP', 'iep-planning');
    write('[data-iep-field="strengths"]', 'EXAMPLE_ONLY_27');
    for (const mode of [{ isParentMode: true }, { isIndependentMode: true }, { isTeacherMode: false }]) {
      render(mode);
      expect(find('[data-educator-task]')).toBeNull();
      for (const id of staff) expect(find('[data-hub-id="' + id + '"]')).toBeNull();
      if (mode.isTeacherMode === false) expect(find('#educator-hub-search')).toBeNull();
      else expect(find('[data-hub-id="reading-supports"]')).toBeTruthy();
    }
    render({});
    enter('IEP planning', 'iep-planning');
    expect(find('[data-iep-field="strengths"]').value).toBe('');
    expect(openSubmissionInbox).not.toHaveBeenCalled();
  });

  it('keeps the dashboard alongside Rubrics when searching for feedback', () => {
    mount();
    search('give feedback');
    expect(visibleIds()).toEqual(expect.arrayContaining(['rubrics', 'teacher-dashboard']));
  });

  it('offers explicit destinations without showing saved records on the search page', () => {
    const openSubmissionInbox = vi.fn();
    const { props } = mount({ openSubmissionInbox });
    localStorage.setItem('alloflow_offline_grades', JSON.stringify({ a: { nickname: 'SAMPLE_CLASS_57' } }));
    enter('gradebook', 'gradebook');
    expect(host.textContent).not.toContain('SAMPLE_CLASS_57');
    expect(openSubmissionInbox).not.toHaveBeenCalled();
    expect(find('[data-task-open="inbox"]')).toBeTruthy();
    expect(find('[data-task-open="dashboard"]')).toBeTruthy();
    click('[data-task-open="gradebook"]');
    expect(openSubmissionInbox).toHaveBeenCalledExactlyOnceWith('gradebook');
    expect(props.setShowEducatorHub).toHaveBeenCalledWith(false);
  });

  it('keeps feedback separate, omits unobserved criteria and clears a stale level on edit', () => {
    mount({ openSubmissionInbox: vi.fn() });
    enter('rubric', 'rubrics');
    click('[data-task-example]');
    const reusable = output();
    expect(reusable).toContain('Use of evidence');
    click('[data-task-mode="review"]');
    choose('[data-task-rating]', 'meets');
    write('[data-feedback="next"]', 'Fictional next step');
    expect(output()).toContain('Main idea');
    expect(output()).toContain('Fictional next step');
    expect(output()).not.toContain('Use of evidence');
    expect(find('[data-task-preset]')).toBeNull();
    click('[data-task-mode="write"]');
    expect(output()).toBe(reusable);
    write('[data-criterion-name]', 'Revised criterion');
    click('[data-task-mode="review"]');
    expect(find('[data-task-rating]').value).toBe('');
    expect(output()).toContain('Fictional next step');
    click('[data-task-reset-feedback]');
    click('[data-task-accept]');
    expect(output()).not.toContain('Fictional next step');
    click('[data-task-mode="write"]');
    expect(output()).toContain('Revised criterion');
  });

  it('previews only rubric text in Inbox after the teacher accepts leaving an edited draft', () => {
    const openSubmissionInbox = vi.fn();
    mount({ openSubmissionInbox });
    enter('rubric', 'rubrics');
    expect(find('[data-task-transfer]')).toBeNull();
    click('[data-task-example]');
    const rubric = output();
    click('[data-task-mode="review"]');
    choose('[data-task-rating]', 'meets');
    write('[data-feedback="next"]', 'DEMO_FEEDBACK');
    click('[data-task-mode="write"]');
    click('[data-task-transfer]');
    click('[data-task-stay]');
    expect(openSubmissionInbox).not.toHaveBeenCalled();
    click('[data-task-transfer]');
    click('[data-task-accept]');
    expect(openSubmissionInbox).toHaveBeenCalledExactlyOnceWith('rubric', rubric);
    expect(JSON.stringify(openSubmissionInbox.mock.calls)).not.toContain('DEMO_FEEDBACK');
  });

  it('labels the fictional plan, flags a missing target and protects temporary work', () => {
    const report = vi.fn();
    mount({ setShowReportWriter: report });
    enter('IEP planning', 'iep-planning');
    click('[data-task-example]');
    expect(output()).toContain('Fictional example');
    expect(output()).toContain('By the spring review, given a new short science passage');
    expect(output()).not.toContain('Still to consider');
    write('[data-iep-field="target"]', '');
    write('[data-iep-field="strengths"]', 'DEMO_ONLY_77');
    expect(output()).toContain('Still to consider');
    expect(output()).toContain('How often or how accurately?');
    click('[data-task-back]');
    expect(document.activeElement).toBe(find('[data-task-stay]'));
    click('[data-task-stay]');
    expect(output()).toContain('DEMO_ONLY_77');
    click('[data-task-back]');
    click('[data-task-accept]');
    expect(find('[data-educator-task]')).toBeNull();
    expect(find('#educator-hub-search').value).toBe('IEP planning');
    expect(report).not.toHaveBeenCalled();
    for (const storage of [localStorage, sessionStorage]) expect(JSON.stringify(storage)).not.toContain('DEMO_ONLY_77');
  });

  it('previews reading changes without saving and protects newer preferences on apply and undo', () => {
    const prefs = { baseFontSize: 16, lineHeight: 1.5, letterSpacing: 0, readingRuler: false };
    const set = vi.fn(patch => Object.assign(prefs, patch));
    vi.stubGlobal('__alloReadingSettings', { get: () => ({ ...prefs }), set });
    mount();
    enter('dyslexia', 'reading-supports');
    click('[data-sample-room]');
    click('[data-sample-guide]');
    click('[data-sample-next]');
    expect(find('[data-reading-sample] [data-current]').textContent).toMatch(/^When the water/);
    expect(find('[data-reading-sample]').style.fontSize).toBe('20px');
    expect(set).not.toHaveBeenCalled();
    click('[data-sample-apply]');
    expect(set).toHaveBeenCalledWith({ baseFontSize: 20, lineHeight: 1.8, letterSpacing: .06 });
    prefs.readingRuler = true;
    click('[data-sample-undo]');
    expect(prefs).toEqual({ baseFontSize: 16, lineHeight: 1.5, letterSpacing: 0, readingRuler: true });
    click('[data-sample-room]');
    prefs.baseFontSize = 21;
    click('[data-sample-apply]');
    expect(set).toHaveBeenCalledTimes(2);
    expect(find('[data-educator-task]').textContent).toContain('changed elsewhere');
  });
});
