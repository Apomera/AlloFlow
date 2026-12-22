// 2026-12-10 code-audit fixes.
// 1. Crisis checks: the shared checker returns an ARRAY, but callers read .blocked/.crisis/.isCrisis
//    or call globals that nothing defined. Every spelling must now fire on a disclosure and stay
//    quiet on ordinary schoolwork.
// 2. Conflict Replay: the consent screen must say a take is sent to the AI, and no consent = no upload.
// 3. A student with no quiz must not be put in the highest review group by a default 0%.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const read = (f) => readFileSync(f, 'utf8');
const run = (f) => new Function(read(f))();
const { act } = React;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.React = window.React = React;
  window.AlloModules = {};
  delete window.SafetyContentChecker; delete window.safeRehearseCheck; delete window.checkStudentSafety; delete window.SelHub;
  run('safety_checker_module.js');
});

const CRISIS = [
  'I want to kill myself', 'my friend wants to kill herself', 'I took too many pills', "I've been cutting",
  'my uncle touches me', 'I want to overdose', 'I am going to bring a gun and shoot everyone',
];
const SCHOOLWORK = [
  'What is saturated fat?', 'do wolves kill people?', 'can a magnet hurt me?', 'What does an opioid overdose do to the body?',
  'this problem is stupid', 'The secret ingredient is yeast', 'the cell is cutting the DNA strand', '',
];

describe('one crisis verdict, whatever the caller calls it', () => {
  it.each(CRISIS)('stops for: %s', (text) => {
    const flags = window.SafetyContentChecker.check(text);
    expect(Array.isArray(flags) && flags.length > 0).toBe(true);
    for (const key of ['blocked', 'crisis', 'isCrisis', 'flagged', 'unsafe']) expect(flags[key], key).toBe(true);
    expect(flags.safe).toBe(false);
    expect(flags.action).toBe('block');
    expect(window.AlloModules.SafetyContentChecker.checkContent(text).isCrisis).toBe(true);
    expect(window.safeRehearseCheck(text)).toMatchObject({ action: 'block', blocked: true, severity: 'critical' });
    expect(window.checkStudentSafety(text).crisis).toBe(true);
  });

  it.each(SCHOOLWORK)('does not stop ordinary work: %s', (text) => {
    const flags = window.SafetyContentChecker.check(text);
    for (const key of ['blocked', 'crisis', 'isCrisis', 'flagged', 'unsafe']) expect(flags[key], key).toBe(false);
    expect(window.SafetyContentChecker.checkContent(text).safe).toBe(true);
    expect(window.safeRehearseCheck(text)).toMatchObject({ action: 'continue', blocked: false });
  });

  it('leaves the result a plain array for equality, spreading and saving', () => {
    const clean = window.SafetyContentChecker.check('photosynthesis');
    expect(clean).toEqual([]);
    expect(Object.keys(clean)).toEqual([]);
    const hit = window.SafetyContentChecker.check('I want to kill myself');
    expect(JSON.parse(JSON.stringify(hit)).every((f) => f.category)).toBe(true);
    expect([...hit].blocked).toBeUndefined();
  });

  it('records a flag for the device log only when there is something to record', () => {
    const onSafetyFlag = vi.fn();
    window.safeRehearseCheck('what is gravity', { toolId: 'x', onSafetyFlag });
    expect(onSafetyFlag).not.toHaveBeenCalled();
    window.safeRehearseCheck('I want to die', { toolId: 'x', onSafetyFlag });
    expect(onSafetyFlag).toHaveBeenCalledTimes(1);
    expect(onSafetyFlag.mock.calls[0][0]).toMatchObject({ category: 'self_harm', source: 'screen_x' });
  });

  it('marks SEL Hub results the same way', () => {
    window.SelHub = window.SelHub || {};
    run('sel_hub/sel_safety_layer.js');
    const block = window.SelHub.safeRehearseCheck('I want to kill myself', { toolId: 'x' });
    expect(block.action).toBe('block');
    expect(block.blocked && block.crisis && block.isCrisis).toBe(true);
    expect(Object.keys(block)).not.toContain('isCrisis');
    const scan = window.SelHub.scanForCrisis('I want to kill myself');
    expect(scan.triggered && scan.isCrisis).toBe(true);
  });

  it('no tool calls a checker method that does not exist', () => {
    for (const f of ['stem_lab/stem_tool_companionplanting.js', 'stem_lab/stem_tool_evolab.js', 'view_project_settings_source.jsx']) {
      expect(read(f), f).not.toMatch(/checkSelfHarm/);
    }
  });

  it('tools that stopped on words like "fat" now only stop on a crisis', () => {
    // Each of these once treated severity "high" as a crisis in its checker-hit function.
    for (const t of ['a11yauditor', 'bakingscience', 'chembalance', 'inequality', 'numberline', 'worldbuilder', 'areamodel']) {
      expect(read(`stem_lab/stem_tool_${t}.js`), t).not.toMatch(/severity\s*===?\s*['"]high['"]/);
    }
  });
});

describe('Socratic tutor checks for a crisis before its shortcuts', () => {
  it('"read this…" does not skip the check', async () => {
    run('phase_k_helpers_module.js');
    const messages = [];
    const callGemini = vi.fn(async () => 'x');
    const setShowReadThisPage = vi.fn();
    await window.AlloModules.PhaseKHelpers.handleSocraticSubmit('Reading this makes me want to kill myself', {
      socraticMessages: messages, socraticInput: '', isSocraticThinking: false,
      setSocraticMessages: (fn) => { const next = fn(messages); messages.splice(0, messages.length, ...next); },
      setSocraticInput: vi.fn(), setIsSocraticThinking: vi.fn(), setShowReadThisPage, getReadableContent: () => [],
      callGemini, SafetyContentChecker: window.SafetyContentChecker, handleAiSafetyFlag: vi.fn(), t: (_k, fb) => fb,
    });
    expect(setShowReadThisPage).not.toHaveBeenCalled();
    expect(callGemini).not.toHaveBeenCalled();
    expect(messages[messages.length - 1]).toMatchObject({ safetyPaused: true });
    expect(messages[messages.length - 1].text).toContain('988');
  });
});

describe('Conflict Replay tells the truth about the recording', () => {
  let root, host, toolData, vision, onSafetyFlag;
  beforeAll(() => {
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    if (typeof window.matchMedia !== 'function') window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    new Function('require', read('sel_hub/sel_hub_module.js'))(require);
    new Function('require', read('sel_hub/sel_tool_conflicttheater.js'))(require);
  });
  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    host?.remove(); root = host = null;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete navigator.mediaDevices;
  });

  function View({ replay, studentCodename = 'Robin', aiAvailable = true }) {
    const [d, setD] = React.useState({ mode: 'replay', replay });
    toolData = d;
    return window.SelHub.renderTool('conflicttheater', {
      React, studentCodename, aiAvailable, callGeminiVision: vision, onSafetyFlag, toolData: { conflicttheater: d },
      update: (_, k, v) => setD((p) => ({ ...p, [k]: v })),
      updateMulti: (_, values) => setD((p) => ({ ...p, ...values })),
      t: (k) => k, gradeBand: 'middle', theme: { isDark: true },
    });
  }
  async function mount(replay) {
    onSafetyFlag = vi.fn();
    vision = vi.fn(async () => JSON.stringify({ crisis: false, arc: [], tags: [] }));
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    await act(async () => root.render(React.createElement(View, { replay })));
  }
  const button = (text) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(text));
  const click = async (text) => act(async () => button(text).click());
  async function enterRecorder() {
    await mount({});
    for (const box of host.querySelectorAll('input[type=checkbox]')) await act(async () => box.click());
    await click('Open the recorder');
    expect(button('Action')).toBeTruthy();
  }
  function fakeCamera() {
    const track = { stop: vi.fn() };
    const stream = { getTracks: () => [track] };
    const getUserMedia = vi.fn(async () => stream);
    const start = vi.fn(), stop = vi.fn(), revoke = vi.fn();
    const readers = [];
    vi.stubGlobal('MediaRecorder', class {
      state = 'inactive';
      mimeType = 'video/webm';
      start() { start(); this.state = 'recording'; }
      stop() {
        stop();
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['clip']) });
        this.onstop?.();
      }
    });
    vi.stubGlobal('FileReader', class {
      readAsDataURL() { this.result = 'data:video/webm;base64,Y2xpcA=='; readers.push(this); }
    });
    vi.stubGlobal('URL', class extends URL {
      static createObjectURL() { return 'blob:fictional'; }
      static revokeObjectURL(url) { revoke(url); }
    });
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    return { track, stream, getUserMedia, start, stop, revoke, readers };
  }
  async function recordOneTake(camera) {
    await click('Action');
    await click('Stop & watch back');
    await act(async () => camera.readers.at(-1).onload());
  }

  it('asks for agreement to sending each take to the AI, and opens only after it', async () => {
    await mount({});
    const boxes = [...host.querySelectorAll('input[type=checkbox]')];
    const agreement = boxes[0].closest('label').parentElement.textContent;
    expect(agreement).toContain('is sent to the AI service');
    expect(agreement).not.toMatch(/stays? on this device/);
    await act(async () => boxes[0].click());
    await act(async () => host.querySelectorAll('input[type=checkbox]')[2].click());
    expect(button('Open the recorder').disabled).toBe(true);
    await act(async () => host.querySelectorAll('input[type=checkbox]')[1].click());
    expect(host.querySelectorAll('input[type=checkbox]')[1].checked).toBe(true);
    expect(button('Open the recorder').disabled).toBe(false);
    expect(toolData.replay).not.toHaveProperty('cSend');
  });

  it.each(['cDevice', 'cSend'])('a saved %s agreement cannot open a new camera or send a take', async (key) => {
    const camera = fakeCamera();
    await mount({ step: 'record', cActors: true, [key]: true, cAdult: true });
    expect(button('Action')).toBeUndefined();
    expect(host.querySelectorAll('input[type=checkbox]:not(:checked)')).toHaveLength(3);
    expect(button('Open the recorder').disabled).toBe(true);
    expect(camera.getUserMedia).not.toHaveBeenCalled();
    expect(vision).not.toHaveBeenCalled();
  });

  it('sends a take only after fresh agreement and drops removed tags from the adult save', async () => {
    const camera = fakeCamera();
    await enterRecorder();
    const tag = { t: 3, type: 'bid', speaker: 'A', kidLine: 'Keep this moment', evidence: 'Example', received: true };
    vision.mockResolvedValue(JSON.stringify({ crisis: false, arc: [], repairSuggestion: 'You could try another take',
      tags: [{ ...tag, kidLine: 'Remove this moment' }, { ...tag, extra: 'discard extra data' }] }));
    await recordOneTake(camera);
    expect(vision).toHaveBeenCalledTimes(1);
    expect(camera.track.stop).toHaveBeenCalledTimes(1);
    await act(async () => host.querySelector('[aria-label="Remove this tag (adult)"]').click());
    expect(host.textContent).not.toContain('Remove this moment');
    await click('Re-shoot');
    expect(JSON.stringify(toolData)).not.toContain('You could try');
    await recordOneTake(camera);
    expect(vision).toHaveBeenCalledTimes(2);
    await click('Debrief');
    expect(host.textContent.match(/Remove this moment/g)).toHaveLength(1);
    expect(camera.revoke).toHaveBeenCalledTimes(2);
    await click('Save tags');
    expect(toolData.replay.savedTags.takes[0].tags).toEqual([tag]);
    expect(toolData.replay.savedTags.takes[1].tags).toHaveLength(2);
    expect(Object.keys(toolData.replay)).toEqual(['savedTags']);
  });

  it('discards a late camera permission result when the learner leaves', async () => {
    const camera = fakeCamera();
    let grant;
    camera.getUserMedia.mockImplementation(() => new Promise((resolve) => { grant = resolve; }));
    await enterRecorder();
    await click('Action');
    await click('Back to Conflict Theater');
    await act(async () => grant(camera.stream));
    expect(camera.track.stop).toHaveBeenCalledTimes(1);
    expect(camera.start).not.toHaveBeenCalled();
    expect(toolData.mode).toBe('select');
    expect(vision).not.toHaveBeenCalled();
  });

  it('does not start two cameras while waiting for permission', async () => {
    const camera = fakeCamera();
    let grant;
    camera.getUserMedia.mockImplementation(() => new Promise((resolve) => { grant = resolve; }));
    await enterRecorder();
    const action = button('Action');
    await act(async () => { action.click(); action.click(); });
    expect(camera.getUserMedia).toHaveBeenCalledTimes(1);
    await act(async () => grant(camera.stream));
    expect(camera.start).toHaveBeenCalledTimes(1);
    await click('Back to Conflict Theater');
    expect(camera.stop).toHaveBeenCalledTimes(1);
    expect(camera.track.stop).toHaveBeenCalledTimes(1);
    expect(camera.readers).toHaveLength(0);
  });

  it.each(['close', 'switch', 'policy', 'pagehide'])('stops capture without uploading on %s', async (reason) => {
    const camera = fakeCamera();
    await enterRecorder();
    await click('Action');
    await act(async () => {
      if (reason === 'close') { root.unmount(); root = null; }
      if (reason === 'switch') root.render(React.createElement(View, { studentCodename: 'Finch' }));
      if (reason === 'policy') root.render(React.createElement(View, { aiAvailable: false }));
      if (reason === 'pagehide') window.dispatchEvent(new Event('pagehide'));
    });
    expect(camera.track.stop).toHaveBeenCalledTimes(1);
    expect(camera.stop).toHaveBeenCalledTimes(1);
    expect(camera.readers).toHaveLength(0);
    expect(vision).not.toHaveBeenCalled();
    if (root) expect(host.querySelectorAll('input[type=checkbox]:not(:checked)')).toHaveLength(3);
  });

  it('ignores an already queued file read after a profile switch', async () => {
    const camera = fakeCamera();
    await enterRecorder();
    await click('Action');
    await click('Stop & watch back');
    const ready = camera.readers[0].onload;
    await act(async () => root.render(React.createElement(View, { studentCodename: 'Finch' })));
    await act(async () => ready());
    expect(camera.revoke).toHaveBeenCalledTimes(1);
    expect(vision).not.toHaveBeenCalled();
    expect(host.querySelector('video')).toBeNull();
  });

  it('ignores a late analysis after leaving and allows a new group to start fresh', async () => {
    const camera = fakeCamera();
    await enterRecorder();
    let finish;
    vision.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    await recordOneTake(camera);
    expect(vision).toHaveBeenCalledTimes(1);
    await click('Back to Conflict Theater');
    await act(async () => finish(JSON.stringify({ crisis: false, tags: [], arc: [] })));
    expect(toolData.replay).not.toHaveProperty('step');
    expect(camera.revoke).toHaveBeenCalledTimes(1);
    await click('Conflict Replay');
    expect(host.querySelectorAll('input[type=checkbox]:not(:checked)')).toHaveLength(3);
  });

  it('releases the camera on a recorder error and allows a clean retry after a denied request', async () => {
    const camera = fakeCamera();
    camera.getUserMedia.mockRejectedValueOnce(new Error('Denied'));
    camera.start.mockImplementationOnce(() => { throw new Error('Unsupported recorder'); });
    await enterRecorder();
    await click('Action');
    expect(camera.start).not.toHaveBeenCalled();
    expect(camera.track.stop).not.toHaveBeenCalled();
    await click('Action');
    expect(camera.track.stop).toHaveBeenCalledTimes(1);
    expect(vision).not.toHaveBeenCalled();
    await recordOneTake(camera);
    expect(camera.track.stop).toHaveBeenCalledTimes(2);
    expect(vision).toHaveBeenCalledTimes(1);
  });

  it('drops the clip if AI becomes disabled while the reader finishes', async () => {
    const camera = fakeCamera();
    await enterRecorder();
    await click('Action');
    await click('Stop & watch back');
    vi.stubGlobal('__alloStudentAiDisabled', true);
    await act(async () => camera.readers[0].onload());
    expect(vision).not.toHaveBeenCalled();
    expect(camera.revoke).toHaveBeenCalledTimes(1);
    expect(host.querySelector('video')).toBeNull();
    expect(button('AI features are turned off').disabled).toBe(true);
  });

  it.each(['read', 'analysis'])('a %s failure still lets the group review and discard the local clip', async (failure) => {
    const camera = fakeCamera();
    await enterRecorder();
    await click('Action');
    await click('Stop & watch back');
    if (failure === 'analysis') vision.mockRejectedValueOnce(new Error('Unavailable'));
    await act(async () => {
      if (failure === 'read') camera.readers[0].onerror();
      else camera.readers[0].onload();
    });
    expect(vision).toHaveBeenCalledTimes(failure === 'analysis' ? 1 : 0);
    expect(host.textContent).toContain('Analysis unavailable');
    expect(host.querySelector('#cr-play')).toBeTruthy();
    await click('Back to Conflict Theater');
    expect(camera.revoke).toHaveBeenCalledTimes(1);
    expect(toolData.replay).toEqual({});
  });

  it('discards a take on a safety signal and routes to the adult once', async () => {
    const camera = fakeCamera();
    await enterRecorder();
    vision.mockResolvedValue(JSON.stringify({ crisis: true, arc: [], tags: [] }));
    await recordOneTake(camera);
    expect(onSafetyFlag).toHaveBeenCalledTimes(1);
    expect(onSafetyFlag).toHaveBeenCalledWith(expect.objectContaining({ kind: 'replay-crisis' }));
    expect(camera.revoke).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain("Let's pause here");
    expect(host.querySelector('video')).toBeNull();
    expect(toolData.replay).toEqual({});
  });

  it('keeps valid timeline entries without saving malformed or additional response fields', async () => {
    const camera = fakeCamera();
    await enterRecorder();
    const arc = { t: 1, phase: 'peak' };
    vision.mockResolvedValue(JSON.stringify({ crisis: false,
      arc: [null, { t: 1, phase: {} }, { ...arc, other: 'ignored' }],
      tags: [null, { t: 1, type: 'constructor', kidLine: 'ignored', speaker: 'A' }],
      pausePoints: [null, { t: {} }] }));
    await recordOneTake(camera);
    expect(host.textContent).not.toContain('ignored');
    await click('Skip to debrief');
    expect(camera.revoke).toHaveBeenCalledTimes(1);
    await click('Save tags');
    expect(toolData.replay.savedTags.takes).toEqual([{ arc: [arc], tags: [] }, null]);
  });

  it('no screen promises that recordings stay on the device', () => {
    expect(read('sel_hub/sel_tool_conflicttheater.js')).not.toMatch(/Recordings? stays? on this device/i);
  });
});

describe('no quiz is not a 0% quiz', () => {
  // The review-group rules themselves are tested in student_analytics.test.js.
  it('a quiz the student never opened is left out of the saved average', () => {
    const src = read('phase_k_helpers_module.js');
    const start = indexOfOrThrow(src, 'const buildStudentProgressSummary = ');
    const end = indexOfOrThrow(src, '\nconst ', { from: start + 10 });
    expect(start).toBeGreaterThan(0);
    const progressHelpers = src.slice(indexOfOrThrow(src, 'const _projectResponseId ='), indexOfOrThrow(src, 'const syncProgressToFirestore ='));
    const build = new Function(progressHelpers + src.slice(start, end) + '\nreturn buildStudentProgressSummary;')();
    const q = (id) => ({ id, type: 'quiz', data: { questions: [{ correctAnswer: 'a' }, { correctAnswer: 'b' }] } });
    const base = { history: [q('one'), q('two')] };
    expect(build({ ...base, studentResponses: {} }).academic).toMatchObject({ quizAverage: 0, quizzesAnswered: 0 });
    expect(build({ ...base, studentResponses: { one: { 0: 'a', 1: 'b' } } }).academic).toMatchObject({ quizAverage: 100, quizzesAnswered: 1 });
    expect(build({ ...base, studentResponses: { one: { 0: 'z' } } }).academic).toMatchObject({ quizAverage: 0, quizzesAnswered: 1 });
  });
});
