// Images for all words (glossary edit mode): fill missing, regenerate, edit all, with pacing, cancel and one Undo.
// Mutation checks: ALLO_GLOSSARY_VIEW_CANDIDATE (built view module) and ALLO_GLOSSARY_HOST_SOURCE (host source).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');

let helpers, createHostHandlers, cleanup;
beforeAll(() => {
  window.React = React;
  loadAlloModule('glossary_helpers_module.js');
  helpers = window.AlloModules.GlossaryHelpers;
  if (!window.AlloModules.GlossaryView) new Function(readFileSync(resolve(process.cwd(), process.env.ALLO_GLOSSARY_VIEW_CANDIDATE || 'view_glossary_module.js'), 'utf8'))();
  createHostHandlers = new Function(readFileSync(process.env.ALLO_GLOSSARY_HOST_SOURCE || 'host_handlers_source.jsx', 'utf8') + '\nreturn createHostHandlers;')();
});
afterEach(() => {
  cleanup?.(); cleanup = null;
  delete window.AlloImageGeneration; delete window.__alloOfflineOnly;
  vi.restoreAllMocks();
});

const batch = () => window.AlloModules.GlossaryImageBatch;
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const terms = () => [
  { entryId: 'a', term: 'Leaf', def: 'Plant part.', image: 'ai-leaf', imageSource: 'ai-generated' },
  { entryId: 'b', term: 'Root', def: 'Under ground.', image: 'old-root' },
  { entryId: 'c', term: 'Seed', def: 'Starts a plant.' },
  { entryId: 'd', term: 'Stem', def: 'Holds it up.', image: 'my-upload', imageSource: 'author-upload' },
  { entryId: 'e', term: 'Moss', def: 'Small plant.', image: 'mulberry-moss', imageSource: 'mulberry', imageAttribution: { set: 'Mulberry Symbols' } },
  { entryId: 'f', term: 'Fern', def: 'Leafy plant.', image: 'photo-fern', imageSource: 'wikimedia' },
  { entryId: 'g', term: 'Soil', def: 'Ground.' },
];

// The real host factory and task helper, with deps that read the live resource as the host does.
function hostFixture(data, extra = {}) {
  const resource = { id: 'g1', type: 'glossary', language: 'English', data };
  const state = { resource, history: [resource], busy: {} };
  let rerender = () => {};
  const deps = {
    get generatedContent() { return state.resource; }, get history() { return state.history; },
    getGlossaryLive: () => state, glossaryTaskRegistry: new Map(),
    setGeneratedContent: update => { state.resource = typeof update === 'function' ? update(state.resource) : update; rerender(); },
    setHistory: update => { state.history = typeof update === 'function' ? update(state.history) : update; },
    setIsGeneratingTermImage: update => { state.busy = typeof update === 'function' ? update(state.busy) : update; rerender(); },
    setGlossaryRefinementInputs: vi.fn(), glossaryRefinementInputs: {},
    glossaryImageStyle: '', universalImageStyle: '', autoRemoveWords: false,
    addToast: vi.fn(), t: key => key, warnLog: vi.fn(),
    callImagen: vi.fn(async prompt => 'new:' + /"([^"]+)"/.exec(prompt)[1]),
    callGeminiImageEdit: vi.fn(async () => 'edited:' + Math.random().toString(36).slice(2)),
    ...extra,
  };
  deps._alloBeginGlossaryTask = (index, fields, channel) => helpers.beginGlossaryTask(deps, index, fields, channel);
  const host = createHostHandlers(deps);
  return { state, deps, host, setRerender: fn => { rerender = fn; } };
}

function mountEditor(fixture, props = {}) {
  const rootElement = document.createElement('div'); document.body.append(rootElement);
  const root = ReactDOMClient.createRoot(rootElement);
  const toasts = vi.fn();
  function App() {
    const [, force] = React.useReducer(value => value + 1, 0);
    fixture.setRerender(() => force());
    const data = fixture.state.resource.data;
    return React.createElement(window.AlloModules.GlossaryView, glossaryMediaProps({
      generatedContent: fixture.state.resource, filteredGlossaryData: data.map((item, index) => ({ ...item, _originalIdx: index })),
      isEditingGlossary: true, isTeacherMode: true, isGeneratingTermImage: fixture.state.busy,
      handleGenerateTermImage: fixture.host.handleGenerateTermImage, handleRefineGlossaryImage: fixture.host.handleRefineGlossaryImage,
      beginGlossaryImageTask: index => { const task = fixture.deps._alloBeginGlossaryTask(index, ['term', 'image'], 'image'); if (task) task.busy(fixture.deps.setIsGeneratingTermImage, false); return task; },
      addToast: toasts, ErrorBoundary: ({ children }) => children, ...props,
    }));
  }
  act(() => root.render(React.createElement(App)));
  cleanup = () => { act(() => root.unmount()); rootElement.remove(); };
  const q = selector => rootElement.querySelector(selector);
  return { container: rootElement, q, toasts, open: () => click(q('[data-glossary-batch-images] [data-help-key="glossary_batch_images"]')) };
}
const click = el => { expect(el).toBeTruthy(); act(() => { el.click(); }); };
async function waitFor(check, timeout = 6000) {
  const started = Date.now();
  while (!check()) {
    if (Date.now() - started > timeout) throw new Error('timed out waiting');
    await act(async () => { await new Promise(r => setTimeout(r, 25)); });
  }
}
const statusText = v => v.q('[data-glossary-batch-status]').textContent;

describe('which words a batch touches', () => {
  it('fills only terms with no image', () => {
    expect(batch().select(terms(), 'fill').jobs.map(job => job.term)).toEqual(['Seed', 'Soil']);
  });
  it('skips uploaded or chosen images unless they are included', () => {
    expect(batch().select(terms(), 'regenerate').jobs.map(job => job.term)).toEqual(['Leaf', 'Root']);
    expect(batch().select(terms(), 'edit').jobs.map(job => job.term)).toEqual(['Leaf', 'Root']);
    expect(batch().select(terms(), 'regenerate', true).jobs.map(job => job.term)).toEqual(['Leaf', 'Root', 'Stem', 'Moss', 'Fern']);
  });
});

describe('the paced queue', () => {
  it('never runs more than 2 at once and waits 500 ms between starts', async () => {
    let active = 0, peak = 0;
    const pending = [];
    const waits = [];
    const run = () => { active++; peak = Math.max(peak, active); const d = deferred(); pending.push(d); return d.promise.finally(() => { active--; }); };
    const jobs = Array.from({ length: 6 }, (_, i) => ({ key: 'k' + i, term: 'T' + i }));
    const done = batch().run(jobs, { run, wait: ms => { waits.push(ms); return Promise.resolve(); } });
    for (let round = 0; round < 6; round++) {
      await new Promise(r => setTimeout(r, 0));
      expect(active).toBeLessThanOrEqual(2);
      pending.shift()?.resolve('img');
    }
    while (pending.length) { await new Promise(r => setTimeout(r, 0)); pending.shift().resolve('img'); }
    const result = await done;
    expect(peak).toBe(2);
    expect(result.done).toHaveLength(6);
    expect(waits.filter(ms => ms === 500)).toHaveLength(5);
  });

  it('retries only rate-limit errors, with exponential backoff, up to 3 attempts', async () => {
    const waits = [];
    const wait = ms => { waits.push(ms); return Promise.resolve(); };
    const attempts = {};
    const run = job => {
      attempts[job.term] = (attempts[job.term] || 0) + 1;
      if (job.term === 'limited') return attempts.limited < 3 ? Promise.reject(new Error('429 Too Many Requests')) : Promise.resolve('img');
      if (job.term === 'quota') return Promise.reject(new Error('Quota exceeded'));
      return Promise.reject(new Error('Safety filter blocked the image'));
    };
    const result = await batch().run([{ key: 'a', term: 'limited' }, { key: 'b', term: 'quota' }, { key: 'c', term: 'broken' }], { run, wait, concurrency: 1 });
    expect(attempts).toEqual({ limited: 3, quota: 3, broken: 1 });
    expect(result.done.map(job => job.term)).toEqual(['limited']);
    expect(result.failed.map(job => job.term)).toEqual(['quota', 'broken']);
    expect(waits.filter(ms => ms !== 500)).toEqual([2000, 4000, 2000, 4000]);
    expect(batch().isRateLimitError(new Error('Rate limit reached'))).toBe(true);
    expect(batch().isRateLimitError(new Error('Network down'))).toBe(false);
    expect(batch().isRateLimitError(new Error('401 Unauthorized'))).toBe(false);
    expect(batch().isRateLimitError({ status: 401, message: 'quota project not set' })).toBe(false);
  });

  it('does not retry a 401 and stops the batch, since every later term would be rejected too', async () => {
    const waits = [], started = [];
    const run = job => { started.push(job.term); return Promise.reject(Object.assign(new Error('Request failed: 401 API key not valid'), { status: 401 })); };
    const result = await batch().run(Array.from({ length: 6 }, (_, i) => ({ key: 'k' + i, term: 'T' + i })), { run, concurrency: 1, wait: ms => { waits.push(ms); return Promise.resolve(); } });
    expect(started).toEqual(['T0']);
    expect(waits.filter(ms => ms !== 500)).toEqual([]);
    expect(result.authRejected).toBe(true);
    expect(result.failed.map(job => job.term)).toEqual(['T0']);
    expect(result.notStarted).toHaveLength(5);
  });

  it('cancel stops the queue: in-flight work is aborted and nothing new starts', async () => {
    const controller = new AbortController();
    const started = [];
    const run = (job, signal) => { started.push(job.term); return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted')))); };
    const done = batch().run(Array.from({ length: 5 }, (_, i) => ({ key: 'k' + i, term: 'T' + i })), { run, signal: controller.signal, wait: () => Promise.resolve() });
    await new Promise(r => setTimeout(r, 0));
    controller.abort();
    const result = await done;
    expect(started).toEqual(['T0', 'T1']);
    expect(result.cancelled).toBe(true);
    expect(result.failed).toHaveLength(0);
    expect(result.notStarted).toHaveLength(5);
  });
});

describe('host handlers in a batch', () => {
  it('quiet mode returns the image without per-term toasts and throws failures', async () => {
    const f = hostFixture(terms());
    await expect(f.host.handleGenerateTermImage(2, 'Seed', { quiet: true })).resolves.toBe('new:Seed');
    await expect(f.host.handleRefineGlossaryImage(0, 'Make it blue', { quiet: true })).resolves.toMatch(/^edited:/);
    f.deps.callImagen.mockRejectedValueOnce(new Error('429 rate limit'));
    await expect(f.host.handleGenerateTermImage(6, 'Soil', { quiet: true })).rejects.toThrow('429');
    expect(f.deps.addToast).not.toHaveBeenCalled();
    // Existing callers keep their toasts.
    await f.host.handleGenerateTermImage(6, 'Soil');
    expect(f.deps.addToast).toHaveBeenCalledWith('glossary.actions.icon_generated', 'success');
  });

  it('an outside signal cancels the term task', async () => {
    const f = hostFixture(terms()), image = deferred(), controller = new AbortController();
    f.deps.callImagen.mockReturnValueOnce(image.promise);
    const run = f.host.handleGenerateTermImage(2, 'Seed', { quiet: true, signal: controller.signal });
    controller.abort();
    expect(f.deps.callImagen.mock.calls[0][3].signal.aborted).toBe(true);
    image.resolve('late'); await run;
    expect(f.state.resource.data[2].image).toBeUndefined();
  });

  it.each([
    ['resource style', { glossaryImageStyle: 'Watercolor painting', universalImageStyle: 'Pixel art' }, 'Maintain this art style: Watercolor painting.'],
    ['universal style', { glossaryImageStyle: '  ', universalImageStyle: 'Pixel art' }, 'Maintain this art style: Pixel art.'],
    ['no style', {}, 'Maintain the simple, flat vector art style.'],
  ])('AI edits use the active image style: %s', async (_name, styles, expected) => {
    const f = hostFixture(terms(), styles);
    await f.host.handleRefineGlossaryImage(0, 'Remove the words');
    const prompt = f.deps.callGeminiImageEdit.mock.calls[0][0];
    expect(prompt).toContain(expected);
    if (styles.glossaryImageStyle || styles.universalImageStyle) expect(prompt).not.toContain('flat vector');
  });
});

describe('Images for all words panel', () => {
  it('fills missing images with one summary toast, not one toast per word', async () => {
    const f = hostFixture(terms());
    const v = mountEditor(f);
    v.open();
    const fill = v.q('[data-glossary-batch-action="fill"]');
    expect(fill.textContent).toContain('(2)');
    click(fill);
    expect(statusText(v)).toMatch(/Working on images: \d of 2/);
    expect(v.q('[data-glossary-batch-status]').getAttribute('aria-live')).toBe('polite');
    await waitFor(() => /Images finished/.test(statusText(v)));
    expect(f.deps.callImagen).toHaveBeenCalledTimes(2);
    expect(f.state.resource.data[2].image).toBe('new:Seed');
    expect(f.state.resource.data[6].image).toBe('new:Soil');
    expect(f.state.resource.data[0].image).toBe('ai-leaf');
    expect(f.deps.addToast).not.toHaveBeenCalled();
    expect(v.toasts).toHaveBeenCalledTimes(1);
    expect(v.toasts.mock.calls[0][0]).toMatch(/2 done, 0 failed, 5 skipped/);
  });

  it('asks before regenerating, follows the include checkbox, and Undo restores every touched term', async () => {
    const f = hostFixture(terms());
    const before = JSON.parse(JSON.stringify(f.state.resource.data));
    const v = mountEditor(f);
    v.open();
    expect(v.q('[data-glossary-batch-action="regenerate"]').textContent).toContain('(2)');
    click(v.q('[data-glossary-batch-include-chosen]'));
    expect(v.q('[data-glossary-batch-action="regenerate"]').textContent).toContain('(5)');
    click(v.q('[data-glossary-batch-include-chosen]'));
    click(v.q('[data-glossary-batch-action="regenerate"]'));
    expect(v.q('[data-glossary-batch-confirm]')).toBeTruthy();
    expect(f.deps.callImagen).not.toHaveBeenCalled();
    click(v.q('[data-glossary-batch-confirm-yes]'));
    await waitFor(() => /Images finished/.test(statusText(v)));
    expect(f.deps.callImagen.mock.calls.map(call => /"([^"]+)"/.exec(call[0])[1])).toEqual(['Leaf', 'Root']);
    expect(f.state.resource.data[1]).toMatchObject({ image: 'new:Root', imageSource: 'ai-generated' });
    expect(f.state.resource.data[3].image).toBe('my-upload');
    click(v.q('[data-glossary-batch-undo]'));
    expect(f.state.resource.data[0]).toMatchObject({ image: 'ai-leaf', imageSource: 'ai-generated' });
    expect(f.state.resource.data[1].image).toBe('old-root');
    expect(f.state.resource.data[1].imageSource).toBe('');
    expect(f.state.history[0].data[1].image).toBe('old-root');
    expect(f.state.resource.data.map(item => item.image)).toEqual(before.map(item => item.image));
    expect(statusText(v)).toBe('Restored 2 images.');
  });

  it('asks before editing all images and applies one instruction to each', async () => {
    const f = hostFixture(terms());
    const v = mountEditor(f);
    v.open();
    click(v.q('[data-glossary-batch-action="remove-words"]'));
    expect(f.deps.callGeminiImageEdit).not.toHaveBeenCalled();
    const cancel = [...v.q('[data-glossary-batch-confirm]').querySelectorAll('button')].find(b => b.textContent === 'Cancel');
    click(cancel);
    expect(v.q('[data-glossary-batch-confirm]')).toBeNull();
    act(() => {
      const input = v.q('[data-glossary-batch-instruction]');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'Add a blue sky');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    click(v.q('[data-glossary-batch-action="edit"]'));
    expect(v.q('[data-glossary-batch-confirm]').textContent).toContain('Add a blue sky');
    click(v.q('[data-glossary-batch-confirm-yes]'));
    await waitFor(() => /Images finished/.test(statusText(v)));
    expect(f.deps.callGeminiImageEdit).toHaveBeenCalledTimes(2);
    for (const call of f.deps.callGeminiImageEdit.mock.calls) expect(call[0]).toContain('Instruction: Add a blue sky');
    expect(f.state.resource.data[4].image).toBe('mulberry-moss');
  });

  it('names failed words in the summary and Cancel stops the rest', async () => {
    const f = hostFixture(terms());
    f.deps.callImagen.mockImplementation(async prompt => { if (prompt.includes('"Seed"')) throw new Error('Safety block'); return 'new'; });
    const v = mountEditor(f);
    v.open();
    click(v.q('[data-glossary-batch-action="fill"]'));
    await waitFor(() => /Images finished/.test(statusText(v)));
    expect(statusText(v)).toContain('1 done, 1 failed');
    expect(statusText(v)).toContain('Could not finish: Seed.');

    const g = hostFixture(terms().map(item => ({ ...item, image: undefined, imageSource: undefined })));
    const calls = [];
    g.deps.callImagen.mockImplementation((prompt, a, b, options) => new Promise((_, reject) => { calls.push(options.signal); options.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))); }));
    cleanup(); cleanup = null;
    const w = mountEditor(g);
    w.open();
    click(w.q('[data-glossary-batch-action="fill"]'));
    await waitFor(() => calls.length === 2);
    click(w.q('[data-glossary-batch-cancel]'));
    await waitFor(() => /Stopped/.test(statusText(w)));
    expect(calls.every(signal => signal.aborted)).toBe(true);
    await act(async () => { await new Promise(r => setTimeout(r, 700)); });
    expect(calls).toHaveLength(2);
    expect(statusText(w)).toContain('0 done, 0 failed, 7 left unchanged');
    expect(w.toasts).toHaveBeenCalledTimes(1);
  });

  it('stops with one clear summary when the image service rejects the key', async () => {
    const f = hostFixture(terms().map(item => ({ ...item, image: undefined, imageSource: undefined })));
    f.deps.callImagen.mockImplementation(async () => { throw new Error('401 Unauthorized: API key not valid'); });
    const v = mountEditor(f);
    v.open();
    click(v.q('[data-glossary-batch-action="fill"]'));
    await waitFor(() => /rejected the AI key/.test(statusText(v)));
    expect(f.deps.callImagen.mock.calls.length).toBeLessThanOrEqual(2);
    expect(statusText(v)).toContain('0 done');
    expect(v.toasts).toHaveBeenCalledTimes(1);
    expect(v.toasts.mock.calls[0][1]).toBe('error');
  });

  it('is gated off when image generation is turned off or AI is blocked', () => {
    window.AlloImageGeneration = { isEnabled: () => false, subscribe: () => () => {} };
    let v = mountEditor(hostFixture(terms()));
    const toggle = v.q('[data-help-key="glossary_batch_images"]');
    expect(toggle.disabled).toBe(true);
    expect(v.q('[data-glossary-batch-images]').textContent).toContain('AI image generation is off.');
    expect(v.q('[data-glossary-batch-action="fill"]')).toBeNull();
    cleanup(); cleanup = null;
    delete window.AlloImageGeneration;
    window.__alloOfflineOnly = true;
    v = mountEditor(hostFixture(terms()));
    expect(v.q('[data-help-key="glossary_batch_images"]').disabled).toBe(true);
    cleanup(); cleanup = null;
    delete window.__alloOfflineOnly;
    v = mountEditor(hostFixture(terms()));
    expect(v.q('[data-help-key="glossary_batch_images"]').disabled).toBe(false);
  });
});
