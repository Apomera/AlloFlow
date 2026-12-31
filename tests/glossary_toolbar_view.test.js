// Lane A1 (2026-10-20): the compact glossary toolbar. Search, vocabulary
// filter, sort and one Tools disclosure share a row; practice, games and the
// teacher tools open below it. Mounted from the built view module.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';

const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');
const DIR = process.env.LANE_DIR || '.';

beforeAll(() => {
  window.React = React;
  new Function(readFileSync(DIR + '/view_glossary_module.js', 'utf8'))();
});
const cleanups = [];
afterEach(() => { cleanups.splice(0).reverse().forEach((fn) => fn()); vi.restoreAllMocks(); });

function mount(overrides = {}) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = ReactDOMClient.createRoot(container);
  const props = glossaryMediaProps({ ErrorBoundary: ({ children }) => children, setGlossarySort: vi.fn(), glossarySort: 'lesson', ...overrides });
  act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));
  cleanups.push(() => { act(() => root.unmount()); container.remove(); });
  return { container, props, section: container.querySelector('section[aria-label="Glossary"]') };
}
const click = (el) => { expect(el, 'element to click').toBeTruthy(); act(() => el.click()); };
const toolsToggle = (view) => view.container.querySelector('[data-glossary-tools-toggle]');
const region = (view) => view.container.querySelector('[id="glossary-toolbar-tools"]');
const shown = (el) => { for (let node = el; node; node = node.parentElement) { if (node.hidden || node.style.display === 'none') return false; } return true; };
const controls = (root) => [...root.querySelectorAll('button, select, input, textarea')];
const name = (el) => el.getAttribute('data-help-key') || el.getAttribute('aria-label') || el.textContent.trim();
const visibleNames = (view) => new Set(controls(view.section).filter(shown).map(name));

describe('compact glossary toolbar', () => {
  it('puts search, sort, Edit, Tools, and Present & Export in one row, in reading order', () => {
    const view = mount();
    const row = view.section.querySelector('[data-glossary-compact-toolbar]');
    const items = [...row.children];
    expect(items.map((el) => el.getAttribute('data-help-key') || el.getAttribute('role') || (el.hasAttribute('data-glossary-options-toggle') ? 'phone options' : el.hasAttribute('data-glossary-sort') ? 'sort' : el.hasAttribute('data-glossary-tools-toggle') ? 'tools' : el.hasAttribute('data-glossary-export-toggle') ? 'exports' : el.tagName))).toEqual(['glossary_search', 'phone options', 'sort', 'glossary_edit', 'tools', 'exports']);
    for (const el of controls(row).filter(shown)) expect(el.className.includes('min-h-11'), name(el) + ' is 44 px tall').toBe(true);
  });

  it('shares the same sort and filter fields across layouts and restores keyboard focus on Escape', () => {
    const view = mount({ glossaryFilter: 'academic', glossarySort: 'az', adjustmentPanel: React.createElement('button', {}, 'Adjust definitions') });
    const toggle = view.section.querySelector('[data-glossary-options-toggle]');
    const toolbar = toggle.closest('[data-glossary-toolbar]');
    const labels = toggle.getAttribute('aria-controls').split(' ').map(id => document.getElementById(id));
    expect(labels).toEqual(['[data-glossary-sort]', '[data-glossary-tier-filter]', '[data-help-key="glossary_edit"]', '[data-glossary-density-toggle]', '[data-glossary-adjustment]']
      .map(selector => view.container.querySelector(selector)));
    expect(labels.every(Boolean)).toBe(true);
    expect(toggle.textContent.trim()).toBe('Teacher setup');
    expect(toggle.title).toContain('Sort & filter');
    expect(toolbar.hasAttribute('data-glossary-quick')).toBe(true);
    expect(toolbar.querySelector('[data-glossary-export-toggle]').getAttribute('aria-label')).toBe('Present & Export');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.hasAttribute('data-glossary-options-active')).toBe(true);
    toggle.getClientRects = () => [toggle.getBoundingClientRect()];
    click(toggle);
    expect(toolbar.getAttribute('data-options-open')).toBe('true');
    expect(toolbar.hasAttribute('data-glossary-quick')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const select = labels[1].querySelector('select');
    act(() => { select.focus(); select.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(toolbar.getAttribute('data-options-open')).toBe('false');
    expect(document.activeElement).toBe(toggle);
    click(toggle);
    expect(labels.slice(0, 2).map(label => label.querySelector('select').value)).toEqual(['az', 'academic']);
    expect(view.section.querySelectorAll('[data-glossary-sort]')).toHaveLength(1);
    expect(view.section.querySelectorAll('[data-glossary-tier-filter]')).toHaveLength(1);
  });

  it('keeps learner sort direct and legacy teacher filtering usable without a sort callback', () => {
    const student = mount({ isTeacherMode: false });
    const legacy = mount({ setGlossarySort: undefined });
    for (const { container } of [student, legacy]) {
      expect(container.querySelector('[data-glossary-options-toggle]')).toBeNull();
      expect(container.querySelector('[data-glossary-toolbar]').hasAttribute('data-options-open')).toBe(false);
    }
    expect(student.section.querySelector('[data-glossary-sort] select')).toBeTruthy();
    expect(student.section.querySelector('[data-glossary-tier-filter]')).toBeNull();
    expect(legacy.section.querySelector('[data-glossary-tier-filter] select')).toBeTruthy();
  });

  it('wraps the skip link and the toolbar together so the parent spacing adds no gap above it', () => {
    const view = mount();
    const wrapper = view.container.querySelector('[data-glossary-toolbar]');
    expect(wrapper.parentElement.firstElementChild).toBe(wrapper);
    expect(wrapper.firstElementChild.hasAttribute('data-glossary-skip')).toBe(true);
    expect(view.section.parentElement).toBe(wrapper);
    expect(view.container.querySelector('button, input, select, a[href], [tabindex="0"]').hasAttribute('data-glossary-skip')).toBe(true);
  });

  it.each([true, false])('skips to the first word in this glossary even when another is mounted (teacher %s)', isTeacherMode => {
    const other = mount().container.querySelector('[data-glossary-word-list]');
    const { container } = mount({ isTeacherMode });
    const list = container.querySelector('[data-glossary-word-list]');
    list.scrollIntoView = vi.fn();
    const focus = vi.spyOn(list, 'focus');
    click(container.querySelector('[data-glossary-skip]'));
    expect(document.activeElement).toBe(list);
    expect(document.activeElement).not.toBe(other);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(list.scrollIntoView).toHaveBeenCalledWith({ block: 'start', inline: 'nearest', behavior: 'instant' });
    expect(container.querySelector('[data-glossary-toolbar]').hasAttribute('data-glossary-teacher')).toBe(isTeacherMode);
  });

  it('gives the teacher a small vocabulary-type menu beside the word count', () => {
    const handlers = { handleSetGlossaryFilterToAll: vi.fn(), handleSetGlossaryFilterToAcademic: vi.fn(), handleSetGlossaryFilterToDomain: vi.fn() };
    const view = mount({ glossaryFilter: 'academic', ...handlers });
    const select = view.section.querySelector('[data-glossary-search-feedback] [data-glossary-tier-filter] select');
    expect(view.section.querySelector('[data-glossary-compact-toolbar] [data-help-key^="glossary_filter"]')).toBeNull();
    expect([...select.options].map((o) => o.value)).toEqual(['all', 'academic', 'domain']);
    expect(select.value).toBe('academic');
    expect(select.className).toContain('min-h-11');
    const choose = (value) => act(() => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, value); select.dispatchEvent(new Event('change', { bubbles: true })); });
    choose('domain');
    expect(handlers.handleSetGlossaryFilterToDomain).toHaveBeenCalledTimes(1);
    choose('all');
    expect(handlers.handleSetGlossaryFilterToAll).toHaveBeenCalledTimes(1);
    const help = view.container.querySelector('[id="' + select.getAttribute('aria-describedby') + '"]');
    expect(help.textContent).toBe('Academic vocabulary appears across subjects; subject vocabulary is specific to this topic.');
  });

  it('offers Core only when the host can filter it and the glossary has Core words', () => {
    const core = [{ entryId: 'c', term: 'Run', def: 'Move fast.', tier: 'Core', _originalIdx: 0 }];
    const props = { filteredGlossaryData: core, generatedContent: { id: 'g-core', type: 'glossary', language: 'English', data: core } };
    const values = (view) => [...view.section.querySelectorAll('[data-glossary-tier-filter] option')].map((o) => o.value);
    expect(values(mount({ ...props, handleSetGlossaryFilterToCore: vi.fn() }))).toEqual(['all', 'academic', 'domain', 'core']);
    expect(values(mount(props))).toEqual(['all', 'academic', 'domain']);
  });

  it('shows the vocabulary type to teachers as a plain word in the details line, with no pill', () => {
    const view = mount();
    const label = view.container.querySelector('[data-glossary-word-list] [data-glossary-details] [data-glossary-tier-label]');
    expect(label.textContent).toBe('Subject');
    expect(label.getAttribute('class')).toBeNull();
    expect(view.container.querySelector('[data-glossary-tier-badge]')).toBeNull();
  });

  it('still shows the type when a word has no other details', () => {
    const data = [{ entryId: 'h', term: 'Hoja', def: 'Parte de la planta.', tier: 'Academic', _originalIdx: 0 }];
    const view = mount({ filteredGlossaryData: data, generatedContent: { id: 'g-es', type: 'glossary', language: 'Spanish', data } });
    expect(view.container.querySelector('[data-glossary-word-list] [data-glossary-details]').textContent).toBe('Academic');
  });

  it('hides the type, its filter, its sort and its explanation from students, and clears ones left on', () => {
    const handleSetGlossaryFilterToAll = vi.fn();
    const setGlossarySort = vi.fn();
    const view = mount({ isTeacherMode: false, glossaryFilter: 'academic', glossarySort: 'tier', handleSetGlossaryFilterToAll, setGlossarySort });
    for (const selector of ['[data-glossary-tier-label]', '[data-glossary-tier-filter]', '[id="glossary-tier-help"]', '[data-glossary-sort] option[value="tier"]']) expect(view.container.querySelector(selector), selector).toBeNull();
    expect(handleSetGlossaryFilterToAll).toHaveBeenCalledTimes(1);
    expect(setGlossarySort).toHaveBeenCalledWith('lesson');
  });

  it('leaves the filter and sort alone for teachers', () => {
    const handleSetGlossaryFilterToAll = vi.fn();
    const setGlossarySort = vi.fn();
    mount({ glossaryFilter: 'academic', glossarySort: 'tier', handleSetGlossaryFilterToAll, setGlossarySort });
    expect(handleSetGlossaryFilterToAll).not.toHaveBeenCalled();
    expect(setGlossarySort).not.toHaveBeenCalled();
  });
});

describe('glossary sort control', () => {
  it('shows the current sort and asks the host to change it', () => {
    const setGlossarySort = vi.fn();
    const view = mount({ glossarySort: 'tier', setGlossarySort });
    const select = view.section.querySelector('[data-glossary-sort] select');
    expect(select.closest('label').firstChild.textContent).toBe('Sort');
    expect([...select.options].map((o) => [o.value, o.textContent])).toEqual([
      ['lesson', 'Lesson order'], ['az', 'A to Z'], ['za', 'Z to A'], ['tier', 'By vocabulary tier'],
    ]);
    expect(select.value).toBe('tier');
    act(() => { select.value = 'az'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(setGlossarySort).toHaveBeenCalledWith('az');
  });

  it('falls back to lesson order for an unknown value and is offered to students', () => {
    const setGlossarySort = vi.fn();
    const view = mount({ glossarySort: 'bogus', setGlossarySort, isTeacherMode: false });
    const select = view.section.querySelector('[data-glossary-sort] select');
    expect(select.value).toBe('lesson');
    act(() => { select.value = 'za'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(setGlossarySort).toHaveBeenCalledWith('za');
  });

  it('is left out when an older host cannot sort', () => {
    const view = mount({ setGlossarySort: undefined });
    expect(view.section.querySelector('[data-glossary-sort]')).toBeNull();
    expect(view.section.querySelector('input[type="search"]')).toBeTruthy();
  });

  it('is not a filter: no "Clear filters" and the count is unchanged', () => {
    const view = mount({ glossarySort: 'za' });
    expect(controls(view.section).some((b) => b.textContent === 'Clear filters')).toBe(false);
    expect(view.section.querySelector('[data-glossary-result-count]').textContent).toBe('1 of 1 words');
  });
});

describe('Tools disclosure', () => {
  it('starts closed and opens the practice, game and teacher toggles', () => {
    const view = mount();
    const toggle = toolsToggle(view);
    expect(toggle.textContent.trim()).toBe('Tools');
    expect(toggle.getAttribute('aria-controls')).toBe('glossary-toolbar-tools');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(shown(region(view))).toBe(false);
    click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(shown(region(view))).toBe(true);
    for (const selector of ['#glossary-study-tools-title', '[data-help-key="glossary_standard_flashcards"]', '[data-help-key="glossary_language_flashcards"]', '[aria-controls="glossary-games-tools"]', '[aria-controls="glossary-teacher-tools"]', '[data-glossary-udl-goal]']) {
      const el = region(view).querySelector(selector);
      expect(el && shown(el), selector).toBe(true);
    }
    expect(shown(view.section.querySelector('[data-help-key="glossary_edit"]'))).toBe(true);
  });

  it('closing it also closes the game and teacher panels', () => {
    const view = mount();
    click(toolsToggle(view));
    click(view.section.querySelector('[aria-controls="glossary-games-tools"]'));
    click(view.section.querySelector('[aria-controls="glossary-teacher-tools"]'));
    expect(view.container.querySelector('[id="glossary-games-tools"]')).toBeTruthy();
    expect(view.container.querySelector('[id="glossary-teacher-tools"]')).toBeTruthy();
    click(toolsToggle(view));
    expect(view.container.querySelector('[id="glossary-games-tools"]')).toBeNull();
    expect(view.container.querySelector('[id="glossary-teacher-tools"]')).toBeNull();
    click(toolsToggle(view));
    expect(view.section.querySelector('[aria-controls="glossary-games-tools"]').getAttribute('aria-expanded')).toBe('false');
  });

  it('every toolbar control is reachable in at most two activations', () => {
    const openPanel = (controlsId) => {
      const view = mount();
      click(toolsToggle(view));
      click(view.section.querySelector('[aria-controls="' + controlsId + '"]'));
      return view;
    };
    const first = mount();
    const level0 = visibleNames(first);
    for (const key of ['Search terms...', 'glossary_filter_all', 'Tools']) expect(level0.has(key), key).toBe(true);
    expect([...first.section.querySelectorAll('select')].filter(shown)).toHaveLength(2);
    click(toolsToggle(first));
    const level1 = visibleNames(first);
    const games = visibleNames(openPanel('glossary-games-tools'));
    const teacher = visibleNames(openPanel('glossary-teacher-tools'));
    const exportView = mount();
    click(exportView.section.querySelector('[data-glossary-export-toggle]'));
    const exports = visibleNames(exportView);
    const all = openPanel('glossary-games-tools');
    click(all.section.querySelector('[aria-controls="glossary-teacher-tools"]'));
    const everything = controls(all.section);
    const reachable = new Set([...level0, ...level1, ...games, ...teacher, ...exports]);
    expect(everything.length).toBeGreaterThan(20);
    for (const el of everything) expect(reachable.has(name(el)), name(el)).toBe(true);
    // Game cards need Tools + Start game; the teacher panel needs Tools + More tools.
    expect(level1.has('glossary_word_search')).toBe(false);
    expect(games.has('glossary_word_search')).toBe(true);
    expect(teacher.has('glossary_export_standard')).toBe(false);
    expect(exports.has('glossary_export_standard')).toBe(true);
  });

  it('keeps a teacher glossary usable while translations are missing and accepts a translated goal', () => {
    const offline = mount({ t: () => undefined });
    expect(offline.section.getAttribute('aria-label')).toBe('Glossary');
    expect(offline.section.querySelector('input[type="search"]').getAttribute('aria-label')).toBe('Search terms...');
    click(toolsToggle(offline));
    expect(region(offline).querySelector('[data-glossary-udl-goal]').textContent)
      .toContain('UDL Goal: Providing options for language and symbols.');
    expect(region(offline).querySelector('[data-help-key="glossary_standard_flashcards"]').textContent).toContain('Standard Deck');
    expect(offline.container.querySelector('[data-glossary-word-list]').textContent).toContain('Leaf');
    const translated = mount({ t: key => ({
      'simplified.udl_goal': 'Meta DUA: Ayuda para leer.',
      'glossary.udl_goal_desc': 'Palabras y símbolos.',
      'flashcards.launch_standard': 'Tarjetas',
    })[key] });
    click(toolsToggle(translated));
    expect(region(translated).querySelector('[data-glossary-udl-goal]').textContent).toBe('Meta DUA: Palabras y símbolos.');
    expect(region(translated).querySelector('[data-help-key="glossary_standard_flashcards"]').textContent).toContain('Tarjetas');
  });

  it.each([
    ['standard', false, 'Standard Deck', 'Not rated'],
    ['standard', true, 'Standard Deck', 'Not checked'],
    ['language', true, 'French Deck', 'Not checked'],
  ])('names the %s deck and its buttons without language files (quiz %s)', (mode, quiz, title, pending) => {
    const view = mount({
      t: () => undefined, isTeacherMode: false, isInteractiveFlashcards: true,
      isFlashcardQuizMode: quiz, flashcardMode: mode, flashcardLang: 'French',
    });
    const dialog = view.container.querySelector('[role="dialog"]');
    expect(dialog.getAttribute('aria-label')).toBe(title);
    expect(dialog.querySelector('button[aria-label="Close"]')).toBeTruthy();
    expect(dialog.querySelector('[data-flashcard-progress-dots] button').getAttribute('aria-label'))
      .toBe('Progress 1: Leaf, ' + pending);
    for (const button of dialog.querySelectorAll('button')) {
      const label = button.getAttribute('aria-label') || button.textContent.trim() || button.title;
      expect(label, button.outerHTML.slice(0, 100)).toBeTruthy();
      expect(label).not.toMatch(/undefined|\{lang\}/);
    }
  });

  it('students get a Practice toggle without the teacher controls', () => {
    const view = mount({ isTeacherMode: false });
    expect(toolsToggle(view).textContent.trim()).toBe('Practice');
    click(toolsToggle(view));
    expect(region(view).querySelector('[data-help-key="glossary_standard_flashcards"]')).toBeTruthy();
    expect(region(view).querySelector('[aria-controls="glossary-games-tools"]')).toBeTruthy();
    expect(view.container.querySelector('[data-help-key="glossary_edit"]')).toBeNull();
    expect(view.container.querySelector('[aria-controls="glossary-teacher-tools"]')).toBeNull();
    expect(view.container.querySelector('[data-glossary-udl-goal]')).toBeNull();
    expect(view.container.querySelector('[data-glossary-export-toggle]')).toBeNull();
    expect(view.container.querySelector('[data-glossary-export-tools]')).toBeNull();
  });

  it('keeps the existing ids, panel wiring and search feedback hooks', () => {
    const view = mount();
    for (const selector of ['[data-help-key="glossary_search"] input[type="search"]', '[data-glossary-result-count]', '[data-glossary-search-announcement]', '#glossary-study-tools-title', 'button[aria-controls="glossary-games-tools"][aria-expanded="false"]', 'button[aria-controls="glossary-teacher-tools"][aria-expanded="false"]']) {
      expect(view.container.querySelector(selector), selector).toBeTruthy();
    }
  });

  it('clears the search from its own button and keeps focus in the field', () => {
    const setGlossarySearchTerm = vi.fn();
    const view = mount({ glossarySearchTerm: 'leaf', setGlossarySearchTerm });
    const field = view.section.querySelector('input[type="search"]');
    const clear = view.section.querySelector('button[aria-label="Clear search"]');
    expect(clear.parentElement).toBe(field.parentElement);
    click(clear);
    expect(setGlossarySearchTerm).toHaveBeenCalledWith('');
    expect(document.activeElement).toBe(field);
  });
});

describe('direct glossary exports', () => {
  it('opens exports in one activation without opening Tools or duplicating actions', () => {
    const handleExportGlossaryFile = vi.fn();
    const view = mount({ handleExportGlossaryFile });
    const toggle = view.section.querySelector('[data-glossary-export-toggle]');
    const exports = view.section.querySelector('[data-glossary-export-tools]');
    expect(shown(toggle)).toBe(true);
    expect(toggle.textContent).toContain('Present & Export');
    expect(shown(exports)).toBe(false);
    click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(shown(exports)).toBe(true);
    expect(shown(region(view))).toBe(false);
    const presenter = exports.querySelector('button[aria-describedby="glossary-presentation-help"]');
    expect(presenter.textContent).toContain('Open presenter');
    expect(shown(presenter)).toBe(true);
    expect(region(view).querySelector('button[aria-describedby="glossary-presentation-help"]')).toBeNull();
    const wordList = exports.querySelector('[data-glossary-export-word-list]');
    click(wordList);
    expect(handleExportGlossaryFile).toHaveBeenCalledWith('chooser', { opener: wordList });
    expect(view.section.querySelectorAll('[data-help-key="glossary_export_standard"]')).toHaveLength(1);
    expect(view.section.querySelectorAll('[data-glossary-export-word-list]')).toHaveLength(1);
    click(toggle);
    expect(shown(exports)).toBe(false);
  });
});

describe('optional source sentences', () => {
  it('starts hidden, can be shown, and remembers the reader choice without editing the resource', () => {
    const key = 'allo_glossary_show_context_sentences';
    localStorage.removeItem(key);
    try {
      const entry = { entryId: 'leaf', term: 'Leaf', def: 'A plant part.', contextSentence: 'The leaf captures sunlight.' };
      const resource = { id: 'context', type: 'glossary', data: [entry] };
      const props = { generatedContent: resource, filteredGlossaryData: [entry] };
      const view = mount(props), before = JSON.stringify(resource);
      const toggle = view.container.querySelector('[data-glossary-context-toggle]');
      const quote = view.container.querySelector('[data-glossary-context-sentence]');
      expect(toggle.checked).toBe(false);
      expect(quote.hidden).toBe(true);
      click(toggle);
      expect(toggle.checked).toBe(true);
      expect(quote.hidden).toBe(false);
      expect(localStorage.getItem(key)).toBe('on');
      expect(mount(props).container.querySelector('[data-glossary-context-sentence]').hidden).toBe(false);
      expect(JSON.stringify(resource)).toBe(before);
      click(toggle);
      expect(quote.hidden).toBe(true);
    } finally { localStorage.removeItem(key); }
  });
});
