import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// "Draft descriptions" in the Before sharing check, 2026-12-14.
// The check counted images with no description, but a teacher had to open each image to write one.
// The button drafts one for every image that has none, saves each in its schema's own fields, and
// leaves written descriptions and decorative images alone. Runs the built module.

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const PIC = 'data:image/png;base64,iVBORw0KGgo=';
const PIC2 = 'data:image/png;base64,AAAAAAAAAAA=';
const roots = [];
let savedAltText;

beforeAll(() => {
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_resource_context_module.js');
  savedAltText = window.AlloModules.AltText;
});
afterEach(() => {
  roots.splice(0).forEach(root => act(() => root.unmount()));
  document.body.innerHTML = '';
  if (savedAltText) window.AlloModules.AltText = savedAltText; else delete window.AlloModules.AltText;
  delete window.callGeminiVision;
  vi.restoreAllMocks();
});

// A drafting service that answers from the context it was given.
function fakeAltText(answer) {
  const draftAlts = vi.fn(async (images, options) => Promise.all(images.map(image => (answer
    ? answer(image, options)
    : { id: image.id, alt: 'Picture of ' + image.context, decorative: false, source: 'vision' }))));
  window.AlloModules.AltText = { draftAlts, hashImage: image => 'h' + image.length };
  return draftAlts;
}

// A host that keeps the resource and re-renders the footer after each update, as the app does.
function mount(initial, extra = {}) {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  const state = { resource: initial, updates: 0 };
  const onUpdateResource = vi.fn((id, updater, options) => {
    if (id !== state.resource.id) return false;
    const next = updater(state.resource);
    if (!next || next === state.resource) return false;
    state.resource = next; state.updates++; state.lastOptions = options;
    render();
    return true;
  });
  function render() {
    root.render(React.createElement(window.AlloModules.ResourceContext.ResourceClarityFooter, {
      resource: state.resource, history: [state.resource], index: 0, teacher: true, sync: false, hasPrev: false, hasNext: false,
      onNavigate: () => {}, t: key => key, onUpdateResource, instanceId: 'copy-1', language: 'Spanish', ...extra,
    }));
  }
  act(() => render());
  return { host, state, onUpdateResource, text: () => host.querySelector('[data-resource-sharing-check]').textContent };
}
const runButton = host => host.querySelector('[data-resource-draft-run]');
const press = async host => { await act(async () => { runButton(host).click(); }); await act(async () => { await new Promise(r => setTimeout(r, 0)); }); };

describe('Before sharing: Draft descriptions', () => {
  it('offers the button with the count of images that have no description', () => {
    fakeAltText();
    const { host, text } = mount({ id: 'g', type: 'glossary', data: [
      { term: 'aqueduct', def: 'A channel that carries water.', image: PIC, imageAlt: 'A stone bridge.' },
      { term: 'cistern', def: 'A tank that stores water.', image: PIC },
      { term: 'well', def: 'A hole dug for water.', image: PIC2 },
    ] });
    expect(text()).toContain('2 informative images need descriptions.');
    expect(runButton(host).textContent).toBe('Draft 2 descriptions');
  });

  it('drafts only the missing ones, saves them in the glossary fields, and clears the warning', async () => {
    const draftAlts = fakeAltText();
    window.callGeminiVision = vi.fn();
    const { host, state, text } = mount({ id: 'g', type: 'glossary', data: [
      { term: 'aqueduct', def: 'A channel that carries water.', image: PIC, imageAlt: 'A stone bridge.', imageAltSource: 'author' },
      { term: 'cistern', def: 'A tank that stores water.', image: PIC },
      { term: 'well', def: 'A hole dug for water.', image: PIC2 },
    ] });
    await press(host);
    expect(draftAlts).toHaveBeenCalledTimes(2);
    expect(draftAlts.mock.calls[0][1]).toMatchObject({ language: 'Spanish', callGeminiVision: window.callGeminiVision });
    expect(state.resource.data[0]).toEqual({ term: 'aqueduct', def: 'A channel that carries water.', image: PIC, imageAlt: 'A stone bridge.', imageAltSource: 'author' });
    const drafted = state.resource.data.slice(1).sort((a, b) => a.term.localeCompare(b.term));
    expect(drafted[0]).toMatchObject({ term: 'cistern', imageAlt: 'Picture of cistern: A tank that stores water.', imageAltSource: 'vision', imageDecorative: false, imageAltHash: 'h' + PIC.length });
    expect(drafted[1]).toMatchObject({ term: 'well', imageAlt: 'Picture of well: A hole dug for water.', imageAltSource: 'vision', imageAltHash: 'h' + PIC2.length });
    expect(state.lastOptions).toEqual({ instanceId: 'copy-1' });
    expect(text()).not.toContain('need descriptions');
    expect(runButton(host)).toBe(null);
    expect(host.querySelector('[data-resource-draft-status]').textContent).toBe('2 descriptions drafted by AI. Read them before sharing.');
  });

  it('uses each schema’s own field: quiz, concept sort, timeline, icons and lesson images', async () => {
    fakeAltText();
    const quiz = mount({ id: 'q', type: 'quiz', data: { questions: [{ question: 'Which one carries water?', imageUrl: PIC }] } });
    await press(quiz.host);
    expect(quiz.state.resource.data.questions[0]).toMatchObject({ imageAltText: 'Picture of Which one carries water?', imageAltSource: 'vision', imageDecorative: false });

    const sort = mount({ id: 's', type: 'concept-sort', data: { categories: [{ id: 'c', label: 'Old' }], items: [{ id: 'a', content: 'Aqueduct', categoryId: 'c', image: PIC }] } });
    await press(sort.host);
    expect(sort.state.resource.data.items[0]).toMatchObject({ imageAlt: 'Picture of Aqueduct', imageAltSource: 'vision' });

    const timeline = mount({ id: 't', type: 'timeline', data: { items: [{ event: 'First aqueduct opens', image: PIC }] } });
    await press(timeline.host);
    expect(timeline.state.resource.data.items[0]).toMatchObject({ alt: 'Picture of First aqueduct opens', altSource: 'vision', decorative: false });

    const chart = mount({ id: 'a', type: 'anchor-chart', data: { sections: [{ title: 'Sources', iconUrl: PIC }] } });
    await press(chart.host);
    expect(chart.state.resource.data.sections[0]).toMatchObject({ iconAlt: 'Picture of Sources', iconAltSource: 'vision', iconDecorative: false });

    const image = mount({ id: 'i', type: 'image', data: { imageUrl: PIC, prompt: 'A Roman aqueduct' } });
    await press(image.host);
    expect(image.state.resource.data).toMatchObject({ altText: 'Picture of A Roman aqueduct', altSource: 'vision', altHash: 'h' + PIC.length });
  });

  it('says how many came from the nearby text, were marked decorative, or could not be drafted', async () => {
    fakeAltText(image => {
      if (image.context.startsWith('border')) return { id: image.id, alt: '', decorative: true, source: 'vision' };
      if (image.context.startsWith('blank')) return { id: image.id, alt: '', decorative: false, source: 'planning' };
      if (image.context.startsWith('leaf')) return { id: image.id, alt: 'Leaf: A plant part.', decorative: false, source: 'planning' };
      return { id: image.id, alt: 'A stone tank.', decorative: false, source: 'vision' };
    });
    const { host, state, text } = mount({ id: 'g', type: 'glossary', data: [
      { term: 'border', def: 'An edge.', image: PIC },
      { term: 'blank', def: 'Nothing.', image: PIC },
      { term: 'leaf', def: 'A plant part.', image: PIC },
      { term: 'cistern', def: 'A tank.', image: PIC },
    ] });
    await press(host);
    const byTerm = Object.fromEntries(state.resource.data.map(entry => [entry.term, entry]));
    expect(byTerm.border).toMatchObject({ imageAlt: '', imageDecorative: true });
    expect(byTerm.blank.imageAlt).toBeUndefined();
    expect(byTerm.leaf).toMatchObject({ imageAlt: 'Leaf: A plant part.', imageAltSource: 'planning' });
    expect(host.querySelector('[data-resource-draft-status]').textContent).toBe('2 descriptions drafted by AI. Read them before sharing. 1 written from the nearby text, because the picture could not be read. 1 marked decorative. 1 could not be drafted.');
    // The one that could not be drafted is still reported, and can be tried again.
    expect(text()).toContain('1 informative image needs a description.');
    expect(runButton(host).textContent).toBe('Draft 1 description');
  });

  it('does not overwrite a description written while the draft was running', async () => {
    let release;
    fakeAltText(image => new Promise(resolvePromise => { release = () => resolvePromise({ id: image.id, alt: 'AI draft.', decorative: false, source: 'vision' }); }));
    const { host, state } = mount({ id: 'g', type: 'glossary', data: [{ term: 'well', def: 'A hole.', image: PIC }] });
    await act(async () => { runButton(host).click(); });
    // The teacher types a description before the AI answers.
    state.resource = { ...state.resource, data: [{ ...state.resource.data[0], imageAlt: 'My own words.', imageAltSource: 'author' }] };
    await act(async () => { release(); await new Promise(r => setTimeout(r, 0)); });
    expect(state.resource.data[0]).toMatchObject({ imageAlt: 'My own words.', imageAltSource: 'author' });
    expect(host.querySelector('[data-resource-draft-status]').textContent).toBe('1 could not be drafted.');
  });

  it('stops between images when Stop is pressed and keeps what was already drafted', async () => {
    const releases = [];
    fakeAltText(image => new Promise(resolvePromise => { releases.push(() => resolvePromise({ id: image.id, alt: 'Drafted.', decorative: false, source: 'vision' })); }));
    const { host, state } = mount({ id: 'g', type: 'glossary', data: [
      { term: 'a', def: 'One.', image: PIC }, { term: 'b', def: 'Two.', image: PIC }, { term: 'c', def: 'Three.', image: PIC },
    ] });
    await act(async () => { runButton(host).click(); });
    expect(runButton(host).disabled).toBe(true);
    expect(runButton(host).textContent).toBe('Drafting 1 of 3…');
    await act(async () => { releases[0](); await new Promise(r => setTimeout(r, 0)); });
    await act(async () => { host.querySelector('[data-resource-draft-stop]').click(); });
    await act(async () => { releases[1] && releases[1](); await new Promise(r => setTimeout(r, 0)); });
    expect(state.resource.data.filter(entry => entry.imageAlt === 'Drafted.')).toHaveLength(1);
    expect(host.querySelector('[data-resource-draft-status]').textContent).toBe('1 description drafted by AI. Read it before sharing. Stopped.');
    expect(runButton(host).textContent).toBe('Draft 2 descriptions');
  });

  it('copies a Word Sounds description to the matching preloaded word', async () => {
    fakeAltText();
    const { host, state } = mount({ id: 'w', type: 'word-sounds', data: [{ word: 'cat', image: PIC }], wsPreloadedWords: [{ word: 'cat', image: PIC }, { word: 'dog', image: PIC2 }] });
    await press(host);
    expect(state.resource.data[0].imageAlt).toBe('Picture of cat');
    expect(state.resource.wsPreloadedWords[0]).toMatchObject({ imageAlt: 'Picture of cat', imageAltSource: 'vision' });
    expect(state.resource.wsPreloadedWords[1].imageAlt).toBeUndefined();
  });

  it('shows no button to students, during a live lesson, or when the host cannot save', () => {
    fakeAltText();
    const resource = { id: 'g', type: 'glossary', data: [{ term: 'well', def: 'A hole.', image: PIC }] };
    expect(runButton(mount(resource, { onUpdateResource: undefined }).host)).toBe(null);
    expect(runButton(mount(resource, { sync: true }).host)).toBe(null);
    expect(mount(resource, { teacher: false }).host.querySelector('[data-resource-sharing-check]')).toBe(null);
    delete window.AlloModules.AltText;
    expect(runButton(mount(resource).host)).toBe(null);
  });

  it('the app passes the update function, the copy id and the language to the panel', () => {
    const anti = require('node:fs').readFileSync('AlloFlowANTI.txt', 'utf8');
    const line = anti.split('\n').find(l => l.includes('React.createElement(Footer, {resource:generatedContent'));
    expect(line).toContain('onUpdateResource,instanceId:getArtifactInstanceId(generatedContent),language:leveledTextLanguage');
  });
});
