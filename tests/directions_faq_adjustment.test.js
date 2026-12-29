import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
let api, Panel, root, container;
beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_resource_context_module.js');
  loadAlloModule('view_directions_result_module.js');
  api = window.AlloModules.ResourceContext.adjustments;
  Panel = window.AlloModules.ResourceContext.ResourceAdjustment;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  root = null;
  vi.restoreAllMocks();
});
const basics = { isCurrent: () => true, disabledAI: true };
const directions = () => ({
  type: 'directions', id: 'guide', title: 'Start here', unitId: 'rivers', config: { grade: '8th Grade' },
  data: {
    body: '## Water\r\n\r\n1. Read **River map** at station 4.\r\n2. Choose a [route](https://example.org/map).\r\n3. Explain your choice.',
    softGate: true,
    objectives: [{ id: 'quiz', kind: 'completed', resourceRef: 'quiz-1', label: 'Finish the quiz' }],
    choiceBoard: { enabled: true, rule: 'count', requiredCount: 2, choices: [
      { label: 'Map', resourceRef: 'map' }, { label: 'Field notes', resourceRef: 'notes' }, { label: 'Table', resourceRef: 'table' }
    ] },
    resourceOrder: [{ resourceRef: 'map', instruction: 1 },
      { resourceRef: 'notes', instruction: 3, revisitBefore: 'map', revisitFocus: 'legend' }],
    progress: { draft: 'Private learner response' }
  }
});
const find = key => container.querySelector('[data-adjust-' + key + ']');
const click = async key => { await act(async () => find(key).click()); };
async function input(key, value) {
  const el = find(key);
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, String(value));
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
function mount(source, overrides = {}) {
  const live = { isTeacherMode: true, generatedContent: source, history: [source], revisionContext: { workspaceGeneration: 1 } };
  const setHistory = vi.fn(update => { live.history = update(live.history); render(); });
  const render = () => root.render(React.createElement(Panel, {
    resource: live.generatedContent, history: live.history, teacher: live.isTeacherMode, t: key => key,
    getCurrent: () => live, gradeLevel: '8th Grade', setHistory, ...overrides
  }));
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  act(render);
  return { live, render, setHistory };
}

describe('Clear Directions copies', () => {
  it.each(['guided','chunks'])('keeps route markers and exact choice and goal rules with %s support', async mode => {
    const source = directions(), initial = JSON.stringify(source), opts = api.directionPreset(mode);
    const changes = await api.prepare(source, opts, [0, 2], basics);
    const copy = api.makeCopy(source, changes, 'New copy', 'variant', opts);
    expect(copy.data.body).toBe(source.data.body.replace('Read', '**Read**').replace('Explain', '**Explain**'));
    expect(copy.data.directionGuide).toEqual({ pace: mode === 'guided' ? 1 : 2, checkpoints: mode === 'guided' });
    for (const key of ['choiceBoard','objectives','resourceOrder','softGate']) expect(copy.data[key]).toEqual(source.data[key]);
    expect(copy.data.progress).toBeUndefined();
    expect(copy.config.adjustedFromDirections).toBe('guide');
    expect(JSON.stringify(source)).toBe(initial);
  });
  it.each(['1. Use the shortcut', 'Read **River map** at station 5.', 'Look at station 4.', 'Open **River map** at station 4.\nGo home.'])(
    'blocks a changed number, name or route in “%s”', async instruction => {
      await expect(api.prepare(directions(), { grade: '5th Grade' }, [0], {
        isCurrent: () => true, ask: async () => ({ items: [{ index: 0, instruction }] })
      })).rejects.toMatchObject({ code: 'instruction' });
    });
  it('sends only teacher text, and keeps a change to one instruction local to its copy', async () => {
    const source = directions(), opts = { grade: '4th Grade', responseExample: true };
    const ask = vi.fn(async () => ({ items: [{ index: 2, instruction: 'Tell why you chose it.', responseStarter: 'I chose ___ because ___.' }] }));
    const changes = await api.prepare(source, opts, [2], { ask, isCurrent: () => true });
    expect(ask.mock.calls[0][0]).not.toMatch(/Private learner|River map|quiz-1/);
    const copy = api.makeCopy(source, changes, 'New', 'alt', opts);
    expect(copy.data.body).toContain('3. Tell why you chose it. I chose ___ because ___.');
    expect(copy.config).toMatchObject({ grade: '8th Grade', directionReadingGrade: '4th Grade' });
  });
  it('reviews an offline guide before saving and never modifies the active lesson', async () => {
    const { live, setHistory } = mount(directions());
    await click('toggle');
    await input('pace', 0);
    await click('preview');
    expect(find('guide').textContent).toMatch(/Pause and check/);
    expect(setHistory).not.toHaveBeenCalled();
    await click('save');
    expect(live.history).toHaveLength(2);
    expect(live.history[1].data.directionGuide.pace).toBe(1);
    expect(live.generatedContent).toBe(live.history[0]);
  });
  it('steps through practice without removing the list targets or recording a goal', async () => {
    const prior = window.sanitizeHtml;
    window.sanitizeHtml = x => x;
    try {
      const onToggleManual = vi.fn();
      container = document.body.appendChild(document.createElement('div'));
      root = createRoot(container);
      act(() => root.render(React.createElement(window.AlloModules.DirectionsResult.DirectionsResultView, {
        t: key => key, title: 'Start', onToggleManual, directionGuide: { pace: 1, checkpoints: true },
        bodyHtml: '<ol><li>Read the map.</li><li>Choose a route.</li></ol>'
      })));
      const guide = container.querySelector('[data-directions-guide]');
      expect(guide.textContent).toContain('Read the map');
      act(() => guide.querySelector('[data-step-next]').click());
      expect(guide.textContent).toContain('Choose a route');
      expect(container.querySelectorAll('[data-directions-body] ol > li')).toHaveLength(2);
      const showPairs = bodyHtml => act(() => root.render(React.createElement(window.AlloModules.DirectionsResult.DirectionsResultView, {
        t: key => key, title: 'Start', onToggleManual, directionGuide: { pace: 2 }, bodyHtml
      })));
      showPairs('<ol><li><strong>Read</strong> the map.</li><li>Choose.</li><li>Discuss.</li><li>Explain.</li></ol>');
      const caption = () => guide.querySelector('h2').textContent;
      expect(caption()).toContain('\u20661–2\u2069');
      expect(guide.querySelector('strong').textContent).toBe('Read');
      act(() => guide.querySelector('[data-step-next]').click());
      expect(caption()).toContain('\u20663–4\u2069');
      showPairs('<ol><li>Revisit.</li><li>Choose again.</li><li>Finish.</li></ol>');
      expect(caption()).toContain('\u20661–2\u2069');
      expect(guide.textContent).toContain('Revisit.');
      expect(onToggleManual).not.toHaveBeenCalled();
    } finally { window.sanitizeHtml = prior; }
  });
});

const faq = () => ({
  type: 'faq', id: 'questions', title: 'Water', config: { grade: '7th Grade', deliverySettings: { hideTranslations: true } },
  sourceText: 'At the bend, water slows down.',
  data: [
    { id: 'q', question: 'What happens at bend 2?', answer: 'Water slows down. Sand settles. The channel changes.',
      question_en: '¿Qué sucede en la curva 2?', answer_en: 'El agua pierde velocidad. La arena se deposita. El cauce cambia.',
      supportingText: 'At the bend, water slows down.', evidence: 'Field note',
      studentAnswer: 'My private note', recording: 'private-audio', studyMarks: ['review'] },
    { question: 'Why?', answer: 'The water loses energy.', selected: false },
    { question: 'Where is the data?', answer: 'Look at table 4.' }
  ]
});
describe('FAQ answer depth', () => {
  it('changes selected answers offline while retaining the complete answer, evidence and translation rules', async () => {
    const r = faq(), baseline = JSON.stringify(r);
    const opts = { depth: 1, evidence: true };
    expect(api.available(r).map(e => e.index)).toEqual([0,2]);
    const copy = api.makeCopy(r, await api.prepare(r, opts, [0], basics), 'Quick', 'copy', opts);
    expect(copy.data[0]).toMatchObject({ answerLead: 1, openEvidence: true, answer: r.data[0].answer, answer_en: r.data[0].answer_en,
      supportingText: r.data[0].supportingText, evidence: 'Field note' });
    expect(copy.data[1]).toEqual(r.data[1]);
    expect(copy.data[2]).toEqual(r.data[2]);
    expect(copy.sourceText).toBe(r.sourceText);
    expect(copy.config.deliverySettings.hideTranslations).toBe(true);
    expect(JSON.stringify(copy)).not.toMatch(/private|studyMarks|recording/);
    expect(JSON.stringify(r)).toBe(baseline);
  });
  it('pairs requested additions with their companion language and sends no study data to a writer', async () => {
    const r = faq(), opts = { depth: 4, followUp: true, analogy: true };
    const ask = vi.fn(async () => ({ items: [{ index: 0, clarify: 'The current carries less sand.', clarify_en: 'La corriente lleva menos arena.',
      analogy: 'Imagine a slow conveyor belt.', analogy_en: 'Imagina una cinta transportadora lenta.',
      followUp: 'Where might sand build up?', followUp_en: '¿Dónde se acumulará la arena?' }] }));
    const changes = await api.prepare(r, opts, [0], { ask, isCurrent: () => true });
    const copy = api.makeCopy(r, changes, 'New', 'copy', opts);
    expect(ask.mock.calls[0][0]).not.toMatch(/private|Field note|table 4/);
    expect(copy.data[0].answer).toContain('conveyor belt');
    expect(copy.data[0].answer_en).toContain('cinta transportadora');
    expect(copy.data[0].question).toBe(r.data[0].question);
    expect(copy.data[0].supportingText).toBe(r.data[0].supportingText);
  });
  it('rejects invented evidence, changed values and unpaired translations', async () => {
    const prepare = item => api.prepare(faq(), { grade: '3rd Grade', questions: false }, [item.index], {
      ask: async () => ({ items: [item] }), isCurrent: () => true
    });
    await expect(prepare({ index: 2, answer: 'See table 4.', quote: 'Fake' })).rejects.toMatchObject({ code: 'invalid' });
    await expect(prepare({ index: 2, answer: 'See table 3.' })).rejects.toMatchObject({ code: 'facts' });
    await expect(prepare({ index: 0, answer: 'The water slows.' })).rejects.toMatchObject({ code: 'invalid' });
  });
  it('saves only after review, with the explanation available in the preview', async () => {
    const { live, setHistory } = mount(faq());
    await click('toggle');
    await input('depth', 1);
    await click('preview');
    expect(find('side=adjusted').querySelector('details').textContent).toContain('Sand settles');
    expect(setHistory).not.toHaveBeenCalled();
    await click('save');
    expect(live.history[1].data[0].answerLead).toBe(1);
    expect(live.history[0].data[0].answerLead).toBeUndefined();
  });
});
describe('Guide selection when differentiated copies coexist', () => {
  it('honours an explicit visit and otherwise stays with the original, without guessing among unrelated guides', () => {
    const source = directions(), reading = { id: 'r', type: 'simplified', unitId: 'rivers' };
    const copy = { ...source, id: 'other', config: { adjustedFromDirections: 'guide' } };
    const history = [source, reading, copy];
    const read = vi.fn(() => ({ stationViews: [{ id:'r' }] }));
    const route = window.AlloModules.ResourceContext.lessonRouteFor;
    route(history, 1, { read });
    expect(read).toHaveBeenCalledWith(source);
    route(history, 1, { read, fromGuide: copy });
    expect(read).toHaveBeenLastCalledWith(copy);
    read.mockClear();
    route([...history, { ...source, id:'new' }], 1, { read });
    expect(read).not.toHaveBeenCalled();
  });
  it('dismisses the inline AdjustmentSuggestion panel on Escape and restores focus to its toggle', async () => {
    mount(faq());
    await click('toggle');
    const suggestBtn = container.querySelector('[data-adjust-suggest]');
    await act(async () => { suggestBtn.click(); });
    const goalSelect = container.querySelector('[data-adjust-goal]');
    expect(goalSelect).toBeTruthy();
    goalSelect.focus();
    await act(async () => { goalSelect.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(container.querySelector('[data-adjust-goal]')).toBeNull();
    expect(document.activeElement).toBe(suggestBtn);
  });
  it('keeps keyboard focus inside StepFocusCard when Next or Previous reaches a boundary', async () => {
    loadAlloModule('view_directions_result_module.js');
    const origRaf = window.requestAnimationFrame;
    const origSanitize = window.sanitizeHtml;
    const rafs = [];
    window.requestAnimationFrame = cb => { rafs.push(cb); return rafs.length; };
    window.sanitizeHtml = html => html;
    try {
      const DirView = window.AlloModules.DirectionsResult.DirectionsResultView;
      const host = document.body.appendChild(document.createElement('div'));
      const r = createRoot(host);
      await act(async () => {
        r.render(React.createElement(DirView, {
          t: k => k,
          title: 'Two steps',
          bodyHtml: '<ol><li>Read the passage.</li><li>Answer the question.</li></ol>',
          directionGuide: { pace: 1, checkpoints: false },
        }));
      });
      const prev = host.querySelector('[data-step-prev]');
      const next = host.querySelector('[data-step-next]');
      expect(prev.disabled).toBe(true);
      expect(next.disabled).toBe(false);
      next.focus();
      await act(async () => { next.click(); });
      rafs.splice(0).forEach(cb => cb());
      expect(next.disabled).toBe(true);
      expect(document.activeElement).toBe(prev);
      await act(async () => { prev.click(); });
      rafs.splice(0).forEach(cb => cb());
      expect(prev.disabled).toBe(true);
      expect(document.activeElement).toBe(next);
      await act(async () => { r.unmount(); });
      host.remove();
    } finally {
      window.requestAnimationFrame = origRaf;
      window.sanitizeHtml = origSanitize;
    }
  });
  it('highlights expanded Spanish and Arabic classroom action verbs including Arabic punctuation boundaries', async () => {
    const src = {
      ...directions(),
      id: 'multi-dir',
      data: {
        ...directions().data,
        body: '1. Observa el mapa del río.\n2. Responde las preguntas.\n3. انظر، ثم أجب عن السؤال.\n4. ناقش الفكرة مع زميلك.',
      },
    };
    const changes = await api.prepare(src, { directionMode: 'guided', actions: true, checkpoints: true }, [0, 1, 2, 3], { isCurrent: () => true });
    const copy = api.makeCopy(src, changes, 'Multi', 'multi-copy', { directionMode: 'guided', actions: true, checkpoints: true });
    expect(copy.data.body).toContain('1. **Observa** el mapa del río.');
    expect(copy.data.body).toContain('2. **Responde** las preguntas.');
    expect(copy.data.body).toContain('3. **انظر**، ثم أجب عن السؤال.');
    expect(copy.data.body).toContain('4. **ناقش** الفكرة مع زميلك.');
  });
});
