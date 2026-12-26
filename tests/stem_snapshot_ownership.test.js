import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const app = readFileSync('AlloFlowANTI.txt', 'utf8');
const snapshotState = sliceBetween(app, 'const stemSnapshotSession =', 'studentWorkActorRef.current =');
const useSnapshots = new Function('React', 'owner',
  'const {useState, useEffect, useCallback} = React;' +
  'const {user, activeSessionAppId, activeSessionCode, selectedProfileId, studentNickname, isTeacherMode, isParentMode, isIndependentMode} = owner;\n' +
  snapshotState + '\nreturn {toolSnapshots, setToolSnapshots};');

let root, container, current;
const profile = { user: { uid: 'synthetic' }, activeSessionAppId: 'class', activeSessionCode: 'one',
  selectedProfileId: 'A', studentNickname: 'sample', isTeacherMode: false };
function Parent({ owner }) {
  current = useSnapshots(React, owner);
  return React.createElement('div', null, current.toolSnapshots.map(s => s.label).join(', '));
}
const render = (extra = {}) => act(async () => {
  root.render(React.createElement(Parent, { owner: { ...profile, ...extra } }));
});
const save = update => act(async () => { current.setToolSnapshots(update); });
const item = label => ({ id: label, label, tool: 'protractor', data: { angle: 0 } });

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  localStorage.removeItem('alloflow_stem_snapshots_v1');
  sessionStorage.removeItem('alloflow_stem_snapshots_v1');
  delete window.__alloSharedDevice;
});

describe('STEAM snapshot ownership in the app', () => {
  it.each([false, true])('isolates profiles without reading unowned saves (shared device %s)', async shared => {
    window.__alloSharedDevice = shared;
    const storage = shared ? sessionStorage : localStorage;
    const old = JSON.stringify([item('unowned')]);
    storage.setItem('alloflow_stem_snapshots_v1', old);
    await render();
    expect(current.toolSnapshots).toEqual([]);
    await save([item('A')]);
    const saveA = current.setToolSnapshots;
    await render({ selectedProfileId: 'B' });
    expect(container.textContent).toBe('');
    await save([item('B')]);
    await act(async () => { saveA(prev => [...prev, item('A late')]); });
    expect(container.textContent).toBe('B');
    await render();
    expect(container.textContent).toBe('A, A late');
    expect(storage.getItem('alloflow_stem_snapshots_v1')).toBe(old);
    await render({ isTeacherMode: true });
    expect(container.textContent).toBe('');
  });

  it.each([{ studentNickname: 'different' }, { isParentMode: true }, { isIndependentMode: true }])(
    'scopes the tray and Clear All to the active learner and role %j', async change => {
      await render();
      await save([item('original')]);
      await render(change);
      expect(current.toolSnapshots).toEqual([]);
      await save([item('another')]);
      await render();
      expect(container.textContent).toBe('original');
      await save([]);
      await render(change);
      expect(container.textContent).toBe('another');
    }
  );

  it('rejects malformed writes and keeps newer generated and manual entries together', async () => {
    await render();
    await save([item('earlier')]);
    await save(() => ({ anatomy: [{}] }));
    await save(null);
    await save([null]);
    await save([{ label: 'missing tool' }]);
    await act(async () => {
      current.setToolSnapshots(prev => [...prev, item('P1: 2 points')]);
      current.setToolSnapshots(prev => prev.concat(item('DNA')));
    });
    expect(container.textContent).toBe('earlier, P1: 2 points, DNA');
    await save([]);
    expect(current.toolSnapshots).toEqual([]);
  });

  it.each([{ user: null }, { user: { uid: 'other' } }, { activeSessionCode: 'two' }, { activeSessionAppId: 'another' }])(
    'drops old lists and rejects late saves after a session change %j', async change => {
      await render();
      await save([item('earlier')]);
      const oldSave = current.setToolSnapshots;
      await render(change);
      expect(current.toolSnapshots).toEqual([]);
      await save([item('new')]);
      await act(async () => { oldSave([item('late')]); });
      expect(container.textContent).toBe('new');
      await render();
      expect(current.toolSnapshots).toEqual([]);
      await save([item('back')]);
      await act(async () => { oldSave(prev => prev.concat(item('expired'))); });
      expect(container.textContent).toBe('back');
    }
  );
});
