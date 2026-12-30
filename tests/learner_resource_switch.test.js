import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const host = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../AlloFlowANTI.txt'), 'utf8');

let root, container;
beforeAll(() => {
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  for (const file of ['misc_components', 'studio_response', 'view_timeline', 'view_concept_sort', 'view_dbq']) {
    loadAlloModule(file + '_module.js');
  }
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  container?.remove();
  delete window.SpeechRecognition;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const timeline = { id: 'same', type: 'timeline', data: {
  items: [{ id: '1', date: '1', event: 'Seed' }, { id: '2', date: '2', event: 'Sprout' }]
} };
const sort = { id: 'same', type: 'concept-sort', data: {
  categories: [{ id: 'a', label: 'Animals' }], items: [{ id: 'whale', categoryId: 'a', content: 'Whale', askReason: true }]
} };
const dbq = { id: 'same', type: 'dbq', data: {
  title: 'Town records', documents: [
    { id: 'A', title: 'Letter home', excerpt: 'The town in spring.', sourcingQuestions: ['Who wrote the letter?'] },
    { id: 'B', title: 'Official report', excerpt: 'The town in fall.', sourcingQuestions: ['Who wrote the report?'] }
  ]
} };
const t = () => '';
const query = selector => container.querySelector(selector);
function click(node) {
  expect(node).toBeTruthy();
  act(() => node.click());
}
function type(node, value) {
  act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(node), 'value').set.call(node, value);
    node.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

// Use the actual host key so switching a learner without changing a resource id
// exercises the same React lifetime as a live lesson.
const scopeStart = host.indexOf('  const learnerWorkspaceScope =');
const scopeEnd = host.indexOf('  // Sync the map with current stickers', scopeStart);
if (scopeStart < 0 || scopeEnd < 0) throw new Error('Missing host learner scope');
const buildScope = new Function(
  'studentWorkHydrationGenerationRef', 'studentWorkActorRef', 'studentNickname',
  'generatedContent', 'getArtifactInstanceId', 'activeResponseId',
  host.slice(scopeStart, scopeEnd) + 'return resourceWorkScope;'
);
function scopeFor(resource, { profile, nickname, generation }) {
  return buildScope({ current: generation }, { current: profile }, nickname, resource,
    r => r.instanceId ?? r.id, resource.id);
}
function resourceKey(type) {
  const start = host.lastIndexOf("activeView === '" + type + "' &&");
  const branch = host.slice(start, start + 1900);
  const expression = branch.match(/\bkey: ([^,\n]+),/)?.[1];
  if (!expression) throw new Error('Missing resource key for ' + type);
  return new Function('resourceWorkScope', 'activeResponseId', 'selectedProfileId', 'isTeacherMode', 'accessibilityReviewSession', 'generatedContent', 'return ' + expression);
}
function mount(View, generatedContent, options = {}) {
  const keyFor = resourceKey(generatedContent.type);
  const state = { profile: 'one', nickname: 'Owl', generation: 1, responses: {}, ...options };
  const writes = vi.fn((id, field, value) => {
    state.responses = { ...state.responses, [id]: { ...state.responses[id], [field]: value } };
    render();
  });
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  function render() {
    const scope = scopeFor(generatedContent, state);
    const key = keyFor(scope, generatedContent.id, state.profile, false, null, generatedContent);
    root.render(React.createElement(View, {
      key, generatedContent, t, isTeacherMode: false, activeProfileId: state.profile, studentWorkStatus: state.status,
      feedbackScopeKey: JSON.stringify([state.profile, state.nickname]), studentResponses: state.responses,
      handleStudentInput: writes, onResponseChange: (id, response) => writes(id, 'studio', response),
      View: () => null, dismissedVerifications: new Set(), isGeneratingTimelineImage: {},
      timelineRefinementInputs: {}, TIMELINE_MODE_DEFINITIONS: {}, timelineImageSize: 150,
    }));
  }
  function update(changes) { Object.assign(state, changes); act(render); }
  update({});
  return { update, writes, state };
}

describe('Learner handoff on a shared resource', () => {
  it.each(['anchor-chart', 'memory-aid', 'applied-challenge', 'brainstorm', 'sentence-frames'])(
    '%s invalidates an active dictation or restore when a shared class changes learner', type => {
      const key = resourceKey(type);
      const resource = { type, id: 'same' };
      const forLearner = (nickname, instanceId = 'a', review = null) => {
        const scope = scopeFor({ ...resource, instanceId }, { profile: 'shared', nickname, generation: 1 });
        return key(scope, resource.id, 'shared', false, review, resource);
      };
      expect(forLearner('Owl')).not.toBe(forLearner('Fox'));
      expect(forLearner('Owl')).not.toBe(forLearner('Owl', 'b'));
      if (type === 'memory-aid' || type === 'applied-challenge') {
        expect(forLearner('Owl')).not.toBe(forLearner('Owl', 'a', { itemId: 'same' }));
        expect(forLearner('Owl')).toBe(forLearner('Owl', 'a', { itemId: 'other' }));
      }
    }
  );

  for (const [name, resource] of [['TimelineView', timeline], ['ConceptSortView', sort]]) {
    const field = () => {
      if (!query('#' + resource.type + '-reasoning-input')) click(query('[data-' + resource.type + '-reasoning-toggle]'));
      return query('#' + resource.type + '-reasoning-input');
    };
    it(name + ' keeps work on a normal render, then clears text and export for the next learner', () => {
      const f = mount(window.AlloModules[name], resource);
      type(field(), 'My original reasoning');
      expect(f.writes).toHaveBeenCalledWith('same', 'reasoning', 'My original reasoning');
      f.update({});
      expect(field().value).toBe('My original reasoning');
      f.update({ profile: 'two', responses: {} });
      expect(field().value).toBe('');
      expect(query('[data-' + resource.type + '-download-portfolio]').disabled).toBe(true);
      f.update({ responses: { same: { reasoning: 'Different saved answer' } } });
      expect(field().value).toBe('Different saved answer');
      expect(f.writes).toHaveBeenCalledTimes(1);
    });
    it(name + ' respects a cleared response while the learner stays in the same view', () => {
      const f = mount(window.AlloModules[name], resource);
      type(field(), 'Before reset');
      f.update({ responses: {} });
      expect(field().value).toBe('');
      expect(query('[data-' + resource.type + '-reasoning-saved]')).toBeNull();
      expect(query('[data-' + resource.type + '-download-portfolio]').disabled).toBe(true);
    });
    it(name + ' shows a save confirmation only after the host confirms the write', () => {
      const f = mount(window.AlloModules[name], resource, { responses: { same: { reasoning: 'This is my answer' } } });
      const receipt = () => query('[data-' + resource.type + '-reasoning-saved]');
      field();
      for (const status of ['idle', 'saving', 'error', 'conflict', 'saved', 'saving']) {
        f.update({ status });
        expect(!!receipt(), status).toBe(status === 'saved');
      }
    });
  }

  it('does not put cleared placement notes back in a concept sort portfolio', () => {
    const f = mount(window.AlloModules.ConceptSortView, sort, {
      responses: { same: { placementReasons: { whale: 'My placement' } } }
    });
    click(query('[data-concept-sort-reasoning-toggle]'));
    type(query('#concept-sort-launch-note-whale'), 'My revised placement');
    expect(f.writes).toHaveBeenCalledWith('same', 'placementReasons', { whale: 'My revised placement' });
    f.update({ responses: {} });
    expect(query('[data-concept-sort-placement-note-row]')).toBeNull();
    expect(query('[data-concept-sort-download-portfolio]').disabled).toBe(true);
  });

  it.each(['nickname', 'generation'])('drops an unfinished DBQ quote on %s change', change => {
    const f = mount(window.AlloModules.DbqView, dbq);
    type(query('details input[type="text"]'), 'Unfinished excerpt');
    f.update({ [change]: change === 'nickname' ? 'Fox' : 2, responses: {} });
    expect(query('details input[type="text"]').value).toBe('');
    expect(f.writes).not.toHaveBeenCalled();
  });

  it.each([false, true])('a delayed notes backup belongs to the original live learner (switch=%s)', async switched => {
    const api = window.AlloModules.StudioResponse;
    const notes = { id: 'same', type: 'note-taking', data: { templateType: 'cornell-notes', summary: '' } };
    const f = mount(api.Boundary, notes);
    const text = api.serializeBackup(notes, { ...api.emptyResponse(notes), summary: 'Owl notes' });
    let finish;
    const file = { size: text.length, text: () => new Promise(resolve => { finish = resolve; }) };
    const input = query('input[type=file]');
    Object.defineProperty(input, 'files', { value: [file] });
    act(() => { input.dispatchEvent(new Event('change', { bubbles: true })); });
    f.update(switched ? { nickname: 'Fox', responses: {} } : {});
    await act(async () => finish(text));
    if (switched) expect(f.writes).not.toHaveBeenCalled();
    else expect(f.writes).toHaveBeenCalledWith('same', 'studio', expect.objectContaining({ summary: 'Owl notes' }));
  });
});

function fakeMic() {
  const sessions = [];
  window.SpeechRecognition = class {
    constructor() { sessions.push(this); }
    start() {}
    stop = vi.fn();
    abort = vi.fn();
    result(transcript) {
      act(() => this.onresult?.({ results: [[{ transcript }]] }));
    }
  };
  return sessions;
}

describe('Saving spoken answers', () => {
  it('stops the current microphone when dictation is disabled', () => {
    const sessions = fakeMic(), onTranscript = vi.fn();
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
    const render = disabled => act(() => root.render(React.createElement(window.AlloDictationButton, { onTranscript, disabled })));
    render(false);
    click(query('[data-allo-dictation-btn]'));
    render(true);
    sessions[0].result('late result');
    expect(sessions[0].abort).toHaveBeenCalledTimes(1);
    expect(onTranscript).not.toHaveBeenCalled();
    expect(query('[data-allo-dictation-btn]').getAttribute('aria-pressed')).toBe('false');
  });
  it('accepts a final transcript delivered after Stop and ignores a superseded microphone', () => {
    const sessions = fakeMic();
    const f = mount(window.AlloModules.DbqView, dbq);
    const mic = () => query('button[aria-label*="Dictate sourcing answer"]');
    const stop = () => query('button[aria-label="Stop dictating"]');
    click(mic());
    click(stop());
    expect(sessions[0].stop).toHaveBeenCalledTimes(1);
    sessions[0].result('A local writer');
    expect(f.state.responses.same?.['doc-A-sourcing-0']).toBe('A local writer');
    act(() => sessions[0].onend?.());
    click(mic());
    click(stop());
    click(mic());
    sessions[1].result('late result');
    sessions[2].result('in spring');
    expect(f.state.responses.same['doc-A-sourcing-0']).toBe('A local writer in spring');
    expect(f.writes).toHaveBeenCalledTimes(2);
  });
  it.each([
    ['TimelineView', timeline, '#timeline-reasoning-input', '[data-timeline-reasoning] [data-allo-dictation-btn]'],
    ['ConceptSortView', sort, '#concept-sort-reasoning-input', '[data-concept-sort-reasoning] [data-allo-dictation-btn]'],
    ['DbqView', dbq, 'textarea[aria-label*="Sourcing question"]', 'button[aria-label*="Dictate sourcing answer"]'],
    ['DbqView', dbq, 'textarea[rows="14"]', 'button[aria-label="Dictate essay"]', 'essay'],
  ])('%s keeps existing text when dictation exceeds its limit (case %#)', (name, resource, selector, mic, tab) => {
    const sessions = fakeMic();
    const f = mount(window.AlloModules[name], resource, tab ? { responses: { same: { _dbqTab: tab } } } : {});
    if (resource !== dbq) click(query('[data-' + resource.type + '-reasoning-toggle]'));
    const field = query(selector);
    const answer = 'My original '.padEnd(field.maxLength - 10, 'x') + ' last word';
    type(field, answer);
    act(() => { field.focus(); field.setSelectionRange(3, 11); });
    const priorWrites = f.writes.mock.calls.length;
    click(query(mic));
    sessions[0].result('far too many words to fit');
    expect(field.value).toBe(answer);
    expect(f.writes).toHaveBeenCalledTimes(priorWrites);
    expect(container.textContent).toMatch(/shorter|character limit/i);
    act(() => sessions[0].onend?.());
    click(query(mic));
    sessions[1].result('new');
    expect(field.value).toBe(answer.replace('original', 'new'));
  });
});

describe('DBQ annotation and dictation ownership', () => {
  const fields = () => [...container.querySelectorAll('details input[type=text]')];
  const button = text => [...container.querySelectorAll('button')].find(b => b.textContent.includes(text));

  it('reserves explicit document ids before naming imported documents with missing or duplicate ids', () => {
    const imported = { ...dbq, data: { ...dbq.data, documents: [
      { title: 'Untitled source', excerpt: 'One' }, ...dbq.data.documents,
      { id: 'A', title: 'Duplicate source', excerpt: 'Another' },
      { id: 'D', title: 'Later source', excerpt: 'Four' }
    ] } };
    const f = mount(window.AlloModules.DbqView, imported, { responses: { same: { _dbqActiveDoc: 'A' } } });
    expect(button('Letter home').getAttribute('aria-pressed')).toBe('true');
    click(button('Untitled source'));
    expect(f.state.responses.same._dbqActiveDoc).toBe('C');
    click(button('Duplicate source'));
    expect(f.state.responses.same._dbqActiveDoc).toBe('E');
  });

  it('keeps a zero resource id when reading and writing document work', () => {
    const f = mount(window.AlloModules.DbqView, { ...dbq, id: 0 }, { responses: { 0: { _dbqActiveDoc: 'B' } } });
    expect(button('Official report').getAttribute('aria-pressed')).toBe('true');
    click(button('Letter home'));
    expect(f.writes).toHaveBeenCalledWith(0, '_dbqActiveDoc', 'A');
  });

  it.each([[{}], [[null, { criteria: 'Evidence' }]]])('opens an imported rubric with unusable rows (case %#)', rubric => {
    mount(window.AlloModules.DbqView, { ...dbq, data: { ...dbq.data, rubric } });
    expect(button('Letter home').getAttribute('aria-pressed')).toBe('true');
  });

  it('renders a single imported question and keeps its saved answer', () => {
    const document = { ...dbq.data.documents[0], sourcingQuestions: 'Who wrote this?', analysisQuestions: 'Why?' };
    mount(window.AlloModules.DbqView, { ...dbq, data: { documents: [document] } },
      { responses: { same: { 'doc-A-sourcing-0': 'A correspondent' } } });
    expect(container.textContent).toContain('Who wrote this?');
    expect(container.textContent).toContain('Why?');
    expect([...container.querySelectorAll('textarea')].map(field => field.value)).toContain('A correspondent');
  });

  it('keeps usable saved quotes when other imported annotations are incomplete', () => {
    const saved = { id: 1, text: 'Still here', note: 'A usable note' };
    const annotations = { A: [null, { id: 2 }, saved], B: {} };
    const f = mount(window.AlloModules.DbqView, dbq, { responses: { same: { _annotations: annotations } } });
    expect(container.textContent).toContain('Still here');
    type(fields()[0], 'A new excerpt');
    click(button('Save Annotation'));
    expect(f.state.responses.same._annotations.A).toEqual([saved, expect.objectContaining({ text: 'A new excerpt' })]);
    expect(annotations.A).toEqual([null, { id: 2 }, saved]);
  });

  it.each(['quote', 'citation'])('inserts a whole %s or leaves a full essay unchanged', kind => {
    const essay = 'x'.repeat(11996);
    const saved = { _essayText: essay, _dbqTab: 'essay', _annotations: { A: [{ id: 1, text: 'Spring' }] } };
    const f = mount(window.AlloModules.DbqView, dbq, { responses: { same: saved } });
    const insert = () => kind === 'quote' ? query('[data-dbq-insert-quote="A-0"]') : button('Cite Doc A');
    click(insert());
    expect(f.writes).not.toHaveBeenCalled();
    expect(query('[data-dbq-essay-reference-drawer]').textContent).toMatch(/character limit/i);
    const suffix = kind === 'quote' ? ' "Spring" (Document A)' : ' According to Document A, ';
    const shorter = essay.slice(0, 12000 - suffix.length);
    type(query('textarea[maxlength="12000"]'), shorter);
    click(insert());
    expect(f.state.responses.same._essayText).toBe(shorter + suffix);
    expect(query('[data-dbq-essay-reference-drawer]').textContent).not.toMatch(/character limit/i);
  });

  it('keeps unsaved annotations separate while comparing documents and saves only the active one', () => {
    const f = mount(window.AlloModules.DbqView, dbq);
    type(fields()[0], 'Quote A');
    type(fields()[1], 'My note for A');
    click(query('[data-dbq-nav-next]'));
    expect(fields().map(n => n.value)).toEqual(['', '']);
    type(fields()[0], 'Quote B');
    click(button('Official report'));
    expect(fields()[0].value).toBe('Quote B');
    click(query('[data-dbq-nav-prev]'));
    expect(fields().map(n => n.value)).toEqual(['Quote A', 'My note for A']);
    click(button('Save Annotation'));
    expect(f.state.responses.same._annotations).toEqual({ A: [expect.objectContaining({ text: 'Quote A', note: 'My note for A' })] });
    expect(fields().map(n => n.value)).toEqual(['', '']);
    click(button('Official report'));
    expect(fields()[0].value).toBe('Quote B');
  });

  it('does not apply a delayed speech result to the next document', () => {
    const sessions = fakeMic();
    const f = mount(window.AlloModules.DbqView, dbq);
    click(query('button[aria-label*="Dictate sourcing answer"]'));
    const mic = sessions[0];
    const late = mic.onresult;
    click(query('[data-dbq-nav-next]'));
    act(() => late({ results: [[{ transcript: 'Speech about the letter' }]] }));
    expect(f.state.responses.same).toEqual({ _dbqActiveDoc: 'B' });
    expect(mic.abort).toHaveBeenCalledTimes(1);
  });

  it.each(['documents', 'essay'])('ignores a late playback failure after restarting read-aloud in %s', async tab => {
    let rejectFirst, id = 0;
    const emit = isPlaying => window.dispatchEvent(new CustomEvent('allo-speech-state', {
      detail: { isPlaying, currentId: id }
    }));
    const player = {
      speak: vi.fn(() => {
        id++;
        emit(true);
        return id === 1 ? new Promise((_, reject) => { rejectFirst = reject; }) : Promise.resolve(id);
      }),
      stop: vi.fn(() => emit(false))
    };
    vi.stubGlobal('AlloSpeechPlayer', player);
    mount(window.AlloModules.DbqView, dbq, { responses: { same: { _dbqTab: tab, _essayText: 'My essay.' } } });
    const listen = () => query(tab === 'essay' ? '[data-dbq-listen-essay]' : '[data-dbq-listen]');
    click(listen());
    click(listen());
    click(listen());
    expect(player.speak).toHaveBeenCalledTimes(2);
    await act(async () => rejectFirst(new Error('Cancelled')));
    expect(listen().textContent).toMatch(/stop/i);
    act(() => { emit(false); });
    expect(listen().textContent).toMatch(/listen/i);
  });

  it('shows the first document as selected when the saved document was removed', () => {
    mount(window.AlloModules.DbqView, dbq, { responses: { same: { _dbqActiveDoc: 'missing' } } });
    expect(button('Letter home').getAttribute('aria-pressed')).toBe('true');
  });
});
