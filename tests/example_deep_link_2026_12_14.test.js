import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import fs from 'node:fs';
import { loadAlloModule } from './setup.js';

// ?example=photosynthesis, 2026-12-14. The website links to the browser app with this query. The host (AlloFlowANTI.txt)
// starts a teacher workspace on the Lesson Map, and the map (view_lesson_map_source.jsx) loads the finished example once,
// never over work that is already open. Host code is sliced from the real source and run against a fake host.

const anti = fs.readFileSync('AlloFlowANTI.txt', 'utf8').replace(/\r\n/g, '\n');
function slice(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  if (from < 0 || to <= from) throw new Error(`Missing anchors: ${start} -> ${end}`);
  return source.slice(from, to);
}

describe('host: reading the link', () => {
  const reader = slice(anti, 'const _alloReadExampleDeepLink = () => {', 'const _alloReadCatalogDeepLinkTab');
  const read = (search) => new Function('window', `${reader}\nreturn _alloReadExampleDeepLink();`)({ location: { search } });
  it('accepts only the allowlisted example name', () => {
    expect(read('?example=photosynthesis')).toBe('photosynthesis');
    expect(read('?example=../allopacks/x.json')).toBeNull();
    expect(read('?example=https://evil.example/pack.json')).toBeNull();
    expect(read('?example=')).toBeNull();
    expect(read('')).toBeNull();
  });
});

describe('host: arriving from the link', () => {
  const body = slice(anti, '  useEffect(() => {\n      if (!exampleDeepLink || !isAppReady', '  }, [exampleDeepLink, isAppReady');
  const effect = body.replace(/^ {2}useEffect\(\(\) => \{/, '');
  function arrive(state = {}) {
    const env = {
      exampleDeepLink: 'photosynthesis', isAppReady: true, isHistoryLoaded: true, canvasRecoveryDecisionMade: true,
      shellDeepLinkTool: null, lessonDeepLinkActive: false, hasSelectedRole: false, isGateOpen: false,
      isTeacherMode: true, isParentMode: false, isIndependentMode: false, isSpecialistMode: false, lessonMapMode: false,
      exampleRoleRequestedRef: { current: false },
      _alloHasAnyStudentEntry: () => false,
      chooseLaunchRole: vi.fn(), setExampleDeepLink: vi.fn(), setLessonMapMode: vi.fn(), setLessonMapSurface: vi.fn(),
      ...state,
    };
    new Function(...Object.keys(env), effect)(...Object.values(env));
    return env;
  }

  it('waits for the app, history and any recovery choice', () => {
    for (const k of ['isAppReady', 'isHistoryLoaded', 'canvasRecoveryDecisionMade']) {
      const env = arrive({ [k]: false });
      expect(env.chooseLaunchRole, k).not.toHaveBeenCalled();
    }
  });

  it('starts as a teacher through the normal launcher, once', () => {
    const env = arrive();
    expect(env.chooseLaunchRole).toHaveBeenCalledWith('teacher');
    expect(env.exampleRoleRequestedRef.current).toBe(true);
    // If no role came of it (the access code was cancelled), the link is dropped rather than asked again.
    const again = arrive({ exampleRoleRequestedRef: { current: true } });
    expect(again.chooseLaunchRole).not.toHaveBeenCalled();
    expect(again.setExampleDeepLink).toHaveBeenCalledWith(null);
  });

  it('waits while the access-code gate is open, then opens the Lesson Map', () => {
    const gated = arrive({ hasSelectedRole: true, isGateOpen: true, isTeacherMode: false });
    expect(gated.setLessonMapMode).not.toHaveBeenCalled();
    expect(gated.setExampleDeepLink).not.toHaveBeenCalled();
    const open = arrive({ hasSelectedRole: true });
    expect(open.setLessonMapMode).toHaveBeenCalledWith(true);
    expect(open.setLessonMapSurface).toHaveBeenCalledWith('map');
  });

  it('student links, other deep links and other roles win', () => {
    expect(arrive({ _alloHasAnyStudentEntry: () => true }).setExampleDeepLink).toHaveBeenCalledWith(null);
    expect(arrive({ shellDeepLinkTool: 'waterCycle' }).chooseLaunchRole).not.toHaveBeenCalled();
    expect(arrive({ lessonDeepLinkActive: true }).chooseLaunchRole).not.toHaveBeenCalled();
    for (const k of ['isParentMode', 'isIndependentMode', 'isSpecialistMode']) {
      const env = arrive({ hasSelectedRole: true, [k]: true });
      expect(env.setLessonMapMode, k).not.toHaveBeenCalled();
      expect(env.setExampleDeepLink, k).toHaveBeenCalledWith(null);
    }
  });

  it('passes the request to the Lesson Map and clears it when the map is done', () => {
    const binding = slice(anti, 'onOpenAiSettings: () => setShowAIBackendModal(true),', 'inputText, setInputText, sourceTopic');
    expect(binding).toContain('autoLoadFinishedExample: !!exampleDeepLink');
    expect(binding).toContain('onAutoLoadExampleDone: () => setExampleDeepLink(null)');
  });
});

describe('Lesson Map: loading the example for the link', () => {
  const require = createRequire(import.meta.url);
  let React, createRoot, act, host, root, LM;
  beforeAll(() => {
    React = require(resolve('desktop/web-app/node_modules/react'));
    ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
    act = React.act;
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    loadAlloModule('view_lesson_map_module.js');
    LM = window.AlloModules.LessonMapView;
  });
  afterEach(() => {
    if (root) act(() => root.unmount());
    host?.remove();
    root = null;
    host = null;
  });
  async function mount(props) {
    try { localStorage.clear(); } catch (_) {}
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(LM, { t: (k) => k, isTeacherMode: true, gradeLevel: '5th Grade', setGradeLevel: vi.fn(), setInputText: vi.fn(), setSourceTopic: vi.fn(), ...props }));
    });
    await act(async () => { await Promise.resolve(); });
  }

  it('loads the example once and reports back', async () => {
    const onLoadFinishedExample = vi.fn(async () => ({ ok: true }));
    const onAutoLoadExampleDone = vi.fn();
    await mount({ inputText: '', history: [], addToast: vi.fn(), autoLoadFinishedExample: true, onLoadFinishedExample, onAutoLoadExampleDone });
    expect(onLoadFinishedExample).toHaveBeenCalledOnce();
    expect(onAutoLoadExampleDone).toHaveBeenCalledOnce();
  });

  it('never loads over work that is already open', async () => {
    const onLoadFinishedExample = vi.fn(async () => ({ ok: true }));
    const onAutoLoadExampleDone = vi.fn();
    const addToast = vi.fn();
    await mount({
      inputText: 'My own notes about volcanoes, written out in full for tomorrow morning.',
      history: [{ id: 'mine', type: 'quiz', title: 'My quiz', data: {} }],
      addToast, autoLoadFinishedExample: true, onLoadFinishedExample, onAutoLoadExampleDone,
    });
    expect(onLoadFinishedExample).not.toHaveBeenCalled();
    expect(onAutoLoadExampleDone).toHaveBeenCalledOnce();
    expect(addToast.mock.calls.map(c => c[0]).join(' ')).toContain('was not loaded over it');
  });

  it('does nothing without the request', async () => {
    const onLoadFinishedExample = vi.fn(async () => ({ ok: true }));
    await mount({ inputText: '', history: [], addToast: vi.fn(), onLoadFinishedExample });
    expect(onLoadFinishedExample).not.toHaveBeenCalled();
  });
});
