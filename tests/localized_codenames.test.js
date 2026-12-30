import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act, createElement: h } = React;
const languages = React.createContext(null);
const words = slug => JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8')).codenames;
const translate = c => key => ({ codenames: c, 'codenames.adjectives': c.adjectives, 'codenames.animals': c.animals })[key] || '';
const params = { code: 'TEST7', secret: 'example-test-only', allowFirstNames: false };
const storageKey = 'alloflow_live_share_student_join:TEST7';
const query = selector => host.querySelector(selector);
let root, host, modules;

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = languages;
  for (const f of ['live_share_module.js', 'student_interaction_module.js', 'ui_modals_module.js']) loadAlloModule(f);
  modules = window.AlloModules;
});

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  sessionStorage.removeItem(storageKey);
});

function show(view, list, props = {}) {
  act(() => root.render(h(languages.Provider, { value: { t: translate(list) } },
    h(view, { isOpen: true, onClose: () => {}, ...props }))));
}

function choose(select, word) {
  act(() => {
    select.value = word;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('localized classroom codenames', () => {
  const initial = { adjectives: ['Calm', 'Bold', 'Calm'], animals: ['Owl', 'Fox', 'Fox'] };
  const next = { adjectives: ['Dịu dàng', 'Vui vẻ'], animals: ['Cá heo', 'Gấu trúc'] };

  it('keeps each new word pair distinct in the roster and within the live name limit', () => {
    const teacher = readFileSync(resolve('teacher_source.jsx'), 'utf8');
    const normalize = new Function(sliceBetween(teacher, 'const alloNormalizeRosterCodenameKey =', 'const alloRosterCodenameWordOptions =', { file: 'teacher_source.jsx' }) + '\nreturn alloNormalizeRosterCodenameKey;')();
    for (const slug of ['hausa', 'hmong', 'igbo', 'indonesian', 'kinyarwanda', 'kirundi', 'swahili', 'tagalog', 'yoruba']) {
      const { adjectives, animals } = words(slug);
      expect(adjectives, slug).toHaveLength(46);
      expect(animals, slug).toHaveLength(54);
      const pairs = adjectives.flatMap(adj => animals.map(animal => adj + ' ' + animal));
      expect(new Set(pairs.map(normalize)).size, slug).toBe(pairs.length);
      expect(Math.max(...pairs.map(pair => pair.length)), slug).toBeLessThanOrEqual(48);
    }
  });

  it('rejects malformed word lists and recovers when valid localized choices arrive', () => {
    const onConfirm = vi.fn();
    show(modules.StudentEntryModal, { adjectives: 'Bold', animals: { value: 'Fox' } }, { onConfirm });
    const [adj, animal] = host.querySelectorAll('select');
    expect([adj.options.length, animal.options.length]).toEqual([0, 0]);
    act(() => query('[data-help-key="entry_start_new"]').click());
    expect(onConfirm).not.toHaveBeenCalled();
    show(modules.StudentEntryModal, {
      adjectives: [false, '  Vui vẻ ', null, 'Vui vẻ'], animals: [' Cá heo ', 7, '']
    }, { onConfirm });
    expect([adj.value, animal.value]).toEqual(['Vui vẻ', 'Cá heo']);
    expect([adj.options.length, animal.options.length]).toEqual([1, 1]);
  });

  it('shows and confirms the same localized words after changing the entry language', () => {
    const onConfirm = vi.fn();
    show(modules.StudentEntryModal, initial, { onConfirm });
    const [adj, animal] = host.querySelectorAll('select');
    expect(adj.options).toHaveLength(2);
    expect(animal.options).toHaveLength(2);
    choose(adj, 'Bold');
    choose(animal, 'Owl');
    show(modules.StudentEntryModal, next, { onConfirm });
    expect([adj.value, animal.value]).toEqual(['Vui vẻ', 'Cá heo']);
    act(() => query('[data-help-key="entry_start_new"]').click());
    expect(onConfirm).toHaveBeenCalledWith('Vui vẻ Cá heo', 'new');
  });

  it('rejoins with the original phrases even when the next device language differs', () => {
    const view = modules.LiveShareView.LiveShareStudentJoin;
    const createClient = vi.fn(() => ({ connect() {}, disconnect() {}, getSnapshot: () => ({ status: 'connecting' }) }));
    const props = { params, createClient };
    show(view, initial, props);
    choose(query('[data-live-share-codename-adj]'), 'Bold');
    choose(query('[data-live-share-codename-animal]'), 'Owl');
    show(view, next, props);
    expect(query('[data-live-share-codename-preview]').textContent).toBe('Vui vẻ Cá heo');
    act(() => query('[data-live-share-join-btn]').click());
    expect(createClient.mock.calls[0][0].codename).toBe('Vui vẻ Cá heo');
    act(() => root.render(null));
    show(view, initial, props);
    expect(query('[data-live-share-codename-adj]').value).toBe('Vui vẻ');
    expect(query('[data-live-share-codename-animal]').value).toBe('Cá heo');
    act(() => query('[data-live-share-randomize-codename]').click());
    expect(initial.animals).toContain(query('[data-live-share-codename-animal]').value);
  });

  it('recovers a multiword name from older join memory without a separator position', () => {
    sessionStorage.setItem(storageKey, JSON.stringify({ codename: 'Vui vẻ Cá heo', at: Date.now() }));
    show(modules.LiveShareView.LiveShareStudentJoin, words('vietnamese'), { params });
    expect(query('[data-live-share-codename-adj]').value).toBe('Vui vẻ');
    expect(query('[data-live-share-codename-animal]').value).toBe('Cá heo');
  });

  it('recognizes previously offered names in Live Share and homework after a pack upgrade', () => {
    const list = words('hausa');
    const oldName = 'da sauri Dolphin';
    sessionStorage.setItem(storageKey, JSON.stringify({ codename: oldName, at: Date.now() }));
    show(modules.LiveShareView.LiveShareStudentJoin, list, { params });
    expect(query('[data-live-share-codename-adj]').value).toBe('da sauri');
    expect(query('[data-live-share-codename-animal]').value).toBe('Dolphin');
    show(modules.StudentSubmitModal, list, { currentNickname: oldName });
    expect(query('[data-submit-change-codename]')).toBeTruthy();
    act(() => query('[data-submit-change-codename]').click());
    expect(Array.from(query('[data-help-key="entry_animal"]').options, option => option.value)).toEqual(list.animals);
  });

  it('does not present a previously entered first name as a codename when names are off', () => {
    sessionStorage.setItem(storageKey, JSON.stringify({ codename: 'Example Name', adjectiveLength: 0, at: Date.now() }));
    show(modules.LiveShareView.LiveShareStudentJoin, initial, { params });
    expect(host.textContent).not.toContain('Example Name');
    expect(query('[data-live-share-welcome-back]')).toBeNull();
  });

  it('keeps the recognized homework name when the app language changes', async () => {
    const onSubmit = vi.fn(() => true);
    const props = { currentNickname: 'Vui vẻ Cá heo', onSubmit };
    show(modules.StudentSubmitModal, words('vietnamese'), props);
    expect(query('[data-submit-change-codename]')).toBeTruthy();
    show(modules.StudentSubmitModal, initial, props);
    await act(async () => query('[data-help-key="submit_confirm_btn"]').click());
    expect(onSubmit).toHaveBeenCalledWith(props.currentNickname, expect.any(Object));
    expect(query('[data-submit-receipt]').textContent).toContain(props.currentNickname);
  });

  it('accepts previous word pairs for submission without offering them or arbitrary names', () => {
    const list = { ...next, previous: initial };
    show(modules.StudentSubmitModal, list, { currentNickname: 'Bold Owl' });
    expect(query('[data-submit-change-codename]')).toBeTruthy();
    show(modules.StudentSubmitModal, list, { currentNickname: 'Unknown Person' });
    expect(query('[data-submit-change-codename]')).toBeFalsy();
    expect(query('[data-help-key="entry_animal"]').textContent).not.toContain('Owl');
  });
});
