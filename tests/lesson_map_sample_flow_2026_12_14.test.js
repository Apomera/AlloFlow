import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Lesson Map sample flow, 2026-12-14 (view_lesson_map_source.jsx). A sample passage is starting text: without AI most of
// its boxes cannot be built. The finished example is already built. Both now sit side by side in Step 1, the no-AI
// banner in Step 3 offers the finished example, and the example says what it is. Every case mounts the built module.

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
  if (!LM) throw new Error('Lesson Map module failed to load');
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  vi.unstubAllGlobals();
});

const $ = (sel) => host.querySelector(sel);

// A small host that keeps the source text, grade and history, as the app does.
function open(props = {}) {
  try { localStorage.clear(); } catch (_) {}
  const seen = { grade: null };
  function Host() {
    const [inputText, setInputText] = React.useState('');
    const [sourceTopic, setSourceTopic] = React.useState('');
    const [gradeLevel, setGradeLevel] = React.useState('5th Grade');
    const [history, setHistory] = React.useState([]);
    seen.grade = gradeLevel;
    const onLoadFinishedExample = props.withExample === false ? undefined : async () => {
      setHistory(props.exampleHistory || [
        { id: 'r1', type: 'simplified', title: 'Reading', data: 'x' },
        { id: 'r2', type: 'glossary', title: 'Words', data: [] },
        ...(props.withQuiz ? [
          { id: 'previous', type: 'quiz', title: 'Old check', data: { questions: [] } },
          { id: 'quiz', type: 'quiz', title: 'Latest check', data: { questions: [{ type: 'short-answer', question: 'What enters the leaf?' }] } },
        ] : []),
      ]);
      setInputText(props.exampleText || 'The finished example reading about how a leaf makes sugar from light, water and air.');
      return { ok: true, gradeLevel: '7th Grade' };
    };
    return React.createElement(LM, {
      t: (k) => k, addToast: vi.fn(), isTeacherMode: true,
      inputText, setInputText, sourceTopic, setSourceTopic, gradeLevel, setGradeLevel,
      history, aiTextAvailable: props.ai === true, onLoadFinishedExample,
      ...props.actions,
    });
  }
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(Host)); });
  return seen;
}

const chooseConnected = () => act(() => { host.querySelector('[data-lesson-map-branch="lesson"]').click(); });

describe('Step 1 sample row', () => {
  it('asks before replacing even two words, and Escape restores focus without changing the source', () => {
    const setInputText = vi.fn(), setSourceTopic = vi.fn();
    open({ actions: { teacherGuide: { firstVisit: false }, inputText: 'Unfinished notes', setInputText, setSourceTopic } });
    const starter = $('[data-lesson-map-starter="branches"]');
    expect($('[data-lesson-map-finished-example-step1]')).toBeNull();
    act(() => starter.click());
    expect(document.activeElement).toBe($('[data-lesson-map-cancel-starter]'));
    expect(setInputText).not.toHaveBeenCalled();
    act(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(document.activeElement).toBe(starter);
    expect($('[data-lesson-map-confirm-starter]')).toBeNull();
    expect(setInputText).not.toHaveBeenCalled();
    expect(setSourceTopic).not.toHaveBeenCalled();
    act(() => starter.click());
    act(() => $('[data-lesson-map-confirm-starter]').click());
    expect(setInputText).toHaveBeenCalledOnce();
    expect(setInputText).toHaveBeenCalledWith(expect.stringContaining('Constitution'));
    expect(setSourceTopic).toHaveBeenCalledOnce();
  });

  it('will not import a project over resources hidden by the current unit filter', () => {
    const onLoadFinishedExample = vi.fn(), onAutoLoadExampleDone = vi.fn();
    open({ actions: {
      history: [{ id: 'hidden', unitId: 'science', type: 'quiz', data: { questions: [] } }],
      units: [{ id: 'science' }, { id: 'math' }], activeUnitId: 'math',
      autoLoadFinishedExample: true, onLoadFinishedExample, onAutoLoadExampleDone,
    } });
    expect($('[data-lesson-map-built-shelf]')).toBeNull();
    expect($('[data-lesson-map-finished-example]')).toBeNull();
    expect(onLoadFinishedExample).not.toHaveBeenCalled();
    expect(onAutoLoadExampleDone).toHaveBeenCalledOnce();
  });

  it('offers the finished lesson beside the sample passages, and says how they differ when there is no AI', () => {
    open({ ai: false });
    chooseConnected();
    expect(host.querySelectorAll('[data-lesson-map-starter]').length).toBe(3);
    expect($('[data-lesson-map-finished-example-step1]').textContent).toContain('See a finished lesson');
    expect($('[data-lesson-map-sample-ai-note]').textContent).toContain('Building its boxes needs AI');
  });

  it('leaves the note out when AI is connected, and the button out when the host has no example', () => {
    open({ ai: true });
    chooseConnected();
    expect($('[data-lesson-map-finished-example-step1]')).not.toBeNull();
    expect($('[data-lesson-map-sample-ai-note]')).toBeNull();
    act(() => root.unmount());
    host.remove();
    open({ ai: false, withExample: false });
    chooseConnected();
    expect($('[data-lesson-map-finished-example-step1]')).toBeNull();
    expect($('[data-lesson-map-finished-example-step3]')).toBeNull();
  });
});

describe('a sample passage with no AI', () => {
  it('announces the sample in place and leads with the available original reading', () => {
    const addToast = vi.fn(), onReadOriginal = vi.fn();
    open({ ai: false, actions: { addToast, onReadOriginal } });
    chooseConnected();
    act(() => $('[data-lesson-map-starter="photosynthesis"]').click());
    expect(addToast).toHaveBeenCalledWith(expect.stringContaining('Photosynthesis'), 'success', { announceOnly: true });
    const box = $('[data-lesson-map-next-cue]').closest('[data-lesson-map-box]');
    const read = box.querySelector('[data-lesson-map-card-read-original]');
    const adapt = box.querySelector('[data-lesson-map-generate]');
    expect(adapt.disabled).toBe(true);
    expect(read.disabled).toBe(false);
    expect(read.compareDocumentPosition(adapt) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    act(() => read.click());
    expect(onReadOriginal).toHaveBeenCalledOnce();
  });

  it('offers the offline dictionary when there is no original reader', () => {
    open({ ai: false });
    chooseConnected();
    act(() => $('[data-lesson-map-starter="photosynthesis"]').click());
    expect($('[data-lesson-map-next-cue]').closest('[data-lesson-map-box]').querySelector('[data-lesson-map-box-offline-dict]')).toBeTruthy();
  });

  it('Step 3 offers the finished lesson, which loads as a named example at its own grade', async () => {
    const seen = open({ ai: false });
    chooseConnected();
    act(() => $('[data-lesson-map-starter="branches"]').click());
    expect(seen.grade).toBe('8th Grade');
    const hint = $('[data-lesson-map-step3-ai-hint]');
    const btn = hint.querySelector('[data-lesson-map-finished-example-step3]');
    expect(btn).not.toBeNull();
    await act(async () => { btn.click(); });
    expect(seen.grade).toBe('7th Grade');
    const banner = $('[data-lesson-map-resumed-banner]');
    expect(banner.textContent).toContain('Finished example lesson');
    expect(banner.textContent).not.toContain('Lesson resumed');
    expect($('[data-lesson-map-example-note]').textContent).toContain('No AI is needed');
    // Once something is built, the offer goes away.
    expect($('[data-lesson-map-finished-example-step3]')).toBeNull();
  });
});

describe('a finished catalog lesson without separate source text', () => {
  const pack = require('../allopacks/current/place_value_grade2.allopack.json');
  function catalog(extra = {}) {
    const actions = {
      history: pack.history, sourceTopic: pack.sourceTopic, teacherGuide: { firstVisit: false },
      onReadOriginal: vi.fn(), handleRestoreView: vi.fn(), onOpenViewer: vi.fn(), addToast: vi.fn(), ...extra,
    };
    open({ actions });
    return actions;
  }

  it('offers the saved reading, glossary and quiz immediately and still lets the teacher plan', () => {
    const actions = catalog();
    expect($('[data-lesson-map-ready]')).not.toBeNull();
    expect($('#lesson-map-planning').hidden).toBe(true);
    expect($('[data-lesson-map-read-original]')).toBeNull();
    expect([...host.querySelectorAll('[data-lesson-map-shelf-open]')].map(el => el.dataset.lessonMapShelfOpen)).toEqual(['simplified', 'glossary', 'quiz']);
    const reading = $('[data-lesson-map-shelf-open="simplified"]');
    expect(reading.textContent).toContain('Ten Is a Bundle');
    act(() => reading.click());
    expect(actions.handleRestoreView).toHaveBeenCalledWith(pack.history.find(r => r.type === 'simplified'));
    expect(actions.onReadOriginal).not.toHaveBeenCalled();
    act(() => $('[data-lesson-map-planning-toggle]').click());
    expect($('#lesson-map-planning').hidden).toBe(false);
  });

  it.each([
    ['partial passage', { inputText: 'my draft' }],
    ['pending URL', { urlToFetch: 'https://example.org/passage' }],
    ['incomplete collection', { history: pack.history.filter(r => r.type !== 'directions') }],
  ])('keeps the planner available for a %s', (_label, extra) => {
    catalog(extra);
    expect($('[data-lesson-map-ready]')).toBeNull();
    expect($('#lesson-map-planning').hidden).toBe(false);
  });

  it('keeps the map open during restore, cancellation and failure, and shows the viewer on success', async () => {
    let finish;
    const handleRestoreView = vi.fn()
      .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }))
      .mockRejectedValueOnce(new Error('decoder unavailable'))
      .mockResolvedValueOnce(undefined);
    const { onOpenViewer, addToast } = catalog({ handleRestoreView });
    const openQuiz = () => $('[data-lesson-map-shelf-open="quiz"]').click();
    act(openQuiz);
    expect(onOpenViewer).not.toHaveBeenCalled();
    await act(async () => { finish(false); });
    expect(onOpenViewer).not.toHaveBeenCalled();
    await act(async () => { openQuiz(); });
    expect(onOpenViewer).not.toHaveBeenCalled();
    expect(addToast).toHaveBeenCalledWith(expect.stringContaining('try again'), 'error');
    await act(async () => { openQuiz(); });
    expect(onOpenViewer).toHaveBeenCalledOnce();
  });
});

describe('a ready lesson with a reading and a check', () => {
  const ready = async (extra, example = {}) => {
    const actions = { onReadOriginal: vi.fn(), handleRestoreView: vi.fn(), onOpenViewer: vi.fn(),
      openExportPreview: vi.fn(), setShowSessionStartOptions: vi.fn(), ...extra };
    open({ withQuiz: true, actions, ...example });
    chooseConnected();
    await act(async () => { $('[data-lesson-map-finished-example-step1]').click(); });
    return actions;
  };

  it.each(['verified', 'different source', 'edited input', 'other selection', 'more than one reading'])(
    'uses a single shortcut only for the verified supported example (%s)', async scenario => {
      loadAlloModule('instructional_context_module.js');
      const pack = require('../allopacks/current/photosynthesis_grade7.allopack.json');
      const reading = pack.history.find(row => row.id === 'ph-reading');
      const source = { ...pack.sampleSourceCheck };
      if (scenario === 'different source') source.id = 'other';
      const exampleHistory = [source, reading, pack.history.find(row => row.id === 'ph-quiz')];
      if (scenario === 'more than one reading') exampleHistory.unshift({ ...reading, id: 'earlier' });
      const actions = await ready({ selectedReadingSourceId: scenario === 'other selection' ? '__input__' : '' }, {
        exampleHistory, exampleText: reading.data + (scenario === 'edited input' ? ' Changed' : ''),
      });
      const second = $('[data-lesson-map-shelf-open="simplified"]');
      act(() => $('[data-lesson-map-read-original]').click());
      if (scenario === 'verified') {
        expect(second).toBeNull();
        expect(actions.handleRestoreView).toHaveBeenCalledWith(reading);
        expect(actions.onOpenViewer).toHaveBeenCalledOnce();
        expect(actions.onReadOriginal).not.toHaveBeenCalled();
      } else {
        expect(second.textContent).toContain('Original reading');
        expect(actions.onReadOriginal).toHaveBeenCalledOnce();
        expect(actions.handleRestoreView).not.toHaveBeenCalled();
      }
    });

  it('starts with the original, three ready resources and delivery, and keeps the full history available', async () => {
    const a = await ready();
    expect($('[data-lesson-map-ready]')).not.toBeNull();
    expect($('#lesson-map-planning').hidden).toBe(true);
    expect($('#lesson-map-steps').hidden).toBe(true);
    expect([...host.querySelectorAll('[data-lesson-map-shelf-open]')].map(el => el.dataset.lessonMapShelfOpen)).toEqual(['simplified', 'glossary', 'quiz']);
    act(() => $('[data-lesson-map-read-original]').click());
    expect(a.onReadOriginal).toHaveBeenCalledOnce();
    act(() => $('[data-lesson-map-shelf-open="quiz"]').click());
    expect(a.handleRestoreView).toHaveBeenCalledWith(expect.objectContaining({ id: 'quiz' }));
    expect(a.onOpenViewer).toHaveBeenCalledOnce();
    act(() => $('[data-lesson-map-shelf-deliver]').click());
    expect(a.openExportPreview).toHaveBeenCalledWith('print');
    act(() => $('[data-lesson-map-manage-built]').click());
    expect($('[data-lesson-map-built-drawer]').textContent).toContain('Old check');
    expect($('#lesson-map-planning').hidden).toBe(true);
  });

  it('filters the ready shelf without extra shortcuts, focuses matches and restores the overview', async () => {
    const actions = await ready();
    const search = $('[data-lesson-map-filter]');
    const matches = () => [...host.querySelectorAll('#lesson-map-resource-results [data-lesson-map-shelf-open]')];
    const type = value => act(() => {
      search.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(search, value);
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const press = key => act(() => search.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })));
    type('old check');
    expect(matches()).toHaveLength(1);
    expect(matches()[0].textContent).toContain('Old check');
    expect($('[data-lesson-map-read-original]')).toBeNull();
    expect($('#lesson-map-resource-results').hasAttribute('data-lm-filtered')).toBe(true);
    press('Enter');
    expect(document.activeElement).toBe(matches()[0]);
    expect(actions.handleRestoreView).not.toHaveBeenCalled();
    act(() => matches()[0].click());
    expect(actions.handleRestoreView).toHaveBeenCalledWith(expect.objectContaining({ id: 'previous' }));
    type('not a resource');
    expect(matches()).toHaveLength(0);
    expect($('[data-lesson-map-read-original]')).toBeNull();
    expect($('[data-lesson-map-filter-reset]').textContent).toBe('Clear search');
    press('Escape');
    expect(document.activeElement).toBe(search);
    expect($('#lesson-map-resource-results').hasAttribute('data-lm-filtered')).toBe(false);
    expect(matches()).toHaveLength(3);
    expect($('[data-lesson-map-read-original]')).not.toBeNull();
    expect(actions.onReadOriginal).not.toHaveBeenCalled();
  });

  it('opens the tool finder with slash when there is no resource filter', async () => {
    await ready({}, { exampleHistory: [
      { id: 'reading', type: 'simplified', title: 'Reading', data: 'A leaf.' },
      { id: 'check', type: 'quiz', title: 'Check', data: { questions: [{ type: 'short-answer', question: 'What enters the leaf?' }] } },
    ] });
    expect($('#lesson-map-planning').hidden).toBe(true);
    expect($('[data-lesson-map-filter]')).toBeNull();
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })));
    expect($('#lesson-map-planning').hidden).toBe(false);
    expect($('[data-lesson-map-tool-finder-input]')).not.toBeNull();
  });

  it('shows planning on request, prioritizes the visible filter, and brings sharing out of the hidden area', async () => {
    await ready();
    const toggle = () => $('[data-lesson-map-planning-toggle]');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    act(() => toggle().click());
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect($('#lesson-map-planning').hidden).toBe(false);
    expect(document.activeElement).toBe($('.lm-steps button'));
    act(() => $('#lesson-map-steps [data-lesson-map-return]').click());
    expect($('#lesson-map-steps').hidden).toBe(true);
    expect(document.activeElement).toBe($('[data-lesson-map-read-original]'));
    act(() => toggle().click());
    act(() => toggle().click());
    expect($('#lesson-map-steps').hidden).toBe(true);
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })));
    expect(document.activeElement).toBe($('[data-lesson-map-filter]'));
    expect($('#lesson-map-planning').hidden).toBe(true);
    act(() => $('[data-lesson-map-shelf-share]').click());
    expect($('#lesson-map-steps').hidden).toBe(false);
    expect($('[data-lesson-map-step="4"]')).not.toBeNull();
  });

  it('links a packet version and aggregate receipts to this lesson only, never to an old results tab', async () => {
    const channels = [], invitations = [];
    vi.stubGlobal('BroadcastChannel', class {
      constructor(name) { this.name = name; channels.push(this); }
      close() { this.closed = true; }
      postMessage(value) { this.sent = value; }
    });
    const focusResults = vi.fn();
    const pop = vi.spyOn(window, 'open').mockImplementation(() => ({
      location: { origin: window.location.origin, pathname: '/packets-results.html' },
      performance: { timeOrigin: 42 }, focus: focusResults, closed: false,
      sessionStorage: { setItem(key, data) { invitations.push([key, JSON.parse(data)]); } }
    }));
    try {
      const actions = await ready({ lessonOwnerKey: 'only-in-app' });
      const delivery = $('[data-lesson-delivery]');
      expect(delivery.textContent).toContain('Download the student HTML file');
      const select = delivery.querySelector('select');
      act(() => { select.value = 'paper'; select.dispatchEvent(new Event('change', { bubbles: true })); });
      act(() => delivery.querySelector('button').click());
      expect(actions.openExportPreview).toHaveBeenCalledWith('print');
      act(() => $('[data-lesson-packet-maker]').click());
      expect(channels).toHaveLength(1);
      expect(delivery.textContent).toContain('Finish the download');
      expect(invitations[0][1].words).not.toBe('');
      const prepared = { type: 'prepared', files: 5, packets: [{ id: 'pb-sample', version: 'r12' }] };
      act(() => channels[0].onmessage({ data: prepared }));
      expect(delivery.textContent).toContain('Version r12');
      expect(delivery.textContent).toContain('No returns confirmed');
      act(() => $('[data-lesson-packet-results]').click());
      expect(invitations[1][1].packets).toEqual(prepared.packets);
      expect(JSON.stringify(invitations)).not.toContain('only-in-app');
      expect(JSON.stringify(pop.mock.calls)).not.toContain('pb-sample');
      const totals = { type: 'totals', expected: 5, received: 4, scored: 3, repeats: 1, retried: 1, review: 1, unfinished: 0, unscored: 1 };
      act(() => channels[1].onmessage({ data: { ...totals, received: 6 } }));
      expect($('[data-lesson-return-totals]')).toBeNull();
      act(() => channels[1].onmessage({ data: totals }));
      expect($('[data-lesson-return-totals]').textContent).toContain('4 of 5 received');
      expect(channels[1].sent).toBe('received');
      expect(delivery.querySelector('progress').value).toBe(4);
      expect(delivery.querySelector('progress').max).toBe(5);
      expect(delivery.textContent).not.toContain('1 duplicates');
      act(() => $('[data-lesson-packet-results]').click());
      expect(focusResults).toHaveBeenCalledOnce();
      expect(pop).toHaveBeenCalledTimes(2);
      pop.mock.results[1].value.performance.timeOrigin = 84; // another document now occupies the window
      act(() => $('[data-lesson-packet-results]').click());
      expect(focusResults).toHaveBeenCalledOnce();
      expect(pop).toHaveBeenCalledTimes(3);
      expect(channels[1].closed).toBe(true);
      act(() => channels[2].onmessage({ data: totals }));
      act(() => channels[0].onmessage({ data: { ...prepared, packets: [{ id: 'pb-sample', version: 'r13' }] } }));
      expect(channels[2].closed).toBe(true);
      act(() => channels[2].onmessage({ data: totals }));
      expect($('[data-lesson-return-totals]')).toBeNull();
      expect(delivery.textContent).toContain('Version r13');
    } finally {
      pop.mockRestore();
    }
  });

  it('leaves planning visible when the reading action is unavailable', async () => {
    await ready({ onReadOriginal: undefined });
    expect($('[data-lesson-map-ready]')).toBeNull();
    expect($('#lesson-map-planning').hidden).toBe(false);
  });
});

describe('workspace action: load the finished example', () => {
  const pack = { allopack: { gradeLevel: '7th Grade' }, history: [{ type: 'simplified', data: 'The example reading about leaves and light.' }] };
  function actions(inputText) {
    const setInputText = vi.fn();
    const loadProjectFromJson = vi.fn(async () => ({ success: true }));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => pack })));
    const a = LM.createWorkspaceActions({
      t: () => '', addToast: vi.fn(), inputText, setInputText, isCanvas: false,
      loadProjectFromJson,
      setLessonMapMode: vi.fn(), setLessonMapSurface: vi.fn(),
    });
    return { a, setInputText, loadProjectFromJson };
  }

  it('replaces a built-in sample passage so the source matches the example, and reports the grade', async () => {
    const sample = 'The United States Constitution divides federal power among three branches so no single group has total control. The legislative branch, made up of Congress, writes and votes on laws. The executive branch, led by the President, carries out and enforces those laws. The judicial branch, headed by the Supreme Court, interprets the Constitution and settles disputes about what laws mean. Through a system called checks and balances, each branch can limit the power of the others.';
    const { a, setInputText } = actions(sample);
    expect(await a.onLoadFinishedExample()).toEqual({ ok: true, gradeLevel: '7th Grade' });
    expect(setInputText).toHaveBeenCalledWith('The example reading about leaves and light.');
  });

  it('keeps a missing packaged example local and leaves the workspace alone', async () => {
    const before = window.location.href;
    try {
      window.history.replaceState(null, '', '/app/?example=photosynthesis');
      const { a, setInputText } = actions('Class notes already in progress');
      fetch.mockResolvedValue({ ok: false });
      expect(await a.onLoadFinishedExample()).toEqual({ ok: false });
      expect(fetch.mock.calls.map(([url]) => url)).toEqual(['./allopacks/current/photosynthesis_grade7.allopack.json']);
      expect(setInputText).not.toHaveBeenCalled();
    } finally {
      window.history.replaceState(null, '', before);
    }
  });

  it.each(['My own class notes about volcanoes, written out in full for tomorrow.', 'Draft'])("keeps a teacher's own text and leaves their project untouched (#%#)", async input => {
    const { a, setInputText, loadProjectFromJson } = actions(input);
    expect((await a.onLoadFinishedExample()).ok).toBe(false);
    expect(loadProjectFromJson).not.toHaveBeenCalled();
    expect(setInputText).not.toHaveBeenCalled();
  });

  it('loads a requested example once in an empty workspace with Strict Mode enabled', async () => {
    localStorage.clear();
    const { a, setInputText, loadProjectFromJson } = actions('');
    const onAutoLoadExampleDone = vi.fn();
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    await act(async () => root.render(React.createElement(React.StrictMode, null, React.createElement(LM, {
      autoLoadFinishedExample: true, onAutoLoadExampleDone, onLoadFinishedExample: a.onLoadFinishedExample,
    }))));
    expect(fetch).toHaveBeenCalledOnce();
    expect(loadProjectFromJson).toHaveBeenCalledOnce();
    expect(onAutoLoadExampleDone).toHaveBeenCalledOnce();
    expect(setInputText).toHaveBeenCalledWith(pack.history[0].data);
  });

  it.each(['home', 'editor'])('cancels a pending %s download when the teacher starts typing instead', async from => {
    const { a, setInputText, loadProjectFromJson } = actions('');
    let finish;
    const pending = new Promise(resolve => { finish = resolve; });
    fetch.mockReturnValue(pending);
    open({ actions: { teacherGuide: { firstVisit: true }, onLoadFinishedExample: a.onLoadFinishedExample } });
    if (from === 'home') act(() => $('[data-lesson-map-finished-example]').click());
    act(() => $('[data-lesson-map-branch="lesson"]').click());
    act(() => $('[data-lesson-map-source="paste"]').click());
    if (from === 'editor') act(() => $('[data-lesson-map-finished-example-step1]').click());
    expect(fetch).toHaveBeenCalledOnce();
    const field = $('[data-lesson-map-paste-textarea]');
    act(() => {
      field.focus();
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, 'Saved draft');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      finish({ ok: true, json: async () => pack });
      await pending;
    });
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('Saved draft');
    expect(loadProjectFromJson).not.toHaveBeenCalled();
    expect(setInputText).not.toHaveBeenCalled();
  });
});

describe('key terms', () => {
  it('does not offer "called" as a vocabulary word', () => {
    const terms = LM.extractKeyTerms('A green pigment called chlorophyll captures energy. Tiny openings called stomata take in carbon dioxide.', 10);
    expect(terms).toContain('chlorophyll');
    expect(terms).not.toContain('called');
  });
});

describe('the Vocabulary box with no AI', () => {
  const settle = () => act(async () => { await new Promise(r => setTimeout(r, 90)); });

  it('opens the word editor with the sample\'s own words, says where they came from, and has a way back', async () => {
    open({ ai: false });
    chooseConnected();
    act(() => $('[data-lesson-map-starter="photosynthesis"]').click());
    act(() => $('[data-lesson-map-box-offline-dict]').click());
    await settle();
    expect($('[data-lesson-map-grab-from-lesson]').textContent).toContain('came from your Step 1 passage');
    expect($('#lesson-map-grab-input').value).toBe('photosynthesis, chlorophyll, sunlight, energy, glucose, oxygen, algae, bacteria');
    expect(document.activeElement).toBe($('#lesson-map-grab-input'));
    act(() => $('[data-lesson-map-grab-back-to-lesson]').click());
    expect($('[data-lesson-map-grab-form]')).toBeNull();
    expect($('[data-lesson-map-step3-ai-hint]')).not.toBeNull();
  });

  it('the Step 3 banner button opens the same editor', async () => {
    open({ ai: false });
    chooseConnected();
    act(() => $('[data-lesson-map-starter="branches"]').click());
    act(() => $('[data-lesson-map-step3-offline-glossary]').click());
    await settle();
    expect($('[data-lesson-map-grab-from-lesson]')).not.toBeNull();
    expect($('#lesson-map-grab-input').value).toContain('legislative, executive, judicial');
  });
});

describe('words for a list made from the passage', () => {
  it('every built-in sample has a hand-picked list whose words are in its passage', () => {
    // The starters are read through the chips of each role's Step 1 row; here the helper is asked directly.
    const samples = [
      "Photosynthesis is the process that plants, algae, and some bacteria use to turn sunlight into food. Inside a plant's leaves, a green pigment called chlorophyll captures energy from the sun. The plant takes in carbon dioxide from the air through tiny openings called stomata, and it absorbs water from the soil through its roots. Using the sun's energy, the plant combines the carbon dioxide and water to make glucose, a kind of sugar that stores energy for later. As a by-product, the plant releases oxygen back into the air — the same oxygen that animals and people need to breathe. Without photosynthesis, most life on Earth could not survive.",
    ];
    for (const text of samples) {
      const terms = LM.sourceKeyTerms(text, 10);
      expect(terms.length).toBeGreaterThanOrEqual(5);
      for (const term of terms) expect(text.toLowerCase(), term).toContain(term);
    }
  });

  it("a teacher's own passage still goes through the extractor", () => {
    const own = 'Volcanoes erupt when magma rises through the crust. Magma that reaches the surface is called lava, and volcanoes build up from cooled lava.';
    expect(LM.sourceKeyTerms(own, 10)).toEqual(LM.extractKeyTerms(own, 10));
  });
});
