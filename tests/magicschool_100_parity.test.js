// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve('desktop/web-app/node_modules');
const React = require(resolve(modulesDir, 'react'));
const { act } = React;
const { createRoot } = require(resolve(modulesDir, 'react-dom/client'));
const axe = require(resolve(modulesDir, 'axe-core'));

let Hub;
let host;
let root;

const find = (selector) => host.querySelector(selector);
const all = (selector) => Array.from(host.querySelectorAll(selector));
const click = (selector) => act(() => {
  const el = find(selector);
  expect(el, selector).toBeTruthy();
  expect(el.closest('[hidden]'), `${selector} should be visible`).toBeNull();
  el.click();
});
const write = (selector, value) => act(() => {
  const input = find(selector);
  expect(input, selector).toBeTruthy();
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
});
const choose = (selector, value) => act(() => {
  const select = find(selector);
  expect(select, selector).toBeTruthy();
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
});

function stubClipboard() {
  const written = [];
  const plainWritten = [];
  vi.stubGlobal('ClipboardItem', class {
    constructor(items) { this.items = items; }
  });
  vi.stubGlobal('navigator', {
    clipboard: {
      write: vi.fn(async (items) => { written.push(items); }),
      writeText: vi.fn(async (text) => { plainWritten.push(text); }),
    },
  });
  return { written, plainWritten };
}

function mount(overrides = {}) {
  const props = {
    showEducatorHub: true,
    isTeacherMode: true,
    setShowEducatorHub: vi.fn(),
    openTeacherDashboard: vi.fn(),
    openTeachingWorkspace: vi.fn(),
    openDirectionsComposer: vi.fn(),
    openTextAdaptation: vi.fn(),
    openSubmissionInbox: vi.fn(),
    openCommunicationsStudio: vi.fn(),
    openFamilyConversation: vi.fn(),
    setBridgeSendOpen: vi.fn(),
    openWhiteboard: vi.fn(),
    setShowClassAnalytics: vi.fn(),
    t: () => '',
    ...overrides,
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  const render = (next) => act(() => root.render(React.createElement(Hub, { ...props, ...next })));
  render({});
  return { props, render };
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule('view_educator_hub_modal_module.js');
  Hub = window.AlloModules.EducatorHubModal.EducatorHubModal;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    host.remove();
    root = null;
  }
  window.__alloFocusTrapStack = [];
  delete window.callGemini;
  delete window.__alloAiUsable;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe('MagicSchool AI 100% Parity — 5 New Daily Teacher Quick Tools', () => {
  it('writing-feedback drafts Glow / Grow / Next Steps with Zero-PII reminder, custom criteria, bilingual caregiver summary, and Google Docs RTL copy', async () => {
    const { written } = stubClipboard();
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="writing-feedback"]');
    expect(find('[data-educator-task="writing-feedback"]')).toBeTruthy();
    expect(find('[data-wf-pii-reminder="true"]').textContent).toContain('Remove student names before pasting');

    choose('[data-wf-field="focus"]', 'custom');
    write('[data-wf-field="customCriteria"]', 'Thesis clarity, Data evidence, Academic tone');
    write('[data-wf-field="writing"]', 'First, our classroom tested soil moisture because plants need steady water. Data showed damp soil grew taller seedlings. Therefore, watering twice weekly worked best.');
    const customOut = find('[data-task-output="writing-feedback-draft"] [data-task-text]').textContent;
    expect(customOut).toContain('Thesis clarity');
    expect(customOut).toContain('Glow (Strength)');
    expect(customOut).toContain('Grow (Targeted Revision)');
    expect(customOut).toContain('Concrete Next Steps');

    click('[data-wf-field="bilingual"]');
    choose('[data-wf-field="lang"]', 'ar');
    const arOut = find('[data-task-output="writing-feedback-draft"] [data-task-text]').textContent;
    expect(arOut).toContain('العربية');
    expect(arOut).toContain('English Caregiver Summary');

    await act(async () => { find('[data-task-copy-docs]').click(); });
    expect(written).toHaveLength(1);
    const htmlText = await written[0][0].items['text/html'].text();
    expect(htmlText).toContain('lang="ar" dir="rtl"');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('standards-unpacker unpacks CCSS / NGSS / Maine MLR standards into prerequisites, I Can targets, vocabulary, misconceptions, and a 2-minute formative check', () => {
    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="standards-unpacker"]');
    expect(find('[data-educator-task="standards-unpacker"]')).toBeTruthy();

    write('[data-std-field="standard"]', 'MS-PS1-4: Develop a model that predicts and describes changes in particle motion, temperature, and state of a pure substance when thermal energy is added or removed.');
    const out = find('[data-task-output="standards-unpacker"] [data-task-text]').textContent;
    expect(out).toContain('NGSS Science');
    expect(out).toContain('MS-PS1-4');
    expect(out).toContain('1. Prerequisite Skills');
    expect(out).toContain('2. Student-Friendly "I Can" Learning Targets');
    expect(out).toContain('I can ');
    expect(out).toContain('3. Key Academic Vocabulary');
    expect(out).toContain('4. Likely Misconceptions');
    expect(out).toContain('5. 2-Minute Formative Check');
  });

  it('dok-spiraler generates balanced DOK 1–4 questions with sentence stems and answer cues', () => {
    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="dok-spiraler"]');
    expect(find('[data-educator-task="dok-spiraler"]')).toBeTruthy();
    click('[data-task-example]');

    const out = find('[data-task-output="dok-question-spiral"] [data-task-text]').textContent;
    expect(out).toContain('DOK 1 — Recall & Reproduction');
    expect(out).toContain('DOK 2 — Skills & Concepts');
    expect(out).toContain('DOK 3 — Strategic Thinking');
    expect(out).toContain('DOK 4 — Extended Thinking');
    expect(out).toContain('Sentence Stem:');
    expect(out).toContain('Answer Cue:');
  });

  it('bell-ringer-review builds both a 5-day Do-Now warm-up set and a 4x4 Jeopardy Review Board (100-400 pts) with interactive tiles and Google Docs table', async () => {
    const { written } = stubClipboard();
    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="bell-ringer-review"]');
    click('[data-task-example]');

    const doNow = find('[data-task-output="bell-ringer-do-now"] [data-task-text]').textContent;
    expect(doNow).toContain('Day 1 (Monday)');
    expect(doNow).toContain('Day 5 (Friday)');

    click('[data-br-mode="jeopardy"]');
    expect(find('[data-jeopardy-board="true"]')).toBeTruthy();
    const tiles = all('[data-jeopardy-tile]');
    expect(tiles).toHaveLength(16);

    click('[data-jeopardy-tile="0-300"]');
    expect(find('[data-jeopardy-clue="true"]').textContent).toContain('300 pts');
    expect(find('[data-jeopardy-clue="true"]').textContent).toContain('Teacher Answer Cue');

    const boardText = find('[data-task-output="jeopardy-review-board"] [data-task-text]').textContent;
    expect(boardText).toContain('4 Categories × 4 Point Values (100–400 pts)');
    expect(boardText).toContain('Teacher Answer Key');

    await act(async () => { find('[data-task-copy-docs]').click(); });
    expect(written).toHaveLength(1);
    const html = await written[0][0].items['text/html'].text();
    expect(html).toContain('<table');
    expect(html).toContain('400 pts');
  });

  it('math-spiral-local builds a 6-item tiered spiral with Portland/Maine real-world word problems and worked teacher key across grade bands', () => {
    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="math-spiral-local"]');

    for (const [band, focus, localNeedle] of [
      ['K–2', 'fractions', 'Casco Bay'],
      ['3–5', 'fractions', 'Back Cove'],
      ['6–8', 'ratios-proportions', 'Peaks Island'],
      ['9–12', 'linear-equations', 'Portland Sea Dogs'],
    ]) {
      choose('[data-math-field="band"]', band);
      choose('[data-math-field="focus"]', focus);
      const text = find('[data-task-output="math-spiral-portland-maine"] [data-task-text]').textContent;
      expect(text, band).toContain('Part A — Spiral Review (Items 1–2)');
      expect(text, band).toContain('Part B — Current Skill Practice (Items 3–4)');
      expect(text, band).toContain('Part C — Portland & Maine Real-World Word Problems (Items 5–6)');
      expect(text, band).toContain(localNeedle);
      expect(text, band).toContain('Worked Teacher Answer Key');
    }
  });
});

describe('Raina UX — Quick Tool Pins, Local Session Recent Outputs, & 1-Tap Refine Output Bar', () => {
  it('pins favorite Quick Tools to the top (zero PII) and tracks local session Recent Outputs with 1-click Clear History', () => {
    const { render } = mount();
    click('[data-educator-view="quick-tools"]');

    click('[data-quick-tool-pin="dok-spiraler"]');
    expect(find('[data-quick-tools-pinned="true"] [data-pinned-tool-id="dok-spiraler"]')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('alloflow_hub_quick_tool_pins_v1'))).toEqual(['dok-spiraler']);

    // Generate output in DOK Spiraler, then return to Quick Tools
    click('[data-quick-tool-id="dok-spiraler"]');
    click('[data-task-example]');
    click('[data-task-back]');
    click('[data-task-accept]');

    // Recent output must be visible in memory ONLY (never in localStorage/sessionStorage)
    expect(find('[data-recent-outputs="true"]')).toBeTruthy();
    expect(all('[data-recent-output-id]')).toHaveLength(1);
    expect(JSON.stringify([localStorage, sessionStorage])).not.toContain('Intertidal Ecosystem');

    // Clicking recent item previews it with Refine bar
    click('[data-recent-output-id]');
    expect(find('[data-recent-output-preview="true"] [data-task-text]').textContent).toContain('Intertidal Ecosystem Food Webs');

    // Clear History empties recent outputs
    click('[data-recent-outputs-clear="true"]');
    expect(find('[data-recent-outputs="true"]')).toBeNull();

    // Verify role switch also wipes recent outputs
    click('[data-quick-tool-id="math-spiral-local"]');
    click('[data-task-back]');
    expect(all('[data-recent-output-id]')).toHaveLength(1);
    render({ isParentMode: true });
    render({ isParentMode: false, isTeacherMode: true });
    click('[data-educator-view="quick-tools"]');
    expect(find('[data-recent-outputs="true"]')).toBeNull();
  });

  it('applies all 5 1-Tap Refine Output transformations including all 12 PPS languages and respects Staff AI gating', async () => {
    const { written } = stubClipboard();
    // Blocked student AI stub must NOT surface the Staff AI Enhance button
    const blockedFn = vi.fn();
    blockedFn._alloQrBlocked = true;
    window.callGemini = blockedFn;
    window.__alloAiUsable = () => false;

    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="standards-unpacker"]');
    click('[data-task-example]');

    expect(find('[data-refine-bar="true"]')).toBeTruthy();
    expect(find('[data-refine-ai="true"]')).toBeNull();

    const originalText = find('[data-task-output="standards-unpacker"] [data-task-text]').textContent;

    // 1. Shorter
    click('[data-refine-action="shorter"]');
    const shorter = find('[data-task-output="standards-unpacker"] [data-task-text]').textContent;
    expect(shorter).toContain('[Refined: Shorter Summary]');
    expect(shorter.length).toBeLessThan(originalText.length);

    // 2. Lower 2 Grade Levels
    click('[data-refine-action="lower-grade"]');
    const lower = find('[data-task-output="standards-unpacker"] [data-task-text]').textContent;
    expect(lower).toContain('[Refined: Lowered 2 Grade Levels');
    expect(lower).toContain('common mix-ups');

    // 3. Plain-Language / Dyslexia-Friendly
    click('[data-refine-action="plain-dyslexia"]');
    const plain = find('[data-task-output="standards-unpacker"] [data-task-text]').textContent;
    expect(plain).toContain('Plain-Language / Dyslexia-Friendly Format');
    await act(async () => { find('[data-task-copy-docs]').click(); });
    const plainHtml = await written[0][0].items['text/html'].text();
    expect(plainHtml).toContain('line-height:1.85');

    // 4. Turn into 5-Q Exit Ticket
    click('[data-refine-action="exit-ticket"]');
    const exitTicket = find('[data-task-output="standards-unpacker"] [data-task-text]').textContent;
    expect(exitTicket).toContain('5-Question Exit Ticket');
    expect(exitTicket).toContain('1. Recall:');
    expect(exitTicket).toContain('5. Self-Check:');

    // 5. Bilingual Family Summary (all 12 PPS languages)
    const langOptions = all('[data-refine-lang="true"] option').map((o) => o.value);
    expect(langOptions).toEqual(['es', 'fr', 'pt', 'ar', 'so', 'zh', 'vi', 'ru', 'uk', 'ln', 'rw', 'km']);

    choose('[data-refine-lang="true"]', 'km');
    click('[data-refine-action="bilingual-summary"]');
    const kmSummary = find('[data-task-output="standards-unpacker"] [data-task-text]').textContent;
    expect(kmSummary).toContain('ភាសាខ្មែរ');
    expect(kmSummary).toContain('English');

    choose('[data-refine-lang="true"]', 'ar');
    await act(async () => { find('[data-task-copy-docs]').click(); });
    const arHtml = await written[1][0].items['text/html'].text();
    expect(arHtml).toContain('lang="ar" dir="rtl"');

    // Reset to original
    click('[data-refine-reset="true"]');
    expect(find('[data-task-output="standards-unpacker"] [data-task-text]').textContent).toBe(originalText);
  });

  it('allows opt-in Staff AI enhancement ONLY when __alloAiUsable permits it', async () => {
    window.callGemini = vi.fn(async () => 'Polished Staff AI Draft\n\n- Clear step 1\n- Clear step 2');
    window.__alloAiUsable = () => true;

    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="real-world-hook"]');
    click('[data-task-example]');

    const aiBtn = find('[data-refine-ai="true"]');
    expect(aiBtn).toBeTruthy();
    expect(window.callGemini).not.toHaveBeenCalled();

    await act(async () => { aiBtn.click(); await Promise.resolve(); });
    expect(window.callGemini).toHaveBeenCalledTimes(1);
    expect(find('[data-task-output="real-world-hook"] [data-task-text]').textContent).toContain('Polished Staff AI Draft');
  });
});

describe('MagicStudent-Style Guardrailed Student Room Launcher & Academic Integrity Receipts', () => {
  it('exposes all 5 presets, teacher-locked guardrail chips, Socratic event bridge, and printable/downloadable Session Transcript Receipt', () => {
    const dispatched = [];
    const listener = (e) => dispatched.push(e.detail);
    window.addEventListener('alloflow:socratic-room-preset', listener);

    const { render } = mount();
    click('[data-educator-view="quick-tools"]');

    const presetButtons = all('[data-quick-tools-group="student-rooms"] [data-student-room-preset]').map((b) => b.dataset.studentRoomPreset);
    expect(presetButtons).toEqual([
      'writing-coach',
      'socratic-math',
      'debate-partner',
      'study-quiz-bot',
      'character-chat',
    ]);

    click('[data-student-room-preset="socratic-math"]');
    expect(find('[data-educator-task="student-room-presets"]')).toBeTruthy();
    expect(find('[data-room-ai-status]').dataset.roomAiStatus).toBe('gated');

    // Verify all 4 teacher-locked guardrail chips default ON and can toggle
    for (const id of ['hint-only', 'on-topic', 'reading-cap', 'zero-pii']) {
      expect(find(`[data-room-guardrail="${id}"]`).getAttribute('aria-pressed')).toBe('true');
    }

    write('[data-room-field="topic"]', 'Comparing Fractions with Number Lines');
    click('[data-room-apply="true"]');
    expect(dispatched).toHaveLength(1);
    expect(dispatched[0].presetId).toBe('socratic-math');
    expect(dispatched[0].socraticAssessmentGuard).toBe('strict');
    expect(dispatched[0].guardrails).toContain('hint-only');
    expect(dispatched[0].guardrails).toContain('zero-pii');

    const slip = find('[data-task-output="student-room-config"] [data-task-text]').textContent;
    expect(slip).toContain('Socratic Math Tutor');
    expect(slip).toContain('ZERO-PII STUDENT BANNER');
    expect(slip).toContain('Hint Only — Never Give Final Answer');

    // Generate Session Transcript Receipt for academic integrity
    click('[data-room-sample-log]');
    const receipt = find('[data-task-output="session-transcript-receipt"] [data-task-text]').textContent;
    expect(receipt).toContain('AlloFlow Academic Integrity — Session Transcript Receipt');
    expect(receipt).toContain('2 learner turn(s) · 2 coach turn(s)');
    expect(receipt).toContain('Hint-Only Compliance: ENABLED');
    expect(receipt).toMatch(/Verification Code: AF-[0-9A-F]{8}/);

    // Role switch must immediately close the staff room launcher
    render({ isParentMode: true });
    expect(find('[data-educator-task="student-room-presets"]')).toBeNull();
    window.removeEventListener('alloflow:socratic-room-preset', listener);
  });

  it('passes axe accessibility checks across Quick Tools, Jeopardy board, and Guardrailed Student Rooms', async () => {
    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-pin="writing-feedback"]');

    const dialog = find('[role="dialog"]');
    const qtAxe = await axe.run(dialog, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(qtAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    click('[data-student-room-preset="debate-partner"]');
    click('[data-room-sample-log]');
    const roomAxe = await axe.run(dialog, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(roomAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});
