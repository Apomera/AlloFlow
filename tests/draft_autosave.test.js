// Mount the real debounced draft and startup effects with a synthetic storage
// adapter. Use the shipped receipt verifier, sidebar and React scheduler.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act, useEffect, useRef, useState } = React;
const read = file => readFileSync(resolve(file), 'utf8').replace(/\r\n/g, '\n');
const host = read('AlloFlowANTI.txt');
const sidebar = read('view_sidebar_panels_module.js');
const utilities = read('utils_pure_module.js');
const region = (from, to) => sliceBetween(host, from, to, { file: 'AlloFlowANTI.txt' });
const queue = region('function _alloQueueSequencedWrite(', 'function _alloBeginOwnedAsync(');
const state = region('  const draftWriteRef =', '  const _saveChipIsWarning =');
const effects = region('  useEffect(() => {\n      const owner = draftWriteRef.current;', '  // Reading Ruler input lifecycle:');
const useDraft = new Function('env', 'with (env) {\n' + queue + state + effects +
  '\nreturn { draftSaveStatus, isDraftSaving, retryDraftSave };\n}');
const draftKey = 'allo_draft_content';
const sample = 'A sample river flows through the valley.';
const delayed = () => {
  let finish;
  const promise = new Promise(resolve => { finish = resolve; });
  return { promise, finish };
};
let root, node, env, adapter, view, status, storage, previousAct, saved;
function Host() {
  status = useDraft(env);
  return React.createElement(view, {
    ...status, inputText: env.inputText, setInputText: env.setInputText, isCanvas: env.isCanvas,
    isStorageDisabled: env.isStorageDisabled, t: () => '', history: [], setSourceRecord: vi.fn(),
  });
}
async function render(next = {}) {
  Object.assign(env, next);
  env._resourceMutationStateRef.current = { inputText: env.inputText };
  env.studentWorkActorRef.current = JSON.stringify([env.selectedProfileId, env.isTeacherMode, env.showStudentEntry, env.activeSessionCode]);
  await act(async () => root.render(React.createElement(Host)));
}
async function tick(ms = 1000) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms); });
}
const footer = () => node.querySelector('[data-source-draft-state]');
beforeEach(() => {
  vi.useFakeTimers();
  previousAct = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  node = document.createElement('div');
  document.body.append(node);
  root = createRoot(node);
  const warnLog = vi.fn();
  const local = { React, AlloModules: {}, warnLog, location: { hostname: 'localhost' } };
  const context = { window: local, React, document, console: { log() {}, warn: warnLog }, setTimeout, clearTimeout };
  runInNewContext(utilities, context);
  runInNewContext(sidebar, context);
  view = local.AlloModules.SidebarPanels.SourceView;
  saved = undefined;
  adapter = local.AlloModules.UtilsPure.storageDB;
  storage = {
    set: vi.fn(async (_, value) => { saved = structuredClone(value); return true; }),
    get: vi.fn(async key => key === draftKey ? structuredClone(saved) : null),
  };
  env = {
    useRef, useState, useEffect, window: local, warnLog, storageDB: storage, inputText: sample,
    gradeLevel: '5th Grade', leveledTextLanguage: 'English', outputLanguagePreference: 'English',
    currentUiLanguage: 'en', translationMode: 'none', selectedLanguages: [], studentInterests: '',
    textFormat: 'plain', dokLevel: 1, targetStandards: [], useEmojis: false, keepCitations: true,
    lzLoaded: true, isTeacherMode: true, isStorageDisabled: false, isCanvas: false,
    showStudentEntry: false, activeSessionCode: '', selectedProfileId: 'fictional', studentWorkSaveAttempt: 0,
    studentWorkActorRef: { current: '' }, studentWorkHydrationGenerationRef: { current: 0 },
    liveStudentWorkspaceRef: { current: null },
    draftHydratedRef: { current: true }, gradePrefsLoadedRef: { current: true },
    isStudentWorkLoaded: { current: true }, _resourceMutationStateRef: { current: {} }, setInputText: vi.fn(),
    _alloShouldSuppressLearnerDeviceStorage: (teacher, entry, code) => entry || (!teacher && !!code),
  };
});
afterEach(() => {
  act(() => root.unmount());
  node.remove();
  vi.useRealTimers();
  globalThis.IS_REACT_ACT_ENVIRONMENT = previousAct;
});

describe('source draft autosave', () => {
  it('waits for a local readback of the latest edit before confirming it', async () => {
    const pending = delayed();
    await render();
    await tick(600);
    await render({ inputText: 'Second edit' });
    storage.get.mockImplementationOnce(() => pending.promise);
    await tick(999);
    expect(storage.set).not.toHaveBeenCalled();
    await tick(1);
    expect(storage.set).toHaveBeenCalledWith(draftKey, expect.objectContaining({ inputText: 'Second edit' }), { throwOnError: true });
    expect(storage.get).toHaveBeenLastCalledWith(draftKey, { localOnly: true, throwOnError: true });
    expect(footer().textContent).toContain('Saving draft');
    await act(async () => pending.finish(saved));
    expect(footer().textContent).toContain('Saved on this device');
  });
  it.each(['skipped', 'no receipt', 'rejected', 'read failed', 'mismatch', 'missing verifier'])('keeps text and retries a %s save', async failure => {
    await render();
    const service = env.window.AlloModules.UtilsPure;
    const write = service.writeVerifiedStorageSnapshot;
    if (failure === 'skipped') storage.set.mockResolvedValueOnce(false);
    if (failure === 'no receipt') storage.set.mockResolvedValueOnce(undefined);
    if (failure === 'rejected') storage.set.mockRejectedValueOnce(new Error('PRIVATE WRITE'));
    if (failure === 'read failed') storage.get.mockRejectedValueOnce(new Error('PRIVATE READ'));
    if (failure === 'mismatch') storage.get.mockResolvedValueOnce({ inputText: 'Previous edit' });
    if (failure === 'missing verifier') delete service.writeVerifiedStorageSnapshot;
    await tick();
    expect(status.isDraftSaving).toBe(false);
    expect(footer().textContent).toContain('Save failed');
    expect(node.querySelector('textarea').value).toBe(sample);
    expect(env.warnLog).toHaveBeenCalledOnce();
    expect(JSON.stringify(env.warnLog.mock.calls)).not.toMatch(/PRIVATE|sample river/);
    service.writeVerifiedStorageSnapshot = write;
    await act(async () => footer().querySelector('button').click());
    await tick();
    expect(footer().textContent).toContain('Saved on this device');
    expect(saved.inputText).toBe(sample);
  });
  it.each([{ isStorageDisabled: true }, { showStudentEntry: true }, { isTeacherMode: false, activeSessionCode: 'sample' }, { lzLoaded: false }])('withdraws pending work under %j', async flags => {
    await render();
    await tick(400);
    await render(flags);
    await tick();
    expect(storage.set).not.toHaveBeenCalled();
    expect(status.isDraftSaving).toBe(false);
    expect(node.textContent).not.toContain('Saved on this device');
  });
  it.each([
    ['an empty source', '', false],
    ['a blank source', '   \n', false],
    ['preferences alone', undefined, false],
    ['invalid source data', { text: 'old' }, false],
    ['an actual draft', '  A river flows.\n', true],
  ])('restores settings but announces source text only for a real draft (%s)', async (_title, text, restored) => {
    saved = { inputText: text, gradeLevel: '4th Grade', outputLanguagePreference: 'English' };
    const addToast = vi.fn(), setGradeLevel = vi.fn();
    await render({
      inputText: '', draftHydratedRef: { current: false }, isTeacherMode: false,
      setGradeLevel, addToast, t: key => key, setOutputLanguagePreference: vi.fn(),
      normalizeOutputLanguagePreference: x => x,
    });
    await tick(10);
    expect(setGradeLevel).toHaveBeenCalledWith('4th Grade');
    if (restored) {
      expect(env.setInputText).toHaveBeenCalledWith(text);
      expect(addToast).toHaveBeenCalledExactlyOnceWith('toasts.draft_restored', 'info');
    } else {
      expect(env.setInputText).not.toHaveBeenCalled();
      expect(addToast).not.toHaveBeenCalled();
    }
  });

  it('does not replace new typing or write defaults while the startup read is pending', async () => {
    const initial = delayed();
    storage.get.mockImplementation(key => key === draftKey && saved === undefined ? initial.promise : Promise.resolve(saved));
    await render({ inputText: '', draftHydratedRef: { current: false } });
    await tick(1200);
    await render({ inputText: sample });
    await tick(1200);
    expect(storage.set).not.toHaveBeenCalled();
    await act(async () => initial.finish({ inputText: 'Older text' }));
    expect(env.setInputText).not.toHaveBeenCalled();
    await tick();
    expect(saved.inputText).toBe(sample);
  });
  it('serializes overlapping writes and ignores an older failed attempt', async () => {
    const slow = delayed();
    storage.set.mockImplementationOnce(() => slow.promise);
    await render();
    await tick();
    await render({ inputText: 'Latest text' });
    await tick();
    expect(storage.set).toHaveBeenCalledOnce();
    await act(async () => slow.finish(false));
    expect(storage.set).toHaveBeenCalledTimes(2);
    expect(saved.inputText).toBe('Latest text');
    expect(env.warnLog).not.toHaveBeenCalled();
    expect(footer().textContent).toContain('Saved on this device');
  });
  it('does not read back or publish a late write after a learner entry', async () => {
    const slow = delayed();
    storage.set.mockImplementationOnce(() => slow.promise);
    await render();
    await tick();
    await render({ showStudentEntry: true });
    await act(async () => slow.finish(true));
    expect(status.draftSaveStatus).toBe('idle');
    expect(storage.get.mock.calls.some(([key]) => key === draftKey)).toBe(false);
    expect(footer()).toBeNull();
  });
  it('retires an in-flight save when a project import replaces the workspace', async () => {
    const slow = delayed();
    storage.set.mockImplementationOnce(() => slow.promise);
    await render();
    await tick();
    env.studentWorkHydrationGenerationRef.current += 1;
    await act(async () => slow.finish(true));
    expect(status.isDraftSaving).toBe(false);
    expect(footer()).toBeNull();
    await render({ inputText: 'Another workspace' });
    await tick();
    expect(saved.inputText).toBe('Another workspace');
    expect(status.draftSaveStatus).toBe('saved');
  });
  it('rechecks learner entry even if it changed outside React before the timer ran', async () => {
    await render();
    env._alloShouldSuppressLearnerDeviceStorage = () => true;
    await tick();
    expect(storage.set).not.toHaveBeenCalled();
    expect(footer()).toBeNull();
  });
  it('surfaces failures inside Canvas without promising persistent device storage', async () => {
    storage.set.mockResolvedValueOnce(false);
    await render({ isCanvas: true });
    await tick();
    expect(footer().getAttribute('role')).toBe('status');
    await act(async () => footer().querySelector('button').click());
    await tick();
    expect(footer()).toBeNull();
  });
  it('logs the operation without exposing storage keys, values or provider messages', async () => {
    const failure = new Error('PRIVATE ERROR');
    const fail = async () => { throw failure; };
    env.window.idbKeyval = { get: fail, set: fail, del: fail, clear: fail };
    await expect(adapter.get('PRIVATE KEY', { throwOnError: true })).rejects.toBe(failure);
    await expect(adapter.set('PRIVATE KEY', 'PRIVATE VALUE', { throwOnError: true })).rejects.toBe(failure);
    await adapter.del('PRIVATE KEY');
    await adapter.clear();
    expect(env.warnLog).toHaveBeenCalledTimes(4);
    expect(env.warnLog.mock.calls.every(args => args.length === 1 && typeof args[0] === 'string')).toBe(true);
    expect(JSON.stringify(env.warnLog.mock.calls)).not.toContain('PRIVATE');
  });
});
