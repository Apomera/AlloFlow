import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Image descriptions, 2026-12-14.
// 1. The "Before sharing" check counted every glossary image as missing a description. Glossary, Word Sounds and
//    Concept Sort keep the description in imageAlt (quiz questions in imageAltText); the check read only
//    altText, alt and iconAlt. It now reads each schema's field, its decorative flag and its image hash.
// 2. Making a new image for one glossary term, or one concept-sort card, saved the image with a blank
//    description. It now drafts one with the image, the way first generation does.
// Both run the built modules.

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const PIC = 'data:image/png;base64,iVBORw0KGgo=';
const roots = [];
let savedAltText;

beforeAll(() => {
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_resource_context_module.js');
  loadAlloModule('host_handlers_module.js');
  savedAltText = window.AlloModules.AltText;
});
afterEach(() => {
  roots.splice(0).forEach(root => act(() => root.unmount()));
  document.body.innerHTML = '';
  if (savedAltText) window.AlloModules.AltText = savedAltText; else delete window.AlloModules.AltText;
  delete window.callGeminiVision;
  vi.restoreAllMocks();
});

function check(resource) {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(React.createElement(window.AlloModules.ResourceContext.ResourceClarityFooter, {
    resource, history: [resource], index: 0, teacher: true, sync: false, hasPrev: false, hasNext: false, onNavigate: () => {}, t: key => key,
  })));
  return host.querySelector('[data-resource-sharing-check]').textContent;
}

describe('the Before sharing image check', () => {
  it('accepts the description a glossary term carries', () => {
    const text = check({ id: 'g', type: 'glossary', data: [
      { term: 'aqueduct', def: 'A channel that carries water.', image: PIC, imageAlt: 'A stone bridge carrying a water channel.' },
      { term: 'cistern', def: 'A tank that stores water.', image: PIC, imageAlt: 'A round stone tank half full of water.' },
    ] });
    expect(text).not.toContain('need descriptions');
    expect(text).not.toContain('needs a description');
    expect(text).toContain('No concerns were found');
  });

  it('still reports a glossary image with no description, and only that one', () => {
    const text = check({ id: 'g', type: 'glossary', data: [
      { term: 'aqueduct', def: 'A channel.', image: PIC, imageAlt: 'A stone bridge carrying a water channel.' },
      { term: 'cistern', def: 'A tank.', image: PIC, imageAlt: '   ' },
      { term: 'well', def: 'A hole dug for water.', image: PIC },
    ] });
    expect(text).toContain('2 informative images need descriptions.');
  });

  it('accepts concept-sort and quiz descriptions, and skips images marked decorative', () => {
    expect(check({ id: 's', type: 'concept-sort', data: { categories: [{ id: 'c', label: 'Old' }], items: [
      { id: 'a', content: 'Aqueduct', categoryId: 'c', image: PIC, imageAlt: 'A stone bridge.' },
      { id: 'b', content: 'Border', categoryId: 'c', image: PIC, imageAlt: '', imageDecorative: true },
    ] } })).toContain('No concerns were found');
    expect(check({ id: 'q', type: 'quiz', data: { questions: [
      { question: 'Which one carries water?', imageUrl: PIC, imageAltText: 'A stone bridge carrying a water channel.' },
    ] } })).toContain('No concerns were found');
  });

  it('asks for a review when the image changed after its description was written', () => {
    window.AlloModules.AltText = { hashImage: () => 'now' };
    const text = check({ id: 'g', type: 'glossary', data: [
      { term: 'aqueduct', def: 'A channel.', image: PIC, imageAlt: 'A stone bridge.', imageAltHash: 'before' },
      { term: 'cistern', def: 'A tank.', image: PIC, imageAlt: 'A stone tank.', imageAltHash: 'now' },
    ] });
    expect(text).toContain('1 image description needs review after an image change.');
    expect(text).not.toContain('need descriptions');
  });
});

describe('a description is drafted with a newly made image', () => {
  const altService = (result) => ({
    draftAlts: vi.fn(async (images) => images.map(() => result)),
    hashImage: vi.fn(() => 'hash-of-new-image'),
  });
  const vision = () => { window.callGeminiVision = vi.fn(); };

  function glossary(over = {}) {
    const commit = vi.fn(() => true);
    const task = { signal: undefined, isCurrent: () => true, visible: () => true, busy: vi.fn(), finish: vi.fn(), cancel: vi.fn(), commit };
    const scope = {
      generatedContent: { id: 'g', type: 'glossary', config: { language: 'Spanish' }, data: [{ term: 'aqueduct', def: 'A channel that carries water.' }] },
      _alloBeginGlossaryTask: () => task,
      setIsGeneratingTermImage: vi.fn(),
      callImagen: vi.fn(async () => PIC),
      autoRemoveWords: false,
      addToast: vi.fn(),
      warnLog: vi.fn(),
      t: key => key,
      ...over,
    };
    return { commit, scope, run: window.AlloModules.createHostHandlers(scope).handleGenerateTermImage };
  }

  it('saves a glossary term image together with its drafted description', async () => {
    vision();
    const svc = altService({ alt: 'Un puente de piedra que lleva agua.', source: 'vision', decorative: false });
    window.AlloModules.AltText = svc;
    const { commit, run } = glossary();
    expect(await run(0, 'aqueduct')).toBe(PIC);
    expect(svc.draftAlts).toHaveBeenCalledTimes(1);
    expect(svc.draftAlts.mock.calls[0][0]).toEqual([{ id: 0, dataUrl: PIC, context: 'aqueduct: A channel that carries water.' }]);
    expect(svc.draftAlts.mock.calls[0][1].language).toBe('Spanish');
    expect(svc.draftAlts.mock.calls[0][1].callGeminiVision).toBe(window.callGeminiVision);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit.mock.calls[0][0]()).toEqual({
      image: PIC, imageAlt: 'Un puente de piedra que lleva agua.', imageAltHash: 'hash-of-new-image', imageAltSource: 'vision',
      imageDecorative: false, imageSource: 'ai-generated', imageAttribution: null, imageCreditBand: 0,
    });
  });

  it('still saves the image, with a blank description, when drafting fails or the service is not loaded', async () => {
    window.AlloModules.AltText = { draftAlts: vi.fn(async () => { throw new Error('vision down'); }), hashImage: () => 'h' };
    const failed = glossary();
    expect(await failed.run(0, 'aqueduct')).toBe(PIC);
    expect(failed.commit.mock.calls[0][0]()).toMatchObject({ image: PIC, imageAlt: '', imageAltHash: '', imageAltSource: '' });
    expect(failed.scope.warnLog).toHaveBeenCalled();

    delete window.AlloModules.AltText;
    const absent = glossary();
    expect(await absent.run(0, 'aqueduct')).toBe(PIC);
    expect(absent.commit.mock.calls[0][0]()).toMatchObject({ image: PIC, imageAlt: '', imageAltHash: '' });
  });

  it('records an image the draft judged decorative without a description', async () => {
    window.AlloModules.AltText = altService({ alt: 'ignored', source: 'vision', decorative: true });
    const { commit, run } = glossary();
    await run(0, 'aqueduct');
    expect(commit.mock.calls[0][0]()).toMatchObject({ imageAlt: '', imageDecorative: true, imageAltHash: 'hash-of-new-image' });
  });

  it('replaces a concept-sort card description along with its image', async () => {
    window.AlloModules.AltText = altService({ alt: 'A stone channel on arches.', source: 'vision', decorative: false });
    const csUpdateData = vi.fn();
    const scope = {
      generatedContent: { id: 's', type: 'concept-sort' }, leveledTextLanguage: 'English',
      callImagen: vi.fn(async () => PIC), csBeginAsyncRun: () => ({ identity: 's' }), csAsyncRunIsCurrent: () => true,
      setCsBusyId: vi.fn(), csUpdateData, addToast: vi.fn(), warnLog: vi.fn(), t: () => '', universalImageStyle: '', conceptSortAutoRemoveWords: false,
    };
    const card = { id: 'i1', content: 'Aqueduct', categoryId: 'c1', image: 'data:image/png;base64,b2xk', imageAlt: 'The old picture.', imageAltHash: 'old' };
    expect(await window.AlloModules.createHostHandlers(scope).csRegenerateItemImage(card, { quiet: true })).toBe(true);
    const next = csUpdateData.mock.calls[0][0]({ items: [card, { id: 'i2', content: 'Other', imageAlt: 'Untouched.' }] });
    expect(next.items[0]).toMatchObject({ id: 'i1', image: PIC, imageAlt: 'A stone channel on arches.', imageAltHash: 'hash-of-new-image', imageAltSource: 'vision', imageDecorative: false });
    expect(next.items[1]).toEqual({ id: 'i2', content: 'Other', imageAlt: 'Untouched.' });

    delete window.AlloModules.AltText;
    csUpdateData.mockClear();
    await window.AlloModules.createHostHandlers(scope).csRegenerateItemImage(card, { quiet: true });
    expect(csUpdateData.mock.calls[0][0]({ items: [card] }).items[0]).toMatchObject({ image: PIC, imageAlt: '', imageAltHash: '' });
  });
});
