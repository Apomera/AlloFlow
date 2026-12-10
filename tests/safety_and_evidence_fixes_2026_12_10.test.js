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
  let root, host, toolData, vision;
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
    vi.unstubAllGlobals();
    delete navigator.mediaDevices;
  });

  function View({ replay }) {
    const [d, setD] = React.useState({ replay });
    toolData = d;
    return window.SelHubConflictReplay.render(
      { callGeminiVision: vision, updateMulti: () => {} },
      { h: React.createElement, fg: (c) => c, bg: (c) => c, d, upd: (k, v) => setD((p) => ({ ...p, [k]: v })), announceSR: () => {}, band: 'middle' },
    );
  }
  async function mount(replay) {
    vision = vi.fn(async () => JSON.stringify({ crisis: false, arc: [], tags: [] }));
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    await act(async () => root.render(React.createElement(View, { replay })));
  }
  const button = (text) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(text));
  async function recordOneTake() {
    let rec;
    vi.stubGlobal('MediaRecorder', class {
      constructor() { rec = this; this.state = 'inactive'; this.mimeType = 'video/webm'; }
      start() { this.state = 'recording'; }
      stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['clip']) }); this.onstop(); }
    });
    URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } });
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: () => Promise.resolve() });
    await act(async () => { button('Action').click(); await new Promise((r) => setTimeout(r, 20)); });
    await act(async () => { rec.stop(); await new Promise((r) => setTimeout(r, 120)); });
  }

  it('asks for agreement to sending each take to the AI, and opens only after it', async () => {
    await mount({});
    expect(host.textContent).toContain('is sent to the AI service');
    expect(host.textContent).not.toMatch(/stays? on this device/);
    const boxes = [...host.querySelectorAll('input[type=checkbox]')];
    await act(async () => boxes[0].click());
    await act(async () => host.querySelectorAll('input[type=checkbox]')[2].click());
    expect(button('Open the recorder').disabled).toBe(true);
    await act(async () => host.querySelectorAll('input[type=checkbox]')[1].click());
    expect(toolData.replay.cSend).toBe(true);
    expect(button('Open the recorder').disabled).toBe(false);
  });

  it('sends a take only when the group agreed to that', async () => {
    // An agreement to the old "stays on this device" wording is not an agreement to upload.
    await mount({ step: 'record', cActors: true, cDevice: true, cAdult: true });
    await recordOneTake();
    expect(vision).not.toHaveBeenCalled();
    expect(toolData.replay.step).toBe('replay');
    await act(async () => root.unmount()); host.remove(); root = null;

    await mount({ step: 'record', cActors: true, cSend: true, cAdult: true });
    await recordOneTake();
    expect(vision).toHaveBeenCalledTimes(1);
  });

  it('no screen promises that recordings stay on the device', () => {
    expect(read('sel_hub/sel_tool_conflicttheater.js')).not.toMatch(/Recordings? stays? on this device/i);
  });
});

describe('no quiz is not a 0% quiz', () => {
  // The review-group rules themselves are tested in student_analytics.test.js.
  it('a quiz the student never opened is left out of the saved average', () => {
    const src = read('phase_k_helpers_module.js');
    const start = src.indexOf('const buildStudentProgressSummary = ');
    const end = src.indexOf('\nconst ', start + 10);
    expect(start).toBeGreaterThan(0);
    const build = new Function(src.slice(start, end) + '\nreturn buildStudentProgressSummary;')();
    const q = (id) => ({ id, type: 'quiz', data: { questions: [{ correctAnswer: 'a' }, { correctAnswer: 'b' }] } });
    const base = { history: [q('one'), q('two')] };
    expect(build({ ...base, studentResponses: {} }).academic).toMatchObject({ quizAverage: 0, quizzesAnswered: 0 });
    expect(build({ ...base, studentResponses: { one: { 0: 'a', 1: 'b' } } }).academic).toMatchObject({ quizAverage: 100, quizzesAnswered: 1 });
    expect(build({ ...base, studentResponses: { one: { 0: 'z' } } }).academic).toMatchObject({ quizAverage: 0, quizzesAnswered: 1 });
  });
});
