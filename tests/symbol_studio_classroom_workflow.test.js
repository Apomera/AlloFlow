import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { React, baseProps, setupSymbolStudio } from './helpers/symbol_studio_harness.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
let Studio, I, host, root, props, saved, notify;
const put = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const stored = (key) => JSON.parse(localStorage.getItem(key) || '[]');
const by = (name) => host.querySelector('[aria-label="' + name + '"]');
const all = (selector) => Array.from(host.querySelectorAll(selector));
const cells = () => all('[data-board-cell-id]');
const step = async (fn) => act(async () => { fn(); for (let i = 0; i < 36; i++) await Promise.resolve(); });
async function click(name) {
  const el = typeof name === 'string' ? by(name) : name;
  expect(el, String(name)).toBeTruthy(); expect(el.disabled, String(name)).not.toBe(true);
  await step(() => el.click());
}
async function input(name, value) {
  const el = by(name); expect(el, name).toBeTruthy();
  await step(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
const word = (label, extra = {}) => ({ id: label || 'gap', label, image: null, category: 'other', ...extra });
function board() {
  const words = [word('Help', { spokenText: 'Please help me' }), word('Stop'), word('Pineapple', { hidden: true }),
    word('', { isSpacer: true }), word('Animals', { linkToPageId: 'animals' })];
  return { id: 'daily', title: 'Familiar', cols: 2, pinCoreRow: true, words, pages: [
    { id: 'home', title: 'Home', cols: 2, words },
    { id: 'animals', title: 'Animals', cols: 2, words: [word('Dog'), word('Cat')] }
  ] };
}
async function mount(extra = {}) {
  const draftStorage = {
    read: async (id) => saved.get(id) || null,
    write: async (id, data) => {
      const record = { version: 1, profileId: id, updatedAt: Date.now(), payload: I.normalizeSymbolStudioDraftPayload(data) };
      saved.set(id, record); return record;
    },
    remove: async (id) => saved.delete(id)
  };
  props = baseProps({ initialTab: 'board', onCallGemini: null, onCallImagen: null, onCallGeminiImageEdit: null, onCallTTS: null, addToast: notify, draftStorage, ...extra });
  root = createRoot(host); await step(() => root.render(React.createElement(Studio, props)));
}
async function load() {
  put('alloSymbolBoards__a', [board()]); await mount(); await click('Toggle saved boards gallery'); await click('Load');
}
beforeAll(() => {
  Studio = setupSymbolStudio().SymbolStudio; I = window.AlloModules.SymbolStudioInternals;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  localStorage.clear(); saved = new Map(); notify = vi.fn();
  put('alloStudentProfiles', [{ id: 'a', name: 'Alpha' }, { id: 'b', name: 'Beta' }]); put('alloActiveProfileId', 'a');
  host = document.createElement('div'); document.body.append(host);
});
afterEach(async () => {
  if (root) await step(() => root.unmount()); root = null; host.remove();
  I.clearCustomSymbolPacksMemory(); vi.restoreAllMocks(); localStorage.clear();
});

const byText = (label, parent = host) => [...parent.querySelectorAll('button')].find(node => node.textContent.trim() === label);
const decision = label => click(byText(label, document.querySelector('[data-symbol-studio-dialog]')));
const chooseLibrary = name => click(all('.ss-library-choices button').find(el => el.textContent.startsWith(name)));
const activeBoards = (pid = 'a') => stored('alloSymbolBoards__' + pid);
const archived = () => stored('alloSymbolBoardRecovery__a');
async function remount() {
  await step(() => root.unmount()); root = null; await mount();
}

describe('Board safeguards', () => {
  const fromAnotherTab = (key, value) => step(() => {
    put(key, value);
    window.dispatchEvent(new window.StorageEvent('storage', { key, newValue: JSON.stringify(value) }));
  });
  it('preserves a copy received in another tab while saving a separate open board', async () => {
    await load(); await input('Board title', 'My lesson');
    const received = { ...board(), id: 'received', title: 'From the other tab' };
    await fromAnotherTab('alloSymbolBoards__a', [received, board()]);
    await click('Save');
    expect(activeBoards().map(b => b.title)).toEqual(['From the other tab', 'My lesson']);
    expect(activeBoards()[1].id).toBe('daily');
    expect(archived().map(row => row.title)).toEqual(['Familiar']);
  });
  it('keeps two edits to the same board separate and ignores changes for a different learner', async () => {
    await load(); await input('Board title', 'Local edit');
    await fromAnotherTab('alloSymbolBoards__b', [{ ...board(), title: 'Private to Beta' }]);
    expect(by('Board title').value).toBe('Local edit'); expect(host.textContent).not.toContain('Private to Beta');
    await fromAnotherTab('alloSymbolBoards__a', [{ ...board(), title: 'Newer elsewhere' }]);
    expect(host.textContent).toContain('Save to keep your draft as a separate copy');
    await click('Save');
    expect(activeBoards().map(b => b.title)).toEqual(['Local edit', 'Newer elsewhere']);
    expect(activeBoards()[1].id).toBe('daily');
    expect(activeBoards()[0].id).not.toBe('daily');
    expect(host.textContent).not.toContain('Save to keep your draft as a separate copy');
  });
  it('guards a write even when a storage event is still pending', async () => {
    await load(); await input('Board title','Local edit');
    put('alloSymbolBoards__a', [{ ...board(), title: 'Remote edit' }]);
    await click('Save');
    expect(activeBoards().map(b => b.title)).toEqual(['Remote edit']);
    expect(by('Board title').value).toBe('Local edit');
    await click('Save'); expect(activeBoards().map(b => b.title)).toEqual(['Local edit','Remote edit']);
  });
  it('matches what the learner can see or say and keeps the search clearable after a deletion', async () => {
    const other = [1,2,3].map(n => ({ id: 'other-'+n, title: 'Board '+n, words: [word('House')] }));
    const b = board(); b.words[1].translatedLabel = 'Detente';
    put('alloSymbolBoards__a', [b, ...other]); await mount(); await click('Toggle saved boards gallery');
    expect(host.querySelector('.ss-saved-card').textContent).toContain('4 choices · 2 pages');
    await input('Filter saved boards', 'Pineapple'); expect(all('.ss-saved-card')).toHaveLength(0);
    await input('Filter saved boards', 'detenTE'); expect(all('.ss-saved-card')).toHaveLength(1);
    await input('Filter saved boards', 'please help'); expect(all('.ss-saved-card')).toHaveLength(1);
    await fromAnotherTab('alloSymbolBoards__a', other);
    await click(byText('Clear search', host.querySelector('.ss-library-search')));
    expect(all('.ss-saved-card')).toHaveLength(3);
  });
  it('can cancel, save a separate copy before opening, and reopen without losing unsaved words', async () => {
    put('alloSymbolBoards__a', [board()]); await mount();
    await input('New board cell word', 'My idea'); await click('Add cell to board');
    await click('Toggle saved boards gallery'); await click('Load'); await decision('Cancel');
    expect(by('Remove My idea from board')).toBeTruthy();
    await click('Load'); await decision('Save a copy and open');
    expect(activeBoards()).toHaveLength(2); expect(activeBoards()[0].words[0].label).toBe('My idea');
    expect(by('Remove Help from board')).toBeTruthy();
    await remount(); await click('Toggle saved boards gallery'); await click('Load');
    expect(by('Remove My idea from board')).toBeTruthy();
  });

  it('leaves work in place when a copy fails, and discards only on an explicit choice', async () => {
    await load(); await input('Board title', 'New title'); await click('Toggle saved boards gallery');
    const native = Storage.prototype.setItem;
    const fault = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (k,v) {
      if (k === 'alloSymbolBoards__a') throw Error('Quota'); native.call(this,k,v);
    });
    await click('Load'); await decision('Save a copy and open');
    expect(by('Board title').value).toBe('New title'); expect(activeBoards()).toHaveLength(1);
    fault.mockRestore(); await click('Load'); await decision('Discard and open');
    expect(by('Board title').value).toBe('Familiar'); expect(activeBoards()).toHaveLength(1);
  });

  it('keeps five versions, assigns distinct names, and restores without replacing the open draft', async () => {
    await load();
    for (let i = 1; i <= 7; i++) { await input('Board title', 'Lesson ' + i); await click('Save'); }
    expect(archived().map(row => row.title)).toEqual(['Lesson 6','Lesson 5','Lesson 4','Lesson 3','Lesson 2']);
    await click('Save'); expect(archived()[0].title).toBe('Lesson 6');
    await click('Save board as a copy'); expect(activeBoards()[0].title).toBe('Lesson 7 (2)');
    expect(by('Board title').value).toBe('Lesson 7 (2)');
    await remount(); await click('Toggle saved boards gallery'); await chooseLibrary('Versions');
    await click(byText('Restore as a copy')); expect(activeBoards()[0].title).toBe('Lesson 6');
    expect(activeBoards()[0].id).not.toBe('daily'); expect(by('Board title').value).toBe('Lesson 7 (2)');
    await click('Profile: Beta'); expect(by('Toggle saved boards gallery')).toBeNull();
  });

  it('lets teachers compare same-title versions locally without revealing hidden words or changing the draft', async () => {
    const original = board(), edited = board();
    const local = 'data:image/png;base64,iVBORw0KGgo=';
    original.words[0].image = local;
    original.words[1].image = 'https://example.invalid/remote.png';
    original.words[2].image = local;
    edited.pages[1].words[0] = word('Bird');
    const time = Date.parse('2026-12-27T15:15:21Z');
    const rows = [edited, original].map((b, i) => ({
      id: 'save-' + i, boardId: 'daily', title: 'Familiar', time: time - i * 1000, kind: 'version', board: b
    }));
    put('alloSymbolBoardRecovery__a', rows);
    await load(); await input('Board title', 'Still working'); await click('Toggle saved boards gallery'); await chooseLibrary('Versions');
    const cards = all('.ss-saved-card'), timestamps = all('.ss-history-info small').map(el => el.textContent);
    expect(new Set(timestamps).size).toBe(2);
    expect(all('.ss-history-words')).toHaveLength(0);
    for (const card of cards) {
      const info = card.querySelector('.ss-history-info').id;
      expect(card.querySelector('summary').getAttribute('aria-describedby')).toBe(info);
      expect(byText('Restore as a copy', card).getAttribute('aria-describedby')).toBe(info);
      const summary = card.querySelector('summary');
      await step(() => { const d = card.querySelector('details'); d.open = true; d.dispatchEvent(new Event('toggle')); });
      summary.focus();
      for (const shiftKey of [false, true]) {
        const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, shiftKey });
        await step(() => summary.dispatchEvent(tab));
        expect(tab.defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(summary);
      }
    }
    const [recent, previous] = all('.ss-history-words');
    expect(recent.textContent).toContain('Bird'); expect(recent.textContent).not.toContain('Dog');
    expect(previous.textContent).toContain('Dog'); expect(previous.textContent).toContain('Please help me');
    expect(previous.textContent).not.toContain('Pineapple');
    expect([...previous.querySelectorAll('img')].map(img => img.src)).toEqual([local]);
    expect(previous.querySelector('audio,button')).toBeNull();
    expect(by('Board title').value).toBe('Still working');
    expect(archived()).toEqual(rows); expect(activeBoards()).toHaveLength(1); expect(stored('alloAACUsage__a')).toEqual([]);
    await click('Profile: Beta'); expect(all('.ss-history-words')).toHaveLength(0);
  });

  it('keeps recovery available after a missing archived preview without changing the saved library', async () => {
    const entry = { id: 'missing', boardId: 'daily', title: 'Familiar', time: Date.now(), kind: 'deleted', archived: true };
    put('alloSymbolBoardRecovery__a', [entry]); await mount(); await click('Toggle saved boards gallery'); await chooseLibrary('Recently deleted');
    const d = host.querySelector('.ss-history-preview');
    await step(() => { d.open = true; d.dispatchEvent(new Event('toggle')); });
    expect(d.textContent).toContain('Cannot open this version');
    await step(() => { d.open = false; d.dispatchEvent(new Event('toggle')); });
    expect(d.textContent).not.toContain('Cannot open this version');
    expect(archived()).toEqual([entry]); expect(activeBoards()).toEqual([]);
  });

  it('retains the last removed board and reconnects its Visual Packs after a reload', async () => {
    put('alloActivitySets__a', [{ id: 'pack', title: 'Morning pack', boardIds: ['one','daily','two'] }]);
    await load(); await click('Toggle saved boards gallery'); await click('Delete saved board Familiar');
    expect(document.querySelector('[data-symbol-studio-dialog]').textContent).toContain('Morning pack');
    await decision('Cancel'); expect(activeBoards()).toHaveLength(1);
    await click('Delete saved board Familiar'); await decision('Move to Recently deleted');
    expect(activeBoards()).toHaveLength(0); expect(stored('alloActivitySets__a')[0].boardIds).toEqual(['one','two']);
    expect(by('Remove Help from board')).toBeTruthy();
    await remount(); await click('Toggle saved boards gallery'); await chooseLibrary('Recently deleted'); await click(byText('Restore'));
    expect(activeBoards()[0].id).toBe('daily'); expect(archived()).toHaveLength(0);
    expect(stored('alloActivitySets__a')[0].boardIds).toEqual(['one','daily','two']);
  });

  it('rolls back deletion if the pack write fails', async () => {
    put('alloActivitySets__a', [{ id: 'pack', title: 'Morning pack', boardIds: ['daily'] }]);
    await load(); await click('Toggle saved boards gallery');
    const native = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (k,v) {
      if (k === 'alloActivitySets__a') throw Error('Quota'); native.call(this,k,v);
    });
    await click('Delete saved board Familiar'); await decision('Move to Recently deleted');
    expect(archived()).toHaveLength(0); expect(activeBoards()[0].id).toBe('daily');
    expect(stored('alloActivitySets__a')[0].boardIds).toEqual(['daily']);
  });
});
describe('Learner access presets', () => {
  async function start() { await click('Toggle saved boards gallery'); await click('Use board in AAC mode'); }
  async function settings() { await click(host.querySelector('.ss-use-tools-toggle')); await click('Direct-select motor access settings'); }
  const gesture = (el, type) => step(() => el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, detail: 1 })));
  const tapSetting = 'Choose what happens when a communication cell is tapped';

  it('keeps voice, tap, dwell, prediction and scan selections with the learner, never in a shared device override', async () => {
    put('alloAACTapBehavior', 'compose-only');
    put('alloSymbolBoards__a', [board()]); put('alloSymbolBoards__b', [board()]); await mount();
    await start(); await settings(); expect(by(tapSetting).value).toBe('compose-only');
    const prior = window.__alloPlaybackRate;
    await input('Hold dwell time', '500'); await input(tapSetting, 'speak-only'); await input('AAC speech rate','0.75');
    expect(window.__alloPlaybackRate).toBe(prior);
    expect(stored('alloAACTapBehavior')).toBe('compose-only'); expect(stored('alloSymbolAccess__a').motor.holdMs).toBe(500);
    await click('Exit AAC mode'); await click('Start scanning mode'); await input('Scanning speed','3000');
    await click('Switch to manual scanning'); expect(stored('alloSymbolAccess__a').manual).toBe(true);
    await remount(); await click('Profile: Beta'); await start(); await settings();
    expect(by('Hold dwell time').value).toBe('0'); expect(by('AAC speech rate').value).toBe('1'); expect(by(tapSetting).value).toBe('compose-only');
    await click('Exit AAC mode'); await click('Start scanning mode'); expect(by('Scanning speed').value).toBe('2000');
    await remount(); await click('Profile: Alpha'); await start(); await settings();
    expect(by('Hold dwell time').value).toBe('500'); expect(by('AAC speech rate').value).toBe('0.75'); expect(by(tapSetting).value).toBe('speak-only');
    await click('Exit AAC mode'); await click('Start scanning mode'); expect(by('Scanning speed').value).toBe('3000');
    expect(by('Switch to automatic scanning')).toBeTruthy();
  });

  it('uses the same dwell and cancel logic for practice, home and pinned words without logging practice', async () => {
    put('alloAACTapBehavior','compose-only'); put('alloSymbolBoards__a',[board()]); await mount(); await start(); await settings();
    await input('Hold dwell time','500'); vi.useFakeTimers();
    try {
      const practice = host.querySelector('[data-ss-select="practice"]');
      const advance = ms => step(() => vi.advanceTimersByTime(ms));
      await gesture(practice,'pointerdown'); await advance(510); await gesture(practice,'pointerup'); await gesture(practice,'click');
      expect(host.querySelector('.ss-access-practice').textContent).toContain('Selections: 1');
      await click(host.querySelector('.ss-use-tools-toggle'));
      const word = host.querySelector('.ss-use-grid [data-use-slot="0"]');
      await gesture(word,'pointerdown'); await advance(100); await gesture(word,'pointerup'); await gesture(word,'click'); await advance(510);
      await click(all('.ss-use-pages [role="tab"]')[1]);
      const pinned = host.querySelector('[data-pinned-core-row] button');
      await gesture(pinned,'pointerdown'); await gesture(pinned,'pointercancel'); await advance(510);
      await gesture(pinned,'pointerdown'); await gesture(pinned,'pointerup'); await gesture(pinned,'click'); await advance(510);
      expect(host.querySelector('.ss-use-words').getAttribute('aria-label')).toContain('empty');
      await gesture(pinned,'pointerdown'); await advance(510); await gesture(pinned,'pointerup'); await gesture(pinned,'click');
      expect(host.querySelector('.ss-use-words').getAttribute('aria-label')).toBe('Sentence strip - Please help me');
      await click('Exit AAC mode'); expect(stored('alloAACUsage__a').a.sessions.at(-1).entries).toHaveLength(1);
    } finally { vi.useRealTimers(); }
  });
});
describe('Device classroom sharing', () => {
  function original() {
    const b = board();
    Object.assign(b, { teacherNote: 'private plan', fctGoal: 'private goal', speechAudioRef: 'private-cache' });
    Object.assign(b.words[0], { image: 'data:image/png;base64,QUJD', audioData: 'data:audio/webm;base64,R0hJ', assetId: 'private-asset' });
    Object.assign(b.words[2], { image: 'data:image/png;base64,SURF', audioData: 'data:audio/webm;base64,UElO' });
    return b;
  }
  async function prepare() {
    put('alloStudentProfiles', ['Alpha','Beta','Gamma'].map((name, i) => ({ name, id: 'abc'[i] })));
    put('alloSymbolBoards__a', [original()]); await mount(); await click('Toggle saved boards gallery');
  }
  async function review(kind) { await click(byText(kind, host.querySelector('.ss-saved-card'))); }
  const finish = async kind => {
    await click(host.querySelector('.ss-handoff-check input')); await click(byText(kind, host.querySelector('.ss-handoff-check')));
  };
  it('copies into the destination library, with fresh folder targets and no source-only fields', async () => {
    put('alloSymbolBoards__b', [{ id: 'other', title: 'Familiar', teacherNote: 'preserve me' }]);
    await prepare(); await review('Copy to learner');
    expect(host.querySelector('.ss-board-handoff').textContent).not.toContain('Pineapple');
    expect(host.querySelector('.ss-handoff-check button').disabled).toBe(true);
    await click(host.querySelector('[name="ss-recipients"]'));
    expect(by('Include recording for Help').checked).toBe(false);
    expect(by('Include picture for Help').checked).toBe(false);
    await finish('Copy to learner');
    const [copy, previous] = activeBoards('b');
    expect(previous.teacherNote).toBe('preserve me'); expect(copy.title).toBe('Familiar (2)');
    expect(copy.profileId).toBe('b'); expect(copy.id).not.toBe('daily'); expect(copy.words[0].spokenText).toBe('Please help me');
    expect(copy.words[4].linkToPageId).toBe(copy.pages[1].id); expect(copy.pages[1].id).not.toBe('animals');
    expect(copy.words[2].isSpacer).toBe(true); expect(JSON.stringify(copy)).not.toMatch(/private|Pineapple|data:|speechAudioRef/);
    expect(activeBoards()[0]).toEqual(original());
    await click('Profile: Beta'); await click('Toggle saved boards gallery'); await click('Load');
    expect(by('Board title').value).toBe('Familiar (2)');
  });
  it('shares an approved snapshot with two learners and withdraws it without deleting independent work', async () => {
    await prepare(); await review('Share with learners');
    for (const person of all('[name="ss-recipients"]')) await click(person);
    await click('Include picture for Help'); await click('Include recording for Help');
    await finish('Share with learners');
    const [item] = stored('alloSymbolClassBoards');
    expect(item.recipients).toEqual(['b','c']); expect(item.board.words[0].audioData).toContain('R0hJ');
    expect(item.board.words[0].image).toContain('QUJD'); expect(JSON.stringify(item.board)).not.toMatch(/private|Pineapple|SURF|UElO/);
    await click('Profile: Beta'); await click('Toggle saved boards gallery');
    expect(by('Load')).toBeNull(); expect(host.querySelector('.ss-readonly')).toBeTruthy();
    await click('Use board in AAC mode'); expect(by('Animals')).toBeNull(); expect(host.querySelector('.ss-use-grid')).toBeTruthy(); await click('Exit AAC mode');
    await click('Profile: Gamma'); await click('Toggle saved boards gallery'); await click('Start scanning mode');
    expect(host.querySelector('.ss-scan-player')).toBeTruthy();
    await remount(); await click('Profile: Alpha'); await click('Toggle saved boards gallery');
    await review('Copy to learner'); await click(host.querySelector('[name="ss-recipients"]')); await finish('Copy to learner');
    await click(byText('Stop sharing')); await decision('Stop sharing');
    expect(stored('alloSymbolClassBoards')).toHaveLength(0); expect(activeBoards('b')).toHaveLength(1); expect(activeBoards('c')).toHaveLength(0);
    await click('Profile: Gamma'); expect(by('Toggle saved boards gallery')).toBeNull();
  });
  it('stops showing a withdrawn read-only board in a running class without saving a trial', async () => {
    await prepare(); await review('Share with learners');
    await click(host.querySelector('[name="ss-recipients"]')); await finish('Share with learners');
    await click(host.querySelector('.ss-start-class')); await input('Learner','b');
    expect(by('Communication board').selectedOptions[0].textContent).toContain('Shared');
    await click(byText('Start communication')); expect(host.querySelector('.ss-use-grid')).toBeTruthy();
    await step(() => {
      put('alloSymbolClassBoards', []);
      window.dispatchEvent(new window.StorageEvent('storage', { key: 'alloSymbolClassBoards', newValue: '[]' }));
    });
    expect(host.querySelector('.ss-use-grid')).toBeNull();
    expect(host.textContent).toContain('This shared board is no longer available.');
    expect(host.textContent).not.toContain('Familiar');
    expect(localStorage.getItem('alloAACUsage__b')).toBeNull();
  });
  it('reuses a teacher template across profiles and preserves boards already created', async () => {
    await prepare(); await review('Save as template'); await finish('Save as template');
    await click('Profile: Beta'); await click('Toggle saved boards gallery'); await chooseLibrary('Templates');
    await click(byText('Use template')); expect(activeBoards('b')[0].profileId).toBe('b');
    await click('Load'); await input('Board title', 'Beta board'); await click('Save');
    expect(stored('alloSymbolClassBoards')[0].board.title).toBe('Familiar');
    await click('Profile: Alpha'); await click('Toggle saved boards gallery'); await chooseLibrary('Templates');
    await click(byText('Delete template')); await decision('Delete template'); expect(stored('alloSymbolClassBoards')).toEqual([]);
    expect(activeBoards('b')[0].title).toBe('Beta board');
  });
  it('keeps the review open if the destination cannot be written and clears approval after edits', async () => {
    await prepare(); await review('Copy to learner'); await click(host.querySelector('[name="ss-recipients"]'));
    await click(host.querySelector('.ss-handoff-check input')); await click('Include picture for Help');
    expect(host.querySelector('.ss-handoff-check button').disabled).toBe(true);
    const native = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (k,v) {
      if (k === 'alloSymbolBoards__b') throw Error('Quota'); native.call(this,k,v);
    });
    await finish('Copy to learner');
    expect(host.querySelector('.ss-board-handoff')).toBeTruthy(); expect(activeBoards('b')).toEqual([]);
    expect(host.querySelector('.ss-library-note[role=status]').textContent).toContain('Could not save');
  });
});
describe('Language-aware learner controls', () => {
  const spanish = () => ({ id: 'es', title: 'Mis palabras', language: 'es-MX', cols: 2, words: [
    word('caminar', { category: 'verb' }), word('book', { translatedLabel: 'libro', originalLabel: 'book', category: 'noun' }),
    word('paraguas', { category: 'noun' }), word('Help', { hidden: true, translatedLabel: 'Ayuda' })
  ] });
  const options = () => all('[data-morphology-bar] button').slice(0, -1).map(el => el.textContent);
  it('matches the language of the board and avoids English or masked shortcuts, including the offline file', async () => {
    const b = spanish(); put('alloSymbolBoards__a', [b]); await mount();
    await click('Toggle saved boards gallery'); await click('Use board in AAC mode');
    expect(by('Hablar')).toBeTruthy();
    expect(by('Borrar todo')).toBeTruthy();
    await click('Frases rápidas');
    const expected = ['Sí','No','Espera','Necesito un descanso','Terminé'];
    expect(all('[data-quick-repair-bar] button').map(el => el.textContent)).toEqual(expected);
    expect(by('libro').getAttribute('role')).toBe('gridcell');
    expect(host.querySelector('.ss-use-grid').lang).toBe('es-MX');
    await click('Formas · caminar'); expect(options()).toEqual(['caminar','camino','caminé','caminando']);
    await click('Formas · libro'); expect(options()).toEqual(['libro','libros']);
    expect(by('Formas · paraguas')).toBeNull();
    const portable = I.buildPortableAACPackage(b);
    expect(JSON.stringify(portable)).not.toContain('Ayuda');
    const dom = new DOMParser().parseFromString(I.buildStandaloneAACHTML(portable), 'text/html');
    expect([...dom.querySelectorAll('#quick-repair-bar button')].map(el => el.textContent)).toEqual(expected);
    expect(dom.querySelector('#placeholder').textContent).toBe('Elige símbolos para crear un mensaje');
    expect(dom.querySelector('[aria-label="Hablar"]')).toBeTruthy();
  });
  it('preserves teacher-approved forms through autosave and handoff, and invalidates them on a word change', async () => {
    put('alloSymbolBoards__a', [spanish()]); await mount();
    await click('Toggle saved boards gallery'); await click('Load'); await click('Edit cell paraguas');
    await input('Approved word forms', 'mi paraguas, los paraguas, Mi paraguas');
    await remount(); await click('Edit cell paraguas');
    expect(by('Approved word forms').value).toContain('los paraguas');
    await click('Save'); await click('Toggle saved boards gallery'); await click('Use board in AAC mode');
    await click('Formas · paraguas'); expect(options()).toEqual(['paraguas','mi paraguas','los paraguas']);
    await click('Exit AAC mode'); await click(byText('Copy to learner', host.querySelector('.ss-saved-card')));
    expect(host.querySelector('.ss-board-handoff').textContent).toContain('mi paraguas');
    await click(host.querySelector('[name="ss-recipients"]')); await click(host.querySelector('.ss-handoff-check input'));
    await click(host.querySelector('.ss-handoff-check button'));
    expect(activeBoards('b')[0].words[2].formText).toBe('mi paraguas, los paraguas');
    await click('Load'); await click('Edit cell paraguas'); await input('Cell display label','sol');
    expect(by('Approved word forms').value).toBe('');
    await click('Save'); expect(JSON.stringify(I.buildPortableAACPackage(activeBoards()[0]))).not.toContain('mi paraguas');
  });
  it('offers six offline quick phrases in each board language and keeps unknown languages free of English rules', async () => {
    for (const language of 'en es fr de pt zh ar hi ja ko vi tl ru sw so my am'.split(' ')) {
      const doc = I.buildStandaloneAACHTML(I.buildPortableAACPackage({ ...spanish(), language, words: [word('test')] }));
      const bar = new DOMParser().parseFromString(doc,'text/html').querySelector('#quick-repair-bar');
      expect(bar.querySelectorAll('button')).toHaveLength(6);
      if (language !== 'en') expect(bar.textContent).not.toContain('I need a break');
    }
    put('alloSymbolBoards__a', [{ ...spanish(), language: 'fi' }]); await mount();
    await click('Toggle saved boards gallery'); await click('Use board in AAC mode');
    expect(by('Toggle quick repair phrases bar')).toBeNull(); expect(host.querySelector('.ss-use-forms')).toBeNull();
  });
});
describe('Start Class classroom route', () => {
  const action = text => click(byText(text));
  async function setup(b = board(), overrides) {
    if (b) put('alloSymbolBoards__a', [b]);
    await mount(overrides); await click(host.querySelector('.ss-start-class'));
  }
  it('checks links, text-only words, pictures, blank pages and speech without mutating the draft', async () => {
    const b = board();
    b.pages[1].words[0].textOnly = true; b.words[4].linkToPageId = 'gone';
    b.pages.push({ id: 'extra', title: 'Empty section', words: [] });
    await setup(b);
    expect(document.activeElement.id).toBe('ss-class-title');
    const report = host.querySelector('.ss-class-check').textContent;
    expect(report).toContain('Missing pictures (3)'); expect(report).toContain('Empty section');
    expect(report).toContain('Folders without a usable destination'); expect(report).toContain('Animals');
    expect(report).not.toContain('Pineapple'); expect(report).not.toContain('Dog');
    expect(report).toContain('Saved audio');
    await action('Back to Studio'); expect(document.activeElement).toBe(host.querySelector('.ss-start-class'));
  });
  it('rehearses the real AAC player privately, asks before ending live communication and reports selections', async () => {
    const provider = vi.fn(async () => null);
    await setup(board(), { onCallTTS: provider });
    await action('Preview as learner');
    expect(host.querySelector('.ss-use-grid')).toBeTruthy();
    expect(host.querySelector('.ss-use-tools-toggle')).toBeNull();
    await click(host.querySelector('[data-use-slot="0"]')); await action('Back to setup');
    expect(provider).not.toHaveBeenCalled(); expect(localStorage.getItem('alloAACUsage__a')).toBeNull();
    expect(localStorage.getItem('alloSymbolFamiliarity__a')).toBeNull();
    expect(document.activeElement).toBe(byText('Preview as learner'));
    await action('Start communication');
    await click('Toggle quick repair phrases bar'); await click('Speak quick phrase: Wait');
    await click(host.querySelector('[data-use-slot="0"]')); await action('Finish session');
    await decision('Keep communicating'); expect(host.querySelector('.ss-use-words').textContent).toContain('Please help me');
    await action('Finish session'); await decision('Finish session');
    expect(host.querySelector('.ss-class-result')).toBeTruthy();
    expect(all('.ss-class-stats strong').map(el => el.textContent)).toEqual(['1','1','1']);
    expect(stored('alloAACUsage__a').a.sessions[0].entries).toEqual([
      expect.objectContaining({ eventType: 'speech_request', length: 1 }), expect.objectContaining({ label: 'Please help me' })
    ]);
    await action('Back to Studio'); expect(host.querySelector('.ss-class-room')).toBeNull();
  });
  it('selects a different learner with their own switch preferences, scans and finishes without a trial', async () => {
    put('alloSymbolBoards__b', [{ ...board(), title: 'Only for Beta' }]);
    put('alloSymbolAccess__b', { mode: 'scan', manual: true, scanSpeed: 3000 });
    await setup(); await input('Learner', 'b');
    expect(host.textContent).toContain('Only for Beta'); expect(host.textContent).not.toContain('Familiar');
    expect(byText('Switch scanning').getAttribute('aria-pressed')).toBe('true');
    await action('Preview as learner');
    expect(by('Scanning speed')).toBeNull(); expect(by('Advance to next cell')).toBeTruthy();
    await click(host.querySelector('[data-scan-page-row] button')); await action('Back to setup');
    await action('Start communication'); await click(host.querySelector('[data-scan-page-row] button'));
    await action('Finish session'); await decision('Finish session');
    expect(host.querySelector('.ss-class-stats strong').textContent).toBe('1');
    expect(localStorage.getItem('alloAACUsage__b')).toBeNull();
    expect(localStorage.getItem('alloSymbolIEPGoals__b')).toBeNull();
    await action('Start another session'); await input('Learner', 'a'); expect(host.textContent).toContain('Familiar');
    expect(byText('Touch or keyboard').getAttribute('aria-pressed')).toBe('true');
  });
  it('works from an unsaved board, handles no usable choices, and keeps a clean route back to build', async () => {
    await setup(null); expect(byText('Start communication')).toBeFalsy();
    await action('Open Board Builder'); await input('New board cell word','Music'); await click('Add cell to board');
    await click(host.querySelector('.ss-start-class')); expect(by('Communication board').selectedOptions[0].textContent).toContain('Current draft');
    await action('Start communication'); await action('Finish session'); await decision('Finish session'); await action('Back to Studio');
    expect(by('Remove Music from board')).toBeTruthy(); expect(activeBoards()).toEqual([]);
  });
  it('names switch controls in the board language and gives keyboard focus back to scanning', async () => {
    put('alloSymbolAccess__a', { mode: 'scan', manual: true });
    await setup({ id: 'one', title: 'La clase', language: 'es-MX', words: [word('agua')], cols: 2 });
    expect(host.querySelector('.ss-class-check').textContent).toContain('1 choice · 1 page');
    await action('Start communication');
    const scan = host.querySelector('.ss-scan-player');
    const key = (code, extra) => step(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {
      key: code === 'Space' ? ' ' : code, code, bubbles: true, cancelable: true, ...extra
    })));
    expect(by('Pausar')).toBeTruthy();
    expect(scan.querySelector('#ss-scan-help').textContent).toContain('Espacio');
    scan.focus(); await key('Tab'); expect(document.activeElement).toBe(by('Siguiente'));
    await key('Tab', { shiftKey: true }); expect(document.activeElement).toBe(scan);
    await action('Finish session'); await decision('Keep communicating');
    expect(document.activeElement).toBe(scan);
    await key('Space'); await key('Space', { repeat: true });
    await action('Finish session'); await decision('Finish session');
    expect(host.querySelector('.ss-class-stats strong').textContent).toBe('1');
  });
  it('does not permit a class with only hidden or empty spaces', async () => {
    await setup({ id: 'blocked', title: 'Blank', words: [word('Hidden', { hidden: true }), word('', { isSpacer: true })] });
    expect(byText('Start communication').disabled).toBeTruthy(); expect(byText('Preview as learner').disabled).toBeTruthy();
    expect(host.textContent).toContain('Add a visible word');
  });
});
describe('Classroom ownership and board recovery', () => {
  it('loads stored pictures from the incoming learner and never moves a board, symbol or sequence to the next learner', async () => {
    const photo = 'data:image/png;base64,AA==';
    const store = I.createSymbolMediaStore();
    await store.put('m-classroom-photo', photo);
    for (const [id, name] of [['a', 'Morning'], ['b', 'Afternoon']]) {
      const cell = word(name, { id: 'one', image: id === 'b' ? 'ss-media://m-classroom-photo' : null });
      put('alloSymbolBoards__' + id, [{ id: 'familiar', title: name + ' board', words: [cell], cols: 2 }]);
      put('alloSchedules__' + id, [{ id: 'steps', title: name + ' routine', items: [cell] }]);
      put('alloSymbolGallery__' + id, [cell]);
    }
    await mount(); await click('Profile: Beta'); await click('Toggle saved boards gallery');
    expect(host.querySelector('.ss-saved-card h4').textContent).toBe('Afternoon board');
    await click('Load');
    expect(cells()[0].querySelector('img')?.getAttribute('src')).toBe(photo);
    await click('Profile: Alpha');
    if (!host.querySelector('.ss-saved-card')) await click('Toggle saved boards gallery');
    expect(host.querySelector('.ss-saved-card h4').textContent).toBe('Morning board');
    await click(host.querySelector('#ss-tab-symbols'));
    expect(host.querySelector('[data-bank-asset]').getAttribute('aria-label')).toContain('Morning');
    await click(host.querySelector('#ss-tab-schedule')); await click('Toggle saved sequences');
    expect(host.textContent).toContain('Morning routine');
    expect(host.textContent).not.toContain('Afternoon routine');
    expect(stored('alloSymbolBoards__b')[0].words[0].image).toBe('ss-media://m-classroom-photo');
  });

  it('never loads a device pointer as artwork and ignores an older read after switching learners', async () => {
    const photo = 'data:image/png;base64,QUJD';
    const item = word('Late picture', { image: 'ss-media://m-cold-shared' });
    put('alloSymbolBoards__b', [{ id: 'b', title: 'Photo board', cols: 2, words: [item] }]);
    put('alloSymbolGallery__b', [item]);
    put('alloSchedules__b', [{ id: 's', title: 'Photo steps', items: [item] }]);
    const reads = [];
    const db = { close() {}, transaction() { return { objectStore() { return { get(id) {
      const request = { result: { id, data: photo } };
      reads.push(() => request.onsuccess());
      return request;
    } }; } }; } };
    vi.stubGlobal('indexedDB', { open() {
      const request = { result: db };
      Promise.resolve().then(() => request.onsuccess());
      return request;
    } });
    try {
      await mount(); await click('Profile: Beta');
      expect(reads).toHaveLength(1);
      expect(host.querySelector('.ss-media-loading [role=status]').textContent).toContain('Symbol Bank');
      expect(host.querySelector('img[src^="ss-media:"]')).toBeNull();
      expect(by('Export all data as backup file').disabled).toBe(true);
      expect(by('Toggle saved boards gallery')).toBeNull();
      await click('Profile: Alpha'); await step(reads[0]);
      expect(host.querySelector('.ss-media-loading')).toBeNull();
      expect(host.textContent).not.toContain('Late picture');
      expect(by('Export all data as backup file').disabled).toBe(false);
      await click('Profile: Beta'); await click('Toggle saved boards gallery'); await click('Load');
      expect(cells()[0].querySelector('img').getAttribute('src')).toBe(photo);
      expect(reads).toHaveLength(1);
    } finally { db.onversionchange?.(); vi.unstubAllGlobals(); }
  });

  it('leaves the original large pictures in place if the device cannot store the media', async () => {
    const image = 'data:image/png;base64,' + 'AQID'.repeat(13000);
    const original = [{ id: 'photo', title: 'Class', cols: 2, words: [word('My desk', { image })] }];
    put('alloSymbolBoards__a', original);
    // A failed write can still populate the temporary in-memory cache.
    // It must never replace the durable copy with a temporary pointer.
    vi.stubGlobal('indexedDB', undefined);
    try {
      await mount();
      await click('Move large media to IndexedDB storage');
      expect(stored('alloSymbolBoards__a')).toEqual(original);
      expect(notify).toHaveBeenCalledWith(expect.stringMatching(/could not optimize/i), 'error');
    } finally { vi.unstubAllGlobals(); }
  });

  it('expires both directions of board history and pending text on every learner change', async () => {
    await load(); await click('Remove Stop from board'); await click('Remove Help from board'); await click('Undo last board edit');
    await input('Quick add word to board', 'Alpha only'); await input('Board title', 'Other private text');
    await click('Profile: Beta');
    expect(by('Undo last board edit').disabled).toBe(true); expect(by('Redo board edit').disabled).toBe(true);
    await step(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true })));
    expect(cells()).toHaveLength(0); expect(by('New board cell word').value).toBe('');
    await input('New board cell word', 'Beta only'); await click('Add cell to board');
    expect(by('Quick add word to board').value).toBe(''); await click('Save');
    expect(stored('alloSymbolBoards__b')[0].words.map(x => x.label)).toEqual(['Beta only']);
    await click('Profile: Alpha'); expect(by('Remove Help from board')).toBeTruthy();
    expect(by('Undo last board edit').disabled).toBe(true);
  });

  it('undoes a quick add on its original page without transplanting a row to another page', async () => {
    await load(); await input('Quick add word to board', 'Tulip'); await click('Add word to board');
    await click('Animals board page, position 2 of 2'); expect(cells()).toHaveLength(2);
    await click('Undo last board edit'); expect(cells()).toHaveLength(5); expect(by('Remove Tulip from board')).toBeNull();
    await click('Redo board edit'); expect(by('Remove Tulip from board')).toBeTruthy();
    await click('Save'); const edited = stored('alloSymbolBoards__a')[0];
    expect(edited.pages[1].words.map(x => x.label)).toEqual(['Dog','Cat']);
    await click('Toggle saved boards gallery'); await click('Load'); expect(by('Undo last board edit').disabled).toBe(true);
  });

  it('retains pinned words, hidden positions, folder targets, spoken labels and spacers through the real draft filter', async () => {
    await load(); await step(() => root.unmount()); root = null; await mount();
    const restore = saved.get('a').payload.board;
    expect(restore.pinCoreRow).toBe(true);
    expect(restore.pages[0].words).toMatchObject(board().words);
    expect(by('Pin Page 1 top row across pages').checked).toBe(true);
    expect(all('[data-masked-cell="true"]')).toHaveLength(1);
    await click('Pin Page 1 top row across pages'); await click('Save');
    expect(stored('alloSymbolBoards__a')[0].pinCoreRow).toBe(false);
  });

  it('keeps an existing routine when starting a new sequence from a lesson', async () => {
    const original = { id: 'morning', title: 'Morning', items: [word('Arrive'), word('Hang coat')] };
    put('alloSchedules__a', [original]);
    await mount({ initialTab: 'schedule', activeLessonText: '1. Read the book\n2. Draw a picture', activeLessonTitle: 'Reading' });
    await click('Toggle saved sequences'); await click('Load'); await click('Pull steps from active lesson');
    expect(by('Save').textContent).not.toMatch(/changes/i); await click('Save');
    const schedules = stored('alloSchedules__a'); expect(schedules).toHaveLength(2);
    expect(schedules[1]).toMatchObject(original); expect(schedules[0].title).toContain('Reading');
  });
});

describe('Reviewed layout on student destinations', () => {
  let live;
  beforeAll(() => {
    window.eval(readFileSync(resolve(process.cwd(), 'live_aac_module.js'), 'utf8'));
    live = window.AlloModules.LiveAac;
  });

  it('redacts masked content and preserves the same slots, valid folders and speech in every copy', () => {
    const b = board();
    Object.assign(b.words[2], { description: 'hidden clue', spokenText: 'hidden recording', image: 'data:image/png;base64,SGVsbG8=', assetId: 'masked-asset', audioData: 'data:audio/wav;base64,SGVsbG8=' });
    b.pages[1].words[1].linkToPageId = 'missing';
    const portable = I.buildPortableAACPackage(b, { includeCustomAudio: true });
    const shared = I.packBoardForShare(b);
    expect(JSON.stringify(shared)).not.toMatch(/Pineapple|hidden clue|hidden recording|masked-asset|SGVsbG8/);
    expect(shared).toMatchObject({ pinCoreRow: true, words: [{ spokenText: 'Please help me' }, {}, { hidden: true }, { isSpacer: true }, { linkToPageId: 'animals' }] });
    const received = live.readLive(live.buildLive(portable));
    const homework = live.serializeResourceForStudentPack({ type: 'aac-board', id: 'class', data: portable }, { stripUndefined: value => JSON.parse(JSON.stringify(value)) });
    for (const pkg of [portable, received.package, live.buildLocal(portable, 'local').package, homework.data, live.buildLive({ ...b, type: 'board' }).package]) {
      expect(JSON.stringify(pkg)).not.toMatch(/Pineapple|hidden clue|hidden recording|masked-asset|SGVsbG8/);
      expect(pkg.board.pinCoreRow).toBe(true);
      expect(pkg.pages[0].cells).toMatchObject([{ vocalLabel: 'Please help me' }, {}, { index: 2, hidden: true, displayLabel: '' }, { index: 3, isSpacer: true }, { linkToPageId: 'animals' }]);
      expect(pkg.pages[1].cells[1].linkToPageId).toBeUndefined();
    }
    expect(b.words[2].label).toBe('Pineapple');
    expect(I.buildStandaloneAACHTML(portable)).not.toContain('Pineapple');
    const paper = new DOMParser().parseFromString(I.buildBoardPrintHtml({ ...b, layout: 'flipbook' }), 'text/html');
    expect(paper.body.textContent).not.toContain('Pineapple');
    expect(paper.querySelectorAll('[data-motor-slot="empty"]')).toHaveLength(2);
    expect(paper.querySelectorAll('section')[1].textContent).toMatch(/Help.*Stop.*Dog.*Cat/);
  });

  it('starts each new board sheet before its header and keeps credits with the last grid when they fit', () => {
    const b = board();
    const parts = I.buildBoardPrintHtml({ ...b, parts: true, layout: 'flipbook', creditLine: 'Sample art' });
    expect(parts.css).toContain('.page-break~.page-break{page-break-before:always;break-before:page}');
    expect(parts.css).not.toContain('page-break-after:always');
    const book = new DOMParser().parseFromString(parts.body + parts.body, 'text/html');
    expect(book.querySelectorAll('.page-break ~ .page-break')).toHaveLength(3);
    expect(book.querySelectorAll('.page-break + .credits')).toHaveLength(2);
    expect(Array.from(book.querySelectorAll('.folio'), n => n.textContent)).toEqual(['1 / 2', '2 / 2', '1 / 2', '2 / 2']);
    expect(book.querySelector('.lbl small').textContent).toBe('↪ Page 2');
    expect(book.querySelectorAll('.pinned .cell')).toHaveLength(4);
    const selected = new DOMParser().parseFromString(I.buildBoardPrintHtml({ ...b, activePageIdx: 1 }), 'text/html');
    expect(selected.querySelector('.folio').textContent).toBe('2 / 2');
    expect(selected.querySelectorAll('.page-break')).toHaveLength(1);
    expect(I.buildBoardPrintHtml({ words: [word('Hi')] })).not.toContain('class="folio"');
  });

  it('offers a safe whole board and a numbered single page without carrying over teacher-only printing', async () => {
    const outputs = [];
    vi.spyOn(window, 'open').mockImplementation(() => ({
      document: { images: [], open() {}, close() {}, write(html) { outputs.push(new DOMParser().parseFromString(html, 'text/html')); } },
      focus() {}, print() {}
    }));
    await load(); await click(host.querySelector('.ss-open-print'));
    const whole = host.querySelector('.ss-print-all');
    expect(whole.textContent).toContain('All 2 pages');
    expect(by('Print · Page 1')).toBeTruthy();
    await input('Cell size', 'large');
    await click(host.querySelector('.ss-open-print-options'));
    const mask = 'Hide masked cells when printing';
    await click(mask); expect(by(mask).checked).toBe(false);
    await click('Print with selected PECS or book layout');
    expect(outputs[0].body.textContent).toContain('Pineapple');
    await click(whole); await click('Print · Page 1');
    expect(outputs[1].querySelectorAll('.page-break')).toHaveLength(2);
    expect(outputs[1].querySelector('.pinned').textContent).toContain('Help');
    expect(outputs[2].querySelectorAll('.page-break')).toHaveLength(1);
    for (const paper of outputs.slice(1)) {
      expect(paper.body.textContent).not.toContain('Pineapple');
      expect(paper.querySelector('style').textContent).toContain('min-height:240px');
    }
    await click(host.querySelector('.ss-open-print-options'));
    await click(host.querySelector('.ss-open-print-options'));
    expect(by(mask).checked).toBe(true);
  });

  it('shows a distinct folder destination once, escaped and in the board direction', () => {
    const b = board();
    b.pages[1].title = 'Pets <NEW>';
    const paper = new DOMParser().parseFromString(I.buildBoardPrintHtml({ ...b, direction: 'rtl' }), 'text/html');
    const link = paper.querySelector('.lbl small');
    expect(link.dir).toBe('rtl');
    expect(link.textContent).toBe('↩ Page 2 · Pets <NEW>');
    expect(link.querySelector('new')).toBeNull();
  });

  it('prints the chosen size and only omits visual labels when there is a picture to replace them', () => {
    const sample = 'data:image/png;base64,VFdP';
    const words = [word('Picture', { image: sample }), word('Text only'), word('Secret', { hidden: true, image: sample }), word('', { isSpacer: true })];
    const html = I.buildBoardPrintHtml({ words, textSize: 17, labelPos: 'none', cellHeight: 144 });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect(doc.querySelector('style').textContent).toMatch(/\.lbl\{[^}]*font-size:17px/);
    expect(doc.querySelector('style').textContent).toContain('min-height:144px');
    expect(doc.querySelector('.cell img').alt).toBe('Picture');
    expect(doc.querySelector('.cell .lbl')?.textContent).toBe('Text only');
    expect(doc.querySelectorAll('.empty-slot')).toHaveLength(2);
    expect(html).not.toContain('Secret');
    expect(I.buildBoardPrintHtml({ words, labelPos: 'above' })).toMatch(/Picture<\/span><img/);
  });
  it('preserves the same wide-grid coordinates in print, offline, local, live and Visual Pack deliveries', () => {
    const b = board(); b.cols = b.pages[0].cols = 10;
    b.words.push(...Array.from({ length: 6 }, (_, n) => word('Item ' + n)));
    const pack = I.buildPortableAACPackage(b);
    for (const copy of [pack, live.buildLocal(pack, 'local').package, live.readLive(live.buildLive(pack)).package]) {
      expect(copy.pages[0].cols).toBe(10);
      expect(copy.pages[0].cells[10]).toMatchObject({ row: 1, col: 0 });
    }
    expect(I.packBoardForShare(b).pages[0].cols).toBe(10);
    const paper = new DOMParser().parseFromString(I.buildBoardPrintHtml(b), 'text/html');
    expect(paper.querySelector('.grid').getAttribute('style')).toContain('repeat(10');
    const file = new DOMParser().parseFromString(I.buildStandaloneAACHTML(pack), 'text/html');
    expect(file.querySelectorAll('#page-1 [data-pinned-core-row] .board-slot')).toHaveLength(10);
  });

  it('carries a single credit for repeated visible artwork into the learner view and printable file', async () => {
    const b = board(), data = 'data:image/png;base64,QUJD';
    const credit = { set: 'Sample art', author: 'Illustrator', license: 'CC BY-SA 4.0', licenseUrl: 'https://example.test/license' };
    b.words.slice(0, 3).forEach(c => { c.image = data; });
    const pack = I.buildPortableAACPackage(b, { creditFor: c => c.hidden ? { ...credit, author: 'Masked credit' } : credit });
    const payload = live.readLive(live.buildLive(pack));
    root = createRoot(host);
    await step(() => root.render(React.createElement(live.LiveAacBoardDialog, { payload })));
    const lines = all('[data-aac-picture-credits] li');
    expect(lines).toHaveLength(1);
    expect(lines[0].textContent).toContain('Illustrator');
    const create = URL.createObjectURL, revoke = URL.revokeObjectURL;
    let blob;
    URL.createObjectURL = b => { blob = b; return 'blob:test'; }; URL.revokeObjectURL = () => {};
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      await click(host.querySelector('[data-live-aac-export-html]'));
      const html = await new Promise((ok, fail) => {
        const reader = new FileReader(); reader.onload = () => ok(reader.result); reader.onerror = fail; reader.readAsText(blob);
      });
      const file = new DOMParser().parseFromString(html, 'text/html');
      expect(file.querySelector('footer').textContent).toContain('Illustrator');
      expect(file.querySelector('footer').textContent).toContain(credit.licenseUrl);
      expect(html).not.toContain('Masked credit');
      expect(file.querySelectorAll('.board-page')[0].querySelectorAll('footer li')).toHaveLength(1);
    } finally { URL.createObjectURL = create; URL.revokeObjectURL = revoke; }
  });

  it('scans a lesson page with no folder and returns home with a single switch', async () => {
    const b = board(); b.pages[1].cols = 3; b.words.pop();
    const payload = live.readLive(live.buildLive(I.buildPortableAACPackage(b)));
    const speak = vi.fn();
    root = createRoot(host);
    await step(() => root.render(React.createElement(live.LiveAacBoardDialog, { payload, onSpeak: speak })));
    const active = () => host.querySelector('[aria-current="true"]');
    const key = (key, repeat = false) => step(() => document.dispatchEvent(new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true })));
    vi.useFakeTimers({ toFake: ['setInterval','clearInterval'] });
    const tick = n => step(() => vi.advanceTimersByTime(1400 * n));
    try {
      await click(host.querySelector('[data-aac-scan-toggle]'));
      await tick(2);
      expect(active().textContent).toContain('Next page');
      await key('3'); expect(host.textContent).not.toContain('Dog');
      await key(' '); expect(active().textContent).toContain('Help');
      expect(host.textContent).toContain('Dog');
      await key(' ', true); expect(speak).not.toHaveBeenCalled();
      await tick(4);
      expect(active().textContent).toContain('Home');
      await key('Enter'); expect(host.textContent).not.toContain('Dog');
      expect(speak).not.toHaveBeenCalled();
      await key(' '); expect(speak.mock.calls.at(-1)[0]).toBe('Please help me');
      await click(host.querySelector('[data-aac-scan-toggle]'));
    } finally { vi.useRealTimers(); }
  });

  it('honors the same folder, pinned row and non-speaking slots on click, number keys and scanning', async () => {
    const b = board(); b.pages[1].cols = 3;
    const payload = live.readLive(live.buildLive(I.buildPortableAACPackage(b)));
    const speak = vi.fn();
    root = createRoot(host);
    await step(() => root.render(React.createElement(live.LiveAacBoardDialog, { payload, onSpeak: speak })));
    const buttons = () => all('[data-aac-cell]');
    const key = (key) => step(() => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })));
    expect(buttons().map(x => x.disabled)).toEqual([false, false, true, true, false]);
    expect(host.textContent).not.toContain('Pineapple');
    await key('3');
    expect(speak).not.toHaveBeenCalled();
    expect(buttons().map(el => el.getAttribute('aria-label').split(',')[0])).toEqual(['Help', 'Stop', 'Dog', 'Cat']);
    await click(buttons()[0]); expect(speak.mock.calls[0][0]).toBe('Please help me');
    await key('ArrowLeft'); await click(buttons()[4]); expect(speak).toHaveBeenCalledTimes(1);
    expect(buttons()[2].textContent).toContain('Dog');
    await key('ArrowLeft');
    await click(all('button').find(el => el.textContent === 'Start scanning'));
    await key('Enter'); expect(speak.mock.calls.at(-1)[0]).toBe('Please help me');
  });
});

describe('Files shared between teachers', () => {
  async function receive(field, file, ready) {
    const el = host.querySelector(field); expect(el).toBeTruthy();
    Object.defineProperty(el, 'files', { value: [file], configurable: true });
    await act(async () => {
      el.dispatchEvent(new Event('change', { bubbles: true }));
      await vi.waitFor(ready, { timeout: 3000, interval: 20 });
    });
  }

  it('remaps folder destinations with the pages when importing a Visual Pack', async () => {
    const data = I.buildVisualPackEnvelope({ id: 'daily-pack', title: 'Daily', boardIds: ['daily'] }, [], [board()], []);
    await mount({ initialTab: 'books' });
    const current = () => stored('alloSymbolBoards__a')[0];
    await receive('input[accept*="visual-pack"]', new File([JSON.stringify(data)], 'daily.json'), () => expect(current(), JSON.stringify(notify.mock.calls)).toBeTruthy());
    const raw = current();
    expect(raw.pinCoreRow).toBe(true);
    expect(raw.pages[1].id).not.toBe('animals');
    expect(raw.words[4].linkToPageId).toBe(raw.pages[1].id);
    expect(raw.pages[0].words[4].linkToPageId).toBe(raw.pages[1].id);
    expect(raw.pages[0].words[2]).toMatchObject({ hidden: true, label: '' });
    expect(raw.pages[0].words[0].spokenText).toBe('Please help me');
  });

  it('opens the exported OBZ file again without duplicating pinned words or moving any grid position', async () => {
    const JSZip = require('jszip');
    const prior = window.JSZip;
    window.JSZip = JSZip;
    let bytes;
    const generate = JSZip.prototype.generateAsync;
    vi.spyOn(JSZip.prototype, 'generateAsync').mockImplementation(async function (opts) {
      bytes = await generate.call(this, { ...opts, type: 'uint8array' });
      return new Blob([bytes], { type: 'application/obz' });
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const create = URL.createObjectURL;
    URL.createObjectURL = () => 'blob:test';
    try {
      await load(); await click('Toggle saved boards gallery');
      await click('Export all pages as Open Board Format set for Cboard');
      await vi.waitFor(() => expect(bytes).toBeTruthy(), { timeout: 4000 });
      const unpacked = await JSZip.loadAsync(bytes);
      const page = async i => JSON.parse(await unpacked.file('boards/board_' + i + '.obf').async('string'));
      const home = await page(0), other = await page(1);
      expect(home.grid.order[1]).toEqual([null, null]);
      expect(home.buttons[0].vocalization).toBe('Please help me');
      expect(home.buttons[2].load_board.id).toBe(other.id);
      expect(other.buttons.map(b => b.label)).toEqual(['Help','Stop','Dog','Cat','Home']);
      expect(JSON.stringify(home)).not.toContain('Pineapple');
      await receive('input[accept*=".obz"]', { name: 'daily.obz', size: bytes.length, arrayBuffer: async () => bytes.buffer }, () => expect(stored('alloSymbolBoards__a'), JSON.stringify(notify.mock.calls)).toHaveLength(2));
      const copy = stored('alloSymbolBoards__a')[0];
      expect(copy.pinCoreRow).toBe(true);
      expect(copy.words[4].linkToPageId).toBe(copy.pages[1].id);
      expect(copy.pages[1].words.map(w => w.label)).toEqual(['Dog', 'Cat']);
    } finally {
      URL.createObjectURL = create; window.JSZip = prior;
    }
  });
});

it('only replaces a named routine when the teacher explicitly chooses it and confirms', async () => {
  const morning = { id: 'morning', title: 'Morning', items: [word('Arrive')] };
  put('alloSchedules__a', [morning]);
  await mount({ initialTab: 'schedule', activeLessonText: '1. Dog\n2. Cat\n3. Bird', activeLessonTitle: 'Animals' });
  await click('Toggle saved sequences'); await click('Load'); await click('Pull steps from active lesson');
  await click(all('button').find(el => el.textContent.includes('Update steps in “Morning”')));
  expect(stored('alloSchedules__a')).toEqual([morning]);
  await click(Array.from(document.querySelectorAll('button')).find(el => el.textContent === 'Replace steps'));
  const saved = stored('alloSchedules__a');
  expect(saved).toHaveLength(1); expect(saved[0]).toMatchObject({ id: 'morning', title: 'Morning' });
  expect(saved[0].items[0].label.toLowerCase()).toContain('dog');
});

describe('Offline picture matching and ownership', () => {
  const sample = 'data:image/png;base64,VFdP';
  let previous;
  beforeEach(() => { previous = window.AlloModules.SymbolBank; });
  afterEach(() => { window.AlloModules.SymbolBank = previous; });
  const animalLesson = '1. Dog\n2. Cat\n3. Bird\n4. Fish\n5. Frog\n6. Horse\n7. Rabbit\n8. Butterfly';
  const lookup = async (word) => ({ word, label: word, set: 'mulberry', dataUri: sample });

  it('applies only compiled paint for the bundled drawings and still rejects styled uploads', () => {
    const compiled = require(resolve(process.cwd(), 'dev-tools/build_symbol_studio_paint.cjs')).compileBundledPaint();
    const source = readFileSync(resolve(process.cwd(), 'symbol_studio_module.js'), 'utf8');
    const table = JSON.parse(source.match(/^  var SS_BUNDLED_PAINT = (.*);$/m)[1]);
    expect(table).toEqual(compiled);
    const banks = ['word_sounds_symbols_en.js', 'reading_symbols_ext_en.js'].map(name => require(resolve(process.cwd(), name)));
    for (const name of ['help','want','go','eat','play']) {
      const art = banks.map(bank => bank.get(name)).find(h => h?.svg?.includes('<style>'));
      expect(art, name).toBeTruthy();
      const dataUri = 'data:image/svg+xml,' + encodeURIComponent(art.svg);
      expect(I.portablePackImage(dataUri)).toBeNull();
      const uri = I.portableBankPicture({ ...art, dataUri });
      expect(uri).toMatch(/^data:image\/svg\+xml;base64,/);
      expect(atob(uri.split(',')[1])).not.toMatch(/<style|class="st\d/);
      expect(I.portableBankPicture({ ...art, dataUri, svg: art.svg + ' ' })).toBeNull();
    }
  });

  it('keeps duplicate labels separate, rejects guesses and stale or locked cells, and isolates a failed lookup', async () => {
    const pictureForWordAsync = vi.fn(async (label, opts) => {
      expect(opts.offlineOnly).toBe(true);
      if (label === 'I') return lookup('ice');
      if (label === 'rain') throw Error('Missing local file');
      return lookup(label);
    });
    const searchAsync = vi.fn(async () => [await lookup('ice')]);
    window.AlloModules.SymbolBank = { pictureForWordAsync, searchAsync };
    const items = ['I', 'dog', 'DOG', 'rain', 'stop', 'help'].map((label, i) => word(label, { id: 'x' + i }));
    const pairs = await I.resolveOfflineSymbolsBatch(items);
    expect(pictureForWordAsync).toHaveBeenCalledTimes(5); expect(searchAsync).not.toHaveBeenCalled();
    const changed = items.slice().reverse().map(c => c.label === 'stop' ? { ...c, label: 'go' } : c.label === 'help' ? { ...c, locked: true } : c);
    const result = I.mergePictureMatches(changed, pairs);
    expect(result.applied).toBe(2);
    expect(result.words.filter(c => c.image).map(c => c.id)).toEqual(['x2','x1']);
    window.AlloModules.SymbolBank = { searchAsync };
    expect(await I.resolveOfflineSymbol('I')).toBeNull();
  });

  it('moves focus to Review just once, then keeps it in the word field as pictures finish loading', async () => {
    let finish;
    window.AlloModules.SymbolBank = { pictureForWordAsync: () => new Promise(resolve => { finish = resolve; }) };
    await mount({ activeLessonText: '1. Dog' });
    by('Build board from active lesson').focus(); await click('Build board from active lesson');
    expect(document.activeElement).toBe(host.querySelector('.ss-command-review'));
    const inputField = by('Quick add word to board');
    inputField.focus();
    await step(() => finish(lookup('dog')));
    expect(cells()[0].querySelector('img')).toBeTruthy();
    expect(document.activeElement).toBe(inputField);
    window.AlloModules.SymbolBank = { pictureForWordAsync: async label => lookup(label) };
    await input('Quick add word to board', 'Cat');
    by('Add word to board').focus(); await click('Add word to board');
    expect(document.activeElement).toBe(inputField);
    await click('Save'); await click('Toggle saved boards gallery'); await click('Load');
    expect(document.activeElement).toBe(by('Preview student board'));
  });

  it('pictures an eight-word lesson and six numbered steps offline and favors the learner’s approved picture', async () => {
    const known = word('dog', { image: 'data:image/png;base64,QUJD', reviewStatus: 'approved' });
    put('alloSymbolGallery__a', [known]);
    const fn = vi.fn(lookup); window.AlloModules.SymbolBank = { pictureForWordAsync: fn };
    await mount({ activeLessonText: animalLesson });
    await click('Build board from active lesson');
    expect(all('[data-board-cell-id] img')).toHaveLength(8); expect(fn).toHaveBeenCalledTimes(7);
    expect(host.querySelector('img[alt="dog"]').src).toBe(known.image);
    await click('Save'); expect(stored('alloSymbolBoards__a')[0].words[0].assetId).toBe(known.id);
    await step(() => root.unmount()); root = null;
    await mount({ initialTab: 'schedule', activeLessonText: animalLesson });
    await click('Pull steps from active lesson'); expect(all('#ss-ps img')).toHaveLength(6);
  });

  it('uses approved alternate names before unreviewed exact matches and skips flagged pictures', async () => {
    const match = word('Puppy', { image: 'data:image/png;base64,QUJD', reviewStatus: 'approved', aliases: ['Dog'] });
    const fallback = word('Cat', { image: 'data:image/png;base64,AAAA', reviewStatus: 'needs_changes' });
    put('alloSymbolGallery__a', [word('Dog', { image: fallback.image }), match, fallback]);
    const fn = vi.fn(lookup); window.AlloModules.SymbolBank = { pictureForWordAsync: fn };
    await mount({ activeLessonText: animalLesson });
    await click('Build board from active lesson'); await click('Save');
    const [b] = stored('alloSymbolBoards__a');
    expect(b.words[0]).toMatchObject({ label: 'dog', image: match.image, assetId: match.id });
    expect(b.words[1]).toMatchObject({ label: 'cat', image: sample });
    expect(fn.mock.calls.map(c => c[0])).not.toContain('dog');
  });

  it('leaves folders, masks, deliberate text and locked cells out of picture requests, even on late results', async () => {
    const b = board();
    b.pages[0].words.push(word('Read', { textOnly: true }), word('Rain', { locked: true }));
    put('alloSymbolBoards__a', [b]);
    const fn = vi.fn(lookup); window.AlloModules.SymbolBank = { pictureForWordAsync: fn };
    await mount(); await click('Toggle saved boards gallery'); await click('Load');
    await click('Fill missing cells from offline symbol bank');
    expect(fn.mock.calls.map(c => c[0].toLowerCase())).toEqual(['help', 'stop']);
    await click('Save');
    expect(stored('alloSymbolBoards__a')[0].pages[0].words.map(w => !!w.image)).toEqual([true,true,false,false,false,false,false]);
    const items = b.pages[0].words.map(item => ({ item, hit: { image: sample } }));
    expect(I.mergePictureMatches(b.pages[0].words.map(w => ({ ...w, hidden: true })), items).applied).toBe(0);
  });

  it('fills all starter pages, leaving the unrelated first search result for I out of the board', async () => {
    window.AlloModules.SymbolBank = { pictureForWordAsync: async label => lookup(label === 'I' ? 'ice' : label) };
    await mount(); await click(all('button').find(el => el.getAttribute('aria-label')?.startsWith('Load multi-page starter:')));
    expect(document.activeElement).toBe(host.querySelector('.ss-command-review'));
    await click('Save');
    const [b] = stored('alloSymbolBoards__a');
    expect(b.pages[0].words[0]).toMatchObject({ label: 'I', image: null });
    for (const p of b.pages) {
      for (const c of p.words) expect(c.image, c.label).toBe(c.label === 'I' || c.linkToPageId ? null : sample);
    }
    const folder = b.pages[0].words.find(c => c.linkToPageId);
    const destination = b.pages.find(p => p.id === folder.linkToPageId);
    await click('Open page ' + destination.title);
    expect(cells().map(c => c.getAttribute('data-board-cell-id'))).toEqual(destination.words.map(c => c.id));
  });

  it('counts only applied pictures and ignores a fill completed after a rename or a learner switch', async () => {
    let finish;
    const later = () => new Promise(res => { finish = res; });
    window.AlloModules.SymbolBank = { pictureForWordAsync: later };
    const b = { id: 'one', title: 'One', cols: 2, words: [word('Dog'), word('Cat', { locked: true })] };
    put('alloSymbolBoards__a', [b]);
    await mount(); await click('Toggle saved boards gallery'); await click('Load');
    await click('Fill missing cells from offline symbol bank');
    await click('Edit cell Dog'); await input('Cell display label', 'Bird');
    await step(() => finish(lookup('Dog')));
    expect(all('[data-board-cell-id] img')).toHaveLength(0);
    expect(notify.mock.calls.at(-1)[0]).toContain('Added 0 pictures');
    await click('Fill missing cells from offline symbol bank'); const old = finish;
    await click('Profile: Beta'); await step(() => old(lookup('Bird')));
    expect(cells()).toHaveLength(0); expect(by('Undo last board edit').disabled).toBe(true);
    await click('Profile: Alpha'); window.AlloModules.SymbolBank = { pictureForWordAsync: lookup };
    await click('Fill missing cells from offline symbol bank');
    expect(all('[data-board-cell-id] img')).toHaveLength(1);
    expect(notify.mock.calls.at(-1)[0]).toContain('1 picture added');
    await click('Undo last board edit'); expect(all('[data-board-cell-id] img')).toHaveLength(0);
  });

  it('distinguishes duplicate pictures from unavailable ones and saves the successes', async () => {
    const d = I.OFFLINE_PRACTICE_DECKS[0];
    window.AlloModules.SymbolBank = { pictureForWordAsync: async w => w === d.words[0] || w === d.words[1] ? lookup(w) : null };
    await mount({ initialTab: 'quest' });
    const name = 'Load offline ' + d.label + ' practice deck';
    await click(name); await click(name);
    expect(stored('alloSymbolGallery__a')).toHaveLength(2);
    expect(notify.mock.calls.at(-1)[0]).toContain('0 added · 2 already present · 6 unavailable offline');
  });
});

describe('Lesson page, rehearsal and reviewed reuse', () => {
  const first = selector => host.querySelector(selector);
  const press = selector => click(first(selector));
  const type = async (selector, value) => {
    const el = first(selector); expect(el, selector).toBeTruthy();
    await step(() => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  let previous;
  beforeEach(() => {
    previous = window.AlloModules.SymbolBank;
    window.AlloModules.SymbolBank = { pictureForWordAsync: vi.fn(async () => null) };
    if (!window.AlloModules.LiveAac) window.eval(readFileSync(resolve(process.cwd(), 'live_aac_module.js'), 'utf8'));
  });
  afterEach(() => { window.AlloModules.SymbolBank = previous; });
  const open = async (b, extra = {}) => {
    put('alloSymbolBoards__a', [b]); await mount(extra); await click('Toggle saved boards gallery'); await click('Load');
  };
  const image = 'data:image/png;base64,VFdP';
  const recording = 'data:audio/webm;base64,YWJj';
  const sample = () => {
    const b = board();
    b.words[0].image = image;
    b.words[0].lessonPhrase = 'Teacher context only';
    b.words[0].audioData = recording;
    b.words[1].textOnly = true;
    return b;
  };
  const approve = async () => {
    await press('.ss-command-review');
    expect(all('.ss-review-line')).toHaveLength(2);
    await press('.ss-review-batch input'); await press('.ss-review-batch button');
    expect(stored('alloSymbolGallery__a').find(asset => asset.label === 'Help')).toMatchObject({ image, reviewStatus: 'approved' });
  };

  it('keeps original word and sentence boundaries in multilingual lessons with and without Segmenter', () => {
    const check = () => {
      const words = I.extractLessonVocabulary('jabón, agua, jabón. ¡Qué alegría!', 12, 'es');
      expect(words).toContain('jabón'); expect(words).not.toContain('jab'); expect(words.filter(w => w === 'jabón')).toHaveLength(1);
      expect(I.extractLessonVocabulary('ماء وصابون', 12, 'ar')).toEqual(['ماء', 'وصابون']);
      expect(I.extractLessonVocabulary('1. my turn\n2. break please\n3. I', 12, 'en')).toEqual(['my turn', 'break please', 'I']);
      expect(I.extractLessonSteps('١. نعم\n٢. لا', 6, 'ar')).toEqual(['نعم', 'لا']);
      expect(I.extractLessonSteps('看。走！', 6, 'zh')).toEqual(['看。', '走！']);
      expect(I.extractLessonSteps('هل أنت جاهز؟ اغسل يديك.', 6, 'ar')).toEqual(['هل أنت جاهز؟', 'اغسل يديك.']);
    };
    check();
    const old = window.Intl.Segmenter;
    try { window.Intl.Segmenter = undefined; check(); } finally { window.Intl.Segmenter = old; }
  });

  it('appends a new page and keeps pinned choices, hidden slots, recordings and the editing target intact, including undo and redo', async () => {
    await open(sample(), { activeLessonTitle: 'Seed study', activeLessonText: '1. Seed\n2. Water\n3. Grow\n4. Help' });
    await press('.ss-command-lesson');
    expect(first('.ss-lesson-panel').textContent).toContain('pinned');
    await type('.ss-lesson-panel textarea', 'water\nأنا ألاحظ\nmy turn\njabón');
    await press('.ss-lesson-panel .ss-primary');
    expect(first('.ss-review-aside')).toBeTruthy();
    expect(all('[data-board-page-id]')).toHaveLength(3);
    expect(first('.ss-pinned-context').textContent).toContain('Help');
    expect(cells()).toHaveLength(8);
    await click('Undo last board edit'); expect(cells()).toHaveLength(5);
    await click('Redo board edit'); expect(cells()).toHaveLength(8);
    await click('Save');
    const records = stored('alloSymbolBoards__a');
    expect(records).toHaveLength(1);
    const [home, animals, lesson] = records[0].pages;
    expect(records[0]).toMatchObject({ id: 'daily', pinCoreRow: true });
    expect(home.words.map(c => c.id)).toEqual(sample().words.map(c => c.id));
    expect(home.words[0]).toMatchObject({ audioData: recording, spokenText: 'Please help me' });
    expect(home.words[2].hidden).toBe(true); expect(home.words[3].isSpacer).toBe(true);
    expect(home.words[4].linkToPageId).toBe(animals.id);
    expect(lesson.title).toBe('Seed study');
    expect(lesson.words.map(c => c.label)).toEqual(['seed', 'water', 'grow', 'I notice', 'my turn', 'I disagree', 'أنا ألاحظ', 'jabón']);
    expect(lesson.words[0].lessonPhrase).toBe('Seed');
  });

  it('keeps prepared speech through one-page export and conversion to the home page of a lesson board', async () => {
    const b = { id: 'ordinary', title: 'Everyday', words: [word('Drink', { spokenText: 'I need water' })], cols: 3 };
    const [target] = I.collectBoardSpeechCells(b);
    const clip = { target: { scopeId: 'board:' + b.id + ':page:' + target._speechPageId,
      segmentId: 'cell:' + target._speechCellId, spokenText: 'I need water' }, data: 'data:audio/mpeg;base64,UFJFUEFSRUQ=', mime: 'audio/mpeg' };
    const options = { includePreparedAudio: true, preparedAudioRecords: [clip] };
    const check = candidate => {
      const pack = I.buildPortableAACPackage(candidate, options);
      expect(pack.pages[0].cells[0].audio).toMatchObject({ kind: 'prepared', data: clip.data });
      expect(I.buildStandaloneAACHTML(pack)).toContain(clip.data);
      expect(I.buildPortableAACPackage(candidate).pages[0].cells[0].audio).toBeUndefined();
    };
    check(b);
    expect(I.buildPortableAACPackage({ ...b, id: 'other' }, options).pages[0].cells[0].audio).toBeUndefined();
    await open(b, { activeLessonTitle: 'Water', activeLessonText: 'rain' });
    await press('.ss-command-lesson'); await press('.ss-lesson-panel .ss-primary'); await click('Save');
    const [saved] = stored('alloSymbolBoards__a');
    expect(saved.pages).toHaveLength(2); check(saved);
  });

  it('creates a separate lesson board only when requested and never rewrites the original', async () => {
    await open(sample(), { activeLessonTitle: 'Water', activeLessonText: 'agua' });
    await press('.ss-command-lesson'); await press('.ss-lesson-fields input[type=checkbox]');
    await press('.ss-lesson-panel .ss-primary'); await click('Save');
    const boards = stored('alloSymbolBoards__a');
    expect(boards).toHaveLength(2);
    expect(boards.find(b => b.id === 'daily')).toMatchObject({ title: 'Familiar', pinCoreRow: true });
    const lesson = boards.find(b => b.id !== 'daily');
    expect(lesson.title).toBe('Water'); expect(lesson.pages).toBeFalsy(); expect(lesson.pinCoreRow).toBeFalsy();
  });

  it('keeps a manually entered second label and the spoken phrase when switching languages', async () => {
    await load(); await click('Edit cell Help');
    await input('Second language label', 'Ayuda');
    await input('Board language', 'es'); await input('Board language', 'en'); await click('Save');
    const b = stored('alloSymbolBoards__a')[0];
    expect(b.pages[0].words[0]).toMatchObject({ label: 'Help', translatedLabel: 'Ayuda', spokenText: 'Please help me' });
    expect(I.buildPortableAACPackage(b).pages[0].cells[0]).toMatchObject({ displayLabel: 'Ayuda', originalLabel: 'Help', vocalLabel: 'Please help me' });
  });

  it('rehearses the actual student viewer and offline outputs without sending, recording activity or exposing masked content', async () => {
    const shared = vi.fn(), speech = vi.fn();
    await open(sample(), { onSaveAACResource: shared, onShareAACResource: shared, liveSession: { active: true, push: shared }, onCallTTS: speech });
    await click('Preview student board');
    const before = localStorage.getItem('alloSymbolFamiliarity__a');
    const key = key => step(() => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })));
    for (let i = 0; i < 5; i++) {
      await click(all('.ss-preview-panel .ss-choice-row button')[i]);
      const launch = first('.ss-preview-panel .ss-primary'); await click(launch);
      const surface = first('[data-ss-rehearsal]');
      expect(surface).toBeTruthy();
      if (i < 3) {
        expect(surface.textContent).toContain('Preview only');
        expect(surface.textContent).not.toContain('Pineapple');
        expect(all('[data-aac-cell]').map(el => el.disabled)).toEqual([false, false, true, true, false]);
        await key('3');
        expect(surface.textContent).toContain('Dog');
        expect(surface.querySelector('[data-pinned-core-row]').textContent).toContain('Help');
        await key('Escape');
      } else {
        const html = surface.querySelector('iframe').srcdoc;
        expect(html).not.toContain('Pineapple'); expect(html).toContain('Dog');
        expect(html).not.toContain(recording); expect(html).not.toContain('Teacher context only');
        await press('[data-ss-back]');
      }
      expect(first('[data-ss-rehearsal]')).toBeNull();
      expect(document.activeElement).toBe(launch);
    }
    expect(shared).not.toHaveBeenCalled(); expect(speech).not.toHaveBeenCalled();
    expect(localStorage.getItem('alloSymbolFamiliarity__a')).toBe(before);
  });

  it('warns and cancels a live push with dropped recordings or pages before calling the host', async () => {
    const push = vi.fn();
    const b = sample();
    for (let i = 3; i <= 14; i++) b.pages.push({ id: 'p' + i, title: 'Topic ' + i, cols: 4, words: [word('word' + i)] });
    await open(b, { liveSession: { active: true, push } });
    await click('Toggle saved boards gallery'); await click('Push board to student screens');
    expect(push).not.toHaveBeenCalled();
    const confirm = document.querySelector('[data-symbol-studio-dialog="confirmation"]');
    expect(confirm.textContent).toContain('size limit');
    expect(confirm.textContent).toContain('device speech');
    await click([...confirm.querySelectorAll('button')].find(el => el.textContent === 'Cancel'));
    expect(push).not.toHaveBeenCalled();
  });

  it('uses actual visible rows and keeps folders silent in both linear and row-column switch scanning', async () => {
    const speech = vi.fn(async () => null);
    await open(board(), { onCallTTS: speech });
    await click('Toggle saved boards gallery'); await press('[data-scan-board-id]');
    await click('Switch to manual scanning');
    const scan = first('[aria-labelledby="ss-scan-title"]');
    const key = async code => step(() => { scan.focus(); scan.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true })); });
    expect(scan.innerHTML).not.toContain('Pineapple');
    expect(scan.querySelectorAll('[data-motor-slot=empty]')).toHaveLength(2);
    await key('ArrowRight'); await key('ArrowRight');
    expect(scan.querySelector('[aria-current=true]').textContent).toContain('Animals');
    await key('Space'); expect(speech).not.toHaveBeenCalled();
    expect(scan.querySelector('[data-pinned-core-row]').textContent).toContain('Help');
    expect(scan.textContent).toContain('Dog');
    await click([...scan.querySelectorAll('button')].find(el => el.textContent.includes('Home')));
    await click('Switch to row-column scanning'); await key('ArrowRight');
    expect(scan.querySelector('[data-scan-row-active=true]').textContent).toContain('Animals');
    await key('Space'); await key('Space');
    expect(scan.textContent).toContain('Dog'); expect(speech).not.toHaveBeenCalled();
  });

  it('announces only the words in the active row, including a pinned row after changing pages', async () => {
    const cues = [];
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
    vi.stubGlobal('speechSynthesis', { speak: cue => cues.push(cue.text), cancel() {} });
    try {
      await open(board());
      await click('Toggle saved boards gallery'); await press('[data-scan-board-id]');
      await click('Switch to manual scanning'); await click('Switch to row-column scanning');
      await click('Turn on auditory scan cue');
      const surface = first('[aria-labelledby="ss-scan-title"]');
      const key = async code => step(() => { surface.focus(); surface.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true })); });
      expect(cues.at(-1)).toContain('Please help me, Stop');
      await key('ArrowRight');
      expect(cues.at(-1)).toContain('Animals'); expect(cues.at(-1)).not.toContain('Dog');
      await key('Space'); await key('Space');
      expect(cues.at(-1)).toContain('Please help me, Stop');
      await key('ArrowRight'); expect(cues.at(-1)).toContain('Dog, Cat');
      await key('ArrowRight'); expect(cues.at(-1)).toContain('Home');
      expect(cues.join(' ')).not.toContain('Pineapple');
    } finally { vi.unstubAllGlobals(); }
  });

  it('appends only this learner’s observed words without moving existing choices or recording a use', async () => {
    put('alloGardenWishSeeds', [{ label: 'my turn', profileId: 'a' }, { label: 'Beta only', profileId: 'b' }, { label: 'Help', profileId: 'a' }]);
    await load();
    const ids = cells().map(el => el.dataset.boardCellId);
    const observed = first('.ss-wish-choices');
    expect(observed.textContent).not.toContain('Beta only'); expect(observed.querySelectorAll('button')).toHaveLength(1);
    const previous = localStorage.getItem('alloSymbolFamiliarity__a');
    await click('Add my turn to the end of this page');
    expect(cells().map(el => el.dataset.boardCellId).slice(0, 5)).toEqual(ids);
    expect(cells().at(-1).textContent).toContain('my turn'); expect(first('.ss-wish-choices')).toBeNull();
    expect(localStorage.getItem('alloSymbolFamiliarity__a')).toBe(previous);
    await click('Undo last board edit'); expect(cells()).toHaveLength(5);
  });

  it('copies only reviewed choices into a sequence and an editable story with the correct speech', async () => {
    await open(sample()); await approve();
    await press('.ss-command-reuse'); expect(all('.ss-reuse-list input[type=checkbox]')).toHaveLength(2);
    await press('.ss-reuse-panel .ss-primary');
    expect(by('Sequence steps, one per line').value).toBe('Help\nStop');
    expect(all('#ss-ps img').some(el => el.src === image)).toBe(true);
    await press('#ss-tab-board'); await press('.ss-command-reuse');
    await click(all('.ss-reuse-panel .ss-choice-row button')[1]);
    expect(by('Story text for Help').value).toBe('Please help me');
    await input('Story text for Stop', 'I can ask to stop.'); await press('.ss-reuse-panel .ss-primary');
    expect(all('.ss-story-print-pages p').map(p => p.textContent)).toEqual(['Please help me', 'I can ask to stop.']);
    expect(first('.ss-story-page img').src).toBe(image);
    await press('#ss-tab-board'); expect(cells()).toHaveLength(5);
    expect(stored('alloSymbolBoards__a')).toHaveLength(1);
    await click('Profile: Beta'); expect(stored('alloSymbolGallery__b')).toHaveLength(0);
  });

  it('downloads an importable selection without a hidden word, private context, recordings or learner metadata', async () => {
    const prior = URL.createObjectURL;
    let file;
    URL.createObjectURL = blob => { file = blob; return 'blob:reviewed'; };
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      await open(sample()); await approve(); await press('.ss-command-reuse');
      await click(all('.ss-reuse-panel .ss-choice-row button')[2]);
      await press('.ss-reuse-panel .ss-primary');
      expect(file).toBeUndefined();
      await click([...document.querySelectorAll('[data-symbol-studio-dialog] button')].find(el => el.textContent === 'Export Visual Pack'));
      expect(file).toBeTruthy();
      const raw = await new Promise((resolve, reject) => {
        const reader = new FileReader(); reader.onerror = reject; reader.onload = () => resolve(reader.result); reader.readAsText(file);
      });
      for (const fragment of ['Pineapple', 'Teacher context only', 'Animals', 'Alpha', recording]) expect(raw).not.toContain(fragment);
      const pack = JSON.parse(raw);
      expect(pack.boards).toHaveLength(1); expect(pack.boards[0].words.map(c => c.label)).toEqual(['Help', 'Stop']);
      expect(pack.boards[0].words[0]).toMatchObject({ image, spokenText: 'Please help me' });
      expect(pack.boards[0].words[1].textOnly).toBe(true);
    } finally { URL.createObjectURL = prior; }
  });
});

describe('Keyboard and local board tools', () => {
  const image = 'data:image/png;base64,VFdP';
  const tool = async name => {
    await click(host.querySelector('.ss-command-tools'));
    await click(name);
  };
  const sentenceButton = label => all('.ss-sentence-panel button').find(x => x.textContent.startsWith(label));
  const escape = () => step(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
  it('searches by alias, avoids flagged pictures, adds approved pictures, and exits one panel at a time', async () => {
    put('alloSymbolGallery__a', [word('Puppy', { image, reviewStatus: 'approved', aliases: ['Dog'] }), word('Cat', { image, reviewStatus: 'needs_changes' })]);
    await mount(); await tool('From Symbol Bank');
    expect(document.activeElement).toBe(host.querySelector('.ss-bank-picker h3'));
    const choices = () => all('.ss-bank-picker .ss-picture-choices button');
    expect(choices().find(el => el.textContent.includes('Cat')).disabled).toBe(true);
    await input('Filter Symbol Bank', 'Carrot'); expect(choices()).toHaveLength(0);
    expect(host.querySelector('.ss-bank-picker [role=status]').textContent).toContain('No matching');
    await input('Filter Symbol Bank', 'dog'); expect(choices()).toHaveLength(1);
    await click(choices()[0]); expect(cells()).toHaveLength(1);
    expect(host.querySelector('.ss-bank-picker [role=status]').textContent).toContain('1');
    await escape(); expect(host.querySelector('.ss-bank-picker')).toBeNull(); expect(host.querySelector('#ss-board-tools').hidden).toBe(false);
    await step(() => by('From Symbol Bank').focus()); await escape();
    expect(host.querySelector('#ss-board-tools').hidden).toBe(true);
    await click('Undo last board edit'); expect(cells()).toHaveLength(0);
  });
  it('keeps repetitions, small words and the chosen order without calling AI, and undoes the whole addition', async () => {
    const service = vi.fn();
    put('alloSymbolGallery__a', [word('Puppy', { image, reviewStatus: 'approved', aliases: ['Dog'] })]);
    await mount({ onCallGemini: service }); await tool('From Sentence');
    await input('Sentence to map to symbols', 'I see the dog and I run.');
    await click(sentenceButton('Choose words'));
    const boxes = all('.ss-sentence-panel input[type=checkbox]');
    expect(boxes.map(b => b.closest('label').querySelector('strong').textContent)).toEqual(['I', 'see', 'the', 'dog', 'and', 'I', 'run']);
    expect(boxes[3].closest('label').querySelector('img').src).toBe(image);
    await click(boxes[4]); await click(sentenceButton('Add to Board'));
    expect(service).not.toHaveBeenCalled(); expect(cells()).toHaveLength(6);
    await click('Undo last board edit'); expect(cells()).toHaveLength(0);
  });
  it('rejects late sentence suggestions after a new edit or a profile switch', async () => {
    const releases = [];
    await mount({ onCallGemini: vi.fn(() => new Promise(resolve => releases.push(resolve))) });
    await tool('From Sentence');
    await input('Sentence to map to symbols', 'Alpha only');
    await click(sentenceButton('Suggest with AI'));
    await input('Sentence to map to symbols', 'Second phrase');
    await step(() => releases[0]('[{"label":"First private result"}]'));
    expect(all('.ss-sentence-panel input[type=checkbox]')).toHaveLength(0);
    await click(sentenceButton('Suggest with AI'));
    await click('Profile: Beta');
    await step(() => releases[1]('[{"label":"Second private result"}]'));
    await tool('From Sentence');
    expect(by('Sentence to map to symbols').value).toBe('');
    expect(host.textContent).not.toContain('private result');
    expect(all('.ss-sentence-panel input[type=checkbox]')).toHaveLength(0);
  });
});

describe('Local-first Symbol Bank', () => {
  it('starts with lesson words and opens Board Builder without changing an existing board', async () => {
    await mount({ initialTab: 'symbols', activeLessonText: '1. Apple\n2. Pear' });
    expect(host.querySelector('.ss-bank-intro').textContent).toMatch(/apple.*pear/i);
    expect(host.querySelector('.ss-bank-filters')).toBeNull();
    await click(host.querySelector('.ss-bank-start button'));
    await input('New board cell word', 'Hello'); await click('Add cell to board');
    await click(host.querySelector('#ss-tab-symbols')); await click(host.querySelector('.ss-bank-start button'));
    expect(cells()).toHaveLength(1); expect(by('Edit cell Hello')).toBeTruthy();
  });

  it('keeps the search and Enter key local, clears all learner-specific text and never starts AI from the label', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('External call'));
    const before = window.__alloOfflineOnly, generate = vi.fn();
    try {
      await mount({ initialTab: 'symbols', onCallImagen: generate });
      await input('Symbol label', 'Private word'); await input('Symbol context', 'Personal detail');
      await step(() => by('Symbol label').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })));
      expect(by('Search Mulberry symbols')?.value).toBe('Private word');
      expect(fetch).not.toHaveBeenCalled(); expect(generate).not.toHaveBeenCalled();
      await click(host.querySelector('.ss-picture-dialog button[aria-label="Close"]'));
      await click(all('.ss-bank-modes button')[1]);
      await input('Batch symbol labels, one per line', 'First\nSecond');
      window.__alloOfflineOnly = true;
      await click('Profile: Beta');
      expect(by('Symbol label').value).toBe(''); expect(by('Symbol context').value).toBe('');
      await click(all('.ss-bank-modes button')[1]); expect(by('Batch symbol labels, one per line').value).toBe('');
      await click(all('.ss-bank-modes button')[0]); await input('Symbol label', 'Other'); await click('Find a validated Mulberry symbol');
      expect(host.querySelector('.ss-picture-dialog').textContent).not.toContain('Search online');
      expect(by('Find a photo')).toBeNull(); expect(fetch).not.toHaveBeenCalled();
    } finally { if (before === undefined) delete window.__alloOfflineOnly; else window.__alloOfflineOnly = before; }
  });

  it('adds exact matches once, leaves missing labels visible, and ignores a late list after changing learner', async () => {
    const old = window.AlloModules.SymbolBank;
    let release;
    const hit = label => ({ word: label, label, dataUri: 'data:image/png;base64,QUJD', set: 'mulberry' });
    window.AlloModules.SymbolBank = { pictureForWordAsync: async (label, opts) => {
      if (opts.offlineOnly !== true) throw Error('Unexpected online search');
      if (label === 'wait') return new Promise(resolve => { release = resolve; });
      return label === 'missing' ? null : hit(label);
    } };
    try {
      put('alloSymbolGallery__a', [word('Dog', { image: 'data:image/png;base64,VFdP' })]);
      await mount({ initialTab: 'symbols' }); await click(all('.ss-bank-modes button')[1]);
      await input('Batch symbol labels, one per line', 'dog\napple\nApple\nmissing');
      await click(host.querySelector('.ss-symbol-creator .ss-bank-primary'));
      expect(stored('alloSymbolGallery__a').map(x => x.label)).toEqual(['apple', 'Dog']);
      expect(stored('alloSymbolGallery__a')[0].reviewStatus).toBe('unreviewed');
      expect(host.querySelector('.ss-bank-feedback').textContent).toMatch(/Added 1.*Already in bank 1.*Missing 1.*missing/);
      await input('Batch symbol labels, one per line', 'wait'); await click(host.querySelector('.ss-symbol-creator .ss-bank-primary'));
      await click('Profile: Beta'); await step(() => release(hit('wait')));
      expect(stored('alloSymbolGallery__b')).toEqual([]);
      expect(stored('alloSymbolGallery__a')).toHaveLength(2);
    } finally { if (old) window.AlloModules.SymbolBank = old; else delete window.AlloModules.SymbolBank; }
  });
});

describe('Long boards, keyboard access and private predictions', () => {
  const press = (node, key) => step(() => node.dispatchEvent(new KeyboardEvent('keydown', {
    key, code: key, bubbles: true, cancelable: true
  })));
  async function use(b, extra) {
    put('alloAACTapBehavior', 'compose-only');
    put('alloSymbolBoards__a', [b]); await mount(extra);
    await click('Toggle saved boards gallery'); await click('Use board in AAC mode');
  }
  const tool = () => host.querySelector('.ss-use-tools-toggle');

  it('resets the scroll position after opening a folder and can jump straight to a later lesson', async () => {
    const b = board();
    b.pages.push({ id: 'seeds', title: 'Seed study', words: [word('Water')], cols: 2 });
    if (!window.AlloModules.LiveAac) window.eval(readFileSync(resolve(process.cwd(), 'live_aac_module.js'), 'utf8'));
    const live = window.AlloModules.LiveAac;
    const payload = live.readLive(live.buildLive(I.buildPortableAACPackage(b)));
    const onSpeak = vi.fn();
    root = createRoot(host);
    await step(() => root.render(React.createElement(live.LiveAacBoardDialog, { payload, onSpeak })));
    const card = host.querySelector('[data-help-key="live_aac_board"]');
    const links = host.querySelector('[data-ss-page-links]');
    card.scrollTop = 1342;
    await click(all('[data-aac-cell]').at(-1));
    expect(card.scrollTop).toBe(0); expect(document.activeElement).toBe(links);
    expect(links.querySelector('select').value).toBe('1');
    await input('AAC Board pages', '2');
    expect(all('[data-aac-cell]').at(-1).textContent).toContain('Water');
    expect(host.querySelector('[data-pinned-core-row]').textContent).toContain('Help');
    const home = all('[data-ss-page-links] button').find(x => x.textContent === 'Home');
    home.focus(); await click(home);
    expect(document.activeElement).toBe(links);
    expect(links.querySelector('select').value).toBe('0');
    expect(onSpeak).not.toHaveBeenCalled();
  });

  it('returns to the start of a saved board, its selected tab and then its Use button', async () => {
    await use(board());
    const grid = () => host.querySelector('.ss-use-grid');
    grid().scrollTop = 500; grid().scrollLeft = 50;
    await click(all('.ss-use-cell').at(-1));
    expect(grid().scrollTop).toBe(0); expect(grid().scrollLeft).toBe(0);
    expect(document.activeElement).toBe(by('Dog'));
    await click('Return to home page'); expect(document.activeElement).toBe(by('Home tab'));
    await press(by('Home tab'), 'ArrowRight'); expect(document.activeElement).toBe(by('Animals tab'));
    await press(by('Animals tab'), 'Home'); expect(document.activeElement).toBe(by('Home tab'));
    await click(tool()); await press(tool(), 'Escape');
    expect(tool().getAttribute('aria-expanded')).toBe('false'); expect(document.activeElement).toBe(tool());
    await click('Exit AAC mode');
    expect(document.activeElement).toBe(by('Use board in AAC mode'));
  });

  it('keeps real grid coordinates around blanks in RTL, including word-form focus and summary return', async () => {
    const words = [word('one', { category: 'noun', formLabel: 'one', formText: 'واحد', formLanguage: 'ar' }), word('private', { hidden: true }), word('three'),
      word(''), word('middle'), word('', { id: 'spacer', isSpacer: true }), word('seven'), word('eight'), word('nine')];
    await use({ id: 'test', title: 'Practice', language: 'ar', words, cols: 3 });
    expect(all('.ss-use-grid [role=row]')).toHaveLength(3);
    expect(by('private')).toBeNull();
    by('one').focus();
    for (const [key, label] of [['ArrowLeft','three'], ['ArrowDown','nine'], ['ArrowRight','eight'], ['ArrowUp','middle'], ['Home','middle']]) {
      await press(document.activeElement, key); expect(document.activeElement).toBe(by(label));
    }
    await click('صيغ · one'); expect(document.activeElement).toBe(by('one'));
    await press(document.activeElement, 'Escape'); expect(document.activeElement).toBe(by('صيغ · one'));
    expect(by('الرسالة - اختر رموزًا لإنشاء رسالة')).toBeTruthy();
    await click('صيغ · one'); await click('one');
    expect(document.activeElement).toBe(by('صيغ · one'));
    await click('Exit AAC mode'); await click('Close session summary');
    expect(document.activeElement).toBe(by('Use board in AAC mode'));
  });

  it('keeps untapped words, edits, previous consent and other sessions out of AI requests', async () => {
    const provider = vi.fn(async () => '["Help","Pineapple"]');
    const b = board();
    b.words.push(word('Untapped'), word('RemoveMe'), word('Wanted'), word('AfterReset'));
    put('alloAACPredictConsent', true);
    await use(b, { onCallGemini: provider });
    await click(tool());
    const consent = () => by('AI word prediction');
    const enable = async () => {
      await click(consent());
      await click([...document.querySelectorAll('[data-symbol-studio-dialog] button')].find(el => el.textContent === 'Enable AI prediction'));
      expect(consent().getAttribute('aria-pressed')).toBe('true');
    };
    expect(consent().getAttribute('aria-pressed')).toBe('false');
    vi.useFakeTimers({ toFake: ['setTimeout','clearTimeout'] });
    const tick = () => step(() => vi.advanceTimersByTime(900));
    try {
      await click('Stop'); await tick(); expect(provider).not.toHaveBeenCalled();
      await enable(); await click('RemoveMe'); await click('Remove RemoveMe from the message'); await tick();
      expect(provider).not.toHaveBeenCalled();
      await click('Wanted'); await tick(); expect(provider).toHaveBeenCalledTimes(1);
      expect(provider.mock.calls[0][0]).toContain('Wanted');
      expect(provider.mock.calls[0][0]).not.toMatch(/Stop|Pineapple|Untapped|RemoveMe|Alpha|Animals/);
      expect(by('Predicted word: Pineapple')).toBeNull();
      await click(consent()); await enable(); await click('AfterReset'); await tick();
      expect(provider.mock.calls[1][0]).toContain('AfterReset');
      expect(provider.mock.calls[1][0]).not.toContain('Wanted');
      await click('Help'); await click('Exit AAC mode'); await tick();
      expect(provider).toHaveBeenCalledTimes(2);
      await click('Close session summary'); await click('Use board in AAC mode');
      expect(consent().getAttribute('aria-pressed')).toBe('false');
    } finally { vi.useRealTimers(); }
  });
});
