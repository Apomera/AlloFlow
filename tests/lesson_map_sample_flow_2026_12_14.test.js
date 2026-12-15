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
      setHistory([{ id: 'r1', type: 'simplified', title: 'Reading', data: 'x' }, { id: 'r2', type: 'glossary', title: 'Words', data: [] }]);
      setInputText('The finished example reading about how a leaf makes sugar from light, water and air.');
      return { ok: true, gradeLevel: '7th Grade' };
    };
    return React.createElement(LM, {
      t: (k) => k, addToast: vi.fn(), isTeacherMode: true,
      inputText, setInputText, sourceTopic, setSourceTopic, gradeLevel, setGradeLevel,
      history, aiTextAvailable: props.ai === true, onLoadFinishedExample,
    });
  }
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(Host)); });
  return seen;
}

const chooseConnected = () => act(() => { [...host.querySelectorAll('button')].find(b => /Build a Connected Lesson/.test(b.textContent)).click(); });

describe('Step 1 sample row', () => {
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

describe('workspace action: load the finished example', () => {
  const pack = { allopack: { gradeLevel: '7th Grade' }, history: [{ type: 'simplified', data: 'The example reading about leaves and light.' }] };
  function actions(inputText) {
    const setInputText = vi.fn();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => pack })));
    const a = LM.createWorkspaceActions({
      t: () => '', addToast: vi.fn(), inputText, setInputText, isCanvas: false,
      loadProjectFromJson: vi.fn(async () => ({ success: true })),
      setLessonMapMode: vi.fn(), setLessonMapSurface: vi.fn(),
    });
    return { a, setInputText };
  }

  it('replaces a built-in sample passage so the source matches the example, and reports the grade', async () => {
    const sample = 'The United States Constitution divides federal power among three branches so no single group has total control. The legislative branch, made up of Congress, writes and votes on laws. The executive branch, led by the President, carries out and enforces those laws. The judicial branch, headed by the Supreme Court, interprets the Constitution and settles disputes about what laws mean. Through a system called checks and balances, each branch can limit the power of the others.';
    const { a, setInputText } = actions(sample);
    expect(await a.onLoadFinishedExample()).toEqual({ ok: true, gradeLevel: '7th Grade' });
    expect(setInputText).toHaveBeenCalledWith('The example reading about leaves and light.');
  });

  it("keeps a teacher's own passage", async () => {
    const { a, setInputText } = actions('My own class notes about volcanoes, written out in full for tomorrow.');
    expect((await a.onLoadFinishedExample()).ok).toBe(true);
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
