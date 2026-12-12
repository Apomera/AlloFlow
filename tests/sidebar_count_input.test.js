// Glossary Tier 2 / Tier 3 boxes: clearing the box to type a new number must not
// snap it to 0, and the saved number comes back if the box is left empty.
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
let React, createRoot, act, root, host;
beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act; globalThis.React = window.React = React; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  new Function(readFileSync(resolve(process.env.SIDEBAR_CANDIDATE || 'view_sidebar_panels_module.js'), 'utf8'))();
  new Function(readFileSync(resolve('view_sidebar_practice_module.js'), 'utf8'))();
});
afterEach(() => { if (root) act(() => root.unmount()); host?.remove(); root = null; });

function mount(setTier2) {
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
  const props = { InfoTooltip: () => null, expandedTools: ['glossary'], glossaryTier2Count: 4, glossaryTier3Count: 6, glossaryDefinitionLevel: 'Same as Source Text',
    setGlossaryTier2Count: setTier2, setGlossaryTier3Count: vi.fn(), setGlossaryDefinitionLevel: vi.fn(), setIncludeEtymology: vi.fn(), setAutoRemoveWords: vi.fn(),
    setGlossaryCustomInstructions: vi.fn(), handleGenerate: vi.fn(), hasSourceOrAnalysis: true, isProcessing: false, selectedLanguages: [], t: () => '' };
  act(() => root.render(React.createElement(window.AlloModules.GlossaryPanel, props)));
  return host.querySelector('input[type="number"]');
}
const type = (input, value) => act(() => {
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
});

it('lets the box be empty while typing and saves only whole numbers', () => {
  const setTier2 = vi.fn();
  const input = mount(setTier2);
  expect(input.value).toBe('4');
  type(input, '');
  expect(input.value).toBe('');
  expect(setTier2).not.toHaveBeenCalledWith(0);
  type(input, '8');
  expect(setTier2).toHaveBeenLastCalledWith(8);
  type(input, '25');
  expect(setTier2).toHaveBeenLastCalledWith(20);
});

it('shows the saved number again when left empty', () => {
  const setTier2 = vi.fn();
  const input = mount(setTier2);
  type(input, '');
  act(() => { input.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); input.dispatchEvent(new FocusEvent('blur')); });
  expect(input.value).toBe('4');
  expect(setTier2).not.toHaveBeenCalled();
});

const presetKey = 'alloflow_assessment_custom_presets_v1';
afterEach(() => { localStorage.removeItem(presetKey); });
function renderQuiz(count) {
  act(() => root.render(React.createElement(window.AlloModules.SidebarPractice.QuizPanel, {
    t: () => '', expandedTools: ['quiz'], quizMode: 'exit-ticket', quizMcqCount: count, quizReflectionCount: 0,
    quizItemTypeMix: { mcq: count }, quizCustomInstructions: '', hasSourceOrAnalysis: true,
  })));
}
function mountPreset(count) {
  host = document.createElement('div'); document.body.appendChild(host);
  root = createRoot(host);
  renderQuiz(count);
  act(() => host.querySelector('[data-help-key="quiz_presets_section"]').click());
  const input = host.querySelector('[aria-label="New preset name"]');
  type(input, 'Friday');
  return input;
}

it('does not save a zero-question preset with Enter', () => {
  const input = mountPreset(0);
  expect(input.nextElementSibling.disabled).toBe(true);
  act(() => { input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
  expect(host.textContent).toContain('Add at least one question');
  expect(host.querySelector('[aria-label="Saved assessment presets"]')).toBeNull();
});

it('preserves the entered name and saved choices when a storage write fails', () => {
  const input = mountPreset(2);
  const store = vi.spyOn(Storage.prototype, 'setItem');
  try {
    const fail = () => { throw new Error('Quota exceeded'); };
    store.mockImplementationOnce(fail);
    act(() => input.nextElementSibling.click());
    expect(input.value).toBe('Friday');
    expect(host.textContent).toContain('Could not save');
    act(() => input.nextElementSibling.click());
    expect(input.value).toBe('');
    const select = host.querySelector('[aria-label="Saved assessment presets"]');
    store.mockImplementationOnce(fail);
    act(() => select.nextElementSibling.click());
    expect(host.textContent).toContain('Could not delete');
    expect(select.selectedOptions[0].textContent).toBe('Friday');
  } finally { store.mockRestore(); }
});

it('merges a newer tab’s records on both save and delete, even before storage events arrive', () => {
  const input = mountPreset(2);
  const other = { id: 'external', name: 'Monday', itemTypes: { mcq: 4 } };
  localStorage.setItem(presetKey, JSON.stringify([other]));
  act(() => input.nextElementSibling.click());
  const saved = JSON.parse(localStorage.getItem(presetKey));
  expect(saved.map(p => p.name)).toEqual(['Friday', 'Monday']);
  const third = { ...other, id: 'third', name: 'Wednesday' };
  localStorage.setItem(presetKey, JSON.stringify([third, ...saved]));
  const select = host.querySelector('[aria-label="Saved assessment presets"]');
  act(() => select.nextElementSibling.click());
  expect(JSON.parse(localStorage.getItem(presetKey))).toEqual([third, other]);
});

it('retains older presets beyond twelve on save and reload', () => {
  const older = Array.from({ length: 13 }, (_, i) => ({ id: String(i), name: 'Setup ' + i, itemTypes: { mcq: 3 } }));
  localStorage.setItem(presetKey, JSON.stringify(older));
  const input = mountPreset(2);
  act(() => input.nextElementSibling.click());
  expect(JSON.parse(localStorage.getItem(presetKey)).slice(1)).toEqual(older);
  expect(host.querySelector('[aria-label="Saved assessment presets"]').options.length).toBe(15);
});

it('requires consent for duplicate names, including a newer version saved during confirmation', () => {
  const prior = { id: 'prior', name: 'FRIDAY', itemTypes: { mcq: 4 } };
  localStorage.setItem(presetKey, JSON.stringify([prior]));
  const input = mountPreset(2);
  const click = label => act(() => Array.from(host.querySelectorAll('button')).find(b => b.textContent === label).click());
  act(() => input.nextElementSibling.click());
  expect(JSON.parse(localStorage.getItem(presetKey))).toEqual([prior]);
  click('Choose another name');
  expect(document.activeElement).toBe(input);
  expect(input.selectionEnd).toBe(input.value.length);
  act(() => input.nextElementSibling.click());
  const updated = { ...prior, id: 'newer' };
  localStorage.setItem(presetKey, JSON.stringify([updated]));
  click('Replace existing');
  expect(JSON.parse(localStorage.getItem(presetKey))).toEqual([updated]);
  click('Replace existing');
  expect(JSON.parse(localStorage.getItem(presetKey))).toMatchObject([{ name: 'Friday', itemTypes: { mcq: 2 } }]);
});

it('clears the preset label after a count edit and refreshes the list on storage events', () => {
  const input = mountPreset(2);
  act(() => input.nextElementSibling.click());
  const select = host.querySelector('[aria-label="Saved assessment presets"]');
  expect(select.selectedOptions[0].textContent).toBe('Friday');
  renderQuiz(9);
  expect(select.value).toBe('');
  expect(select.nextElementSibling.disabled).toBe(true);
  expect(host.textContent).not.toContain('Saved “Friday”');
  localStorage.removeItem(presetKey);
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: presetKey })); });
  expect(host.querySelector('[aria-label="Saved assessment presets"]')).toBeNull();
});
