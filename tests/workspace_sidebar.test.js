import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const source = readFileSync('view_sidebar_tabs_nav_source.jsx', 'utf8');
const script = readFileSync('view_sidebar_tabs_nav_module.js', 'utf8');
const h = React.createElement;
const t = (key, fallback) => fallback || key;
let root, node, api, win;

beforeEach(() => {
  win = { React, AlloModules: {} };
  new Function('window', script)(win);
  api = win.AlloModules.SidebarTabsNav;
  node = document.createElement('div');
  document.body.appendChild(node);
  root = ReactDOMClient.createRoot(node);
});
afterEach(() => {
  act(() => root.unmount());
  node.remove();
});

describe('Workspace sidebar', () => {
  it('supplies every declared view prop from the corresponding host gate', () => {
    const functions = parse(source, { plugins: ['jsx'] }).program.body;
    for (const name of ['WorkspaceSidebarHeader', 'WorkspaceStudentStatus', 'WorkspaceHistory']) {
      const decl = functions.find(n => n.id?.name === name);
      const mount = host.split('moduleKey="SidebarTabsNav.' + name + '"')[1].split('</CDNModuleGate>')[0];
      const start = indexOfOrThrow(mount, 'React.createElement(', { file: 'AlloFlowANTI.txt', label: name });
      const end = mount.lastIndexOf('})}') + 2;
      if (end <= start) throw new Error('Missing closing mount expression for ' + name);
      const expression = mount.slice(start, end);
      const props = parse(expression).program.body[0].expression.arguments[1].properties;
      expect(props.map(p => p.key.name).sort(), name).toEqual(decl.params[0].properties.map(p => p.key.name).sort());
      expect(api[name]).toBeTypeOf('function');
    }
  });

  it('keeps the guided banner mounted but hidden during History and returns focus to Create', async () => {
    const focus = vi.fn(), setTab = vi.fn(), setPane = vi.fn();
    const props = {
      t, isTeacherMode: true, guidedMode: true, guidedModeConfigReady: true, activeSidebarTab: 'history',
      history: [], guidedCreatedHistoryIds: [], guidedLessonIds: [], guidedActiveSteps: [{ id: 'one' }], guidedStep: 0, guidedProviderProfile: 'local',
      GuidedModeBanner: p => h('span', { id: 'banner' }, p.guidedProviderProfile),
      HistoryPanel: () => h('span', null, 'History'), TeacherHistoryTab: () => null,
      setActiveSidebarTab: setTab, setWorkspacePane: setPane, focusGuidedTarget: focus,
    };
    act(() => root.render(h(React.Fragment, null, h(api.WorkspaceSidebarHeader, props), h(api.WorkspaceHistory, props))));
    expect(node.querySelector('#banner').parentElement.hidden).toBe(true);
    expect(node.querySelector('#banner').textContent).toBe('local');
    act(() => node.querySelector('button').click());
    expect(setTab).toHaveBeenCalledWith('create');
    expect(setPane).toHaveBeenCalledWith('create');
    await vi.waitFor(() => expect(focus).toHaveBeenCalledOnce());
  });

  it('keeps checkpoint actions student-only and sends the current question to the card', () => {
    const record = vi.fn();
    win.AlloModules.CheckpointPanel = p => h('button', { onClick: p.onDefer }, p.question.text);
    const props = {
      t, isStudentLinkMode: true, _alloRecordCheckpoint: record,
      checkpointState: { status: 'ready', index: 1, questions: [{ text: 'Old' }, { text: 'Current' }] },
    };
    act(() => root.render(h(api.WorkspaceStudentStatus, props)));
    expect(node.textContent).toBe('Current');
    act(() => node.querySelector('button').click());
    expect(record).toHaveBeenCalledWith('deferred', '', 'text');
    act(() => root.render(h(api.WorkspaceStudentStatus, { ...props, isTeacherMode: true })));
    expect(node.textContent).toBe('');
  });
});
