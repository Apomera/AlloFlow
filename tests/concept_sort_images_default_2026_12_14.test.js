import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Concept Sort card images, 2026-12-14.
// "Auto" (the default) used to make images only when every card was six words or fewer and the text model
// was a cloud one, so a sort with sentence-length cards came with none. It now makes them whenever image
// generation is available. The image call makes one request and does not retry, so a card refused for too
// many requests gets one more try after a wait, and a second refusal stops the retries.
// Every case runs the built modules.

const PIC = 'data:image/png;base64,iVBORw0KGgo=';
const SOURCE = 'Roman aqueducts carried water across valleys on stone arches. Engineers relied on gravity and a precise downward slope. Modern systems use pumps and treatment plants.';
const LONG_CARDS = [
  'Used stone arches and underground tunnels to supply water to populated urban areas.',
  'Relied entirely on gravity and a precise downward gradient without the use of modern pumps.',
  'Moves water with electric pumps and cleans it in a treatment plant before it reaches homes.',
];
const REPLY = JSON.stringify({
  categories: [{ id: 'c1', label: 'Ancient Water Systems' }, { id: 'c2', label: 'Modern Water Systems' }],
  items: LONG_CARDS.map((content, index) => ({ id: 'i' + (index + 1), content, categoryId: index < 2 ? 'c1' : 'c2' })),
});
const tooMany = () => Object.assign(new Error('Gemini Image Edit HTTP 429: RESOURCE_EXHAUSTED'), { status: 429 });
let dispatcher;

beforeAll(() => {
  const require = createRequire(import.meta.url);
  window.React = globalThis.React = require(resolve('desktop/web-app/node_modules/react'));
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('generate_dispatcher_module.js');
  loadAlloModule('host_handlers_module.js');
  dispatcher = window.AlloModules.GenDispatcher;
});
afterEach(() => {
  vi.useRealTimers();
  delete window.__alloImageRoute;
  delete window.AlloImageGeneration;
  delete window.__alloAiUsable;
  vi.restoreAllMocks();
});

describe('generating a concept sort', () => {
  const noop = () => {};
  function fixture(overrides = {}) {
    const made = [];
    const steps = [];
    const deps = new Proxy({
      gradeLevel: '8th Grade', history: [], inputText: SOURCE, activeUnitId: 'lesson', selectedReadingSourceId: '',
      differentiationRange: 'None', leveledTextLanguage: 'English', selectedLanguages: [], studentInterests: [],
      guidedMode: false, guidedStep: 0, standardsInput: '', targetStandards: [], standardsPromptString: '',
      sourceTopic: '', currentUiLanguage: 'English', generatedContent: null,
      audioRef: { current: null }, alloBotRef: { current: null }, GUIDED_STEPS: [], checkAccuracyWithSearch: false,
      callGemini: vi.fn(async () => REPLY), callImagen: vi.fn(async () => PIC), addToast: vi.fn(),
      setGeneratedContent: vi.fn(item => { if (item && item.type === 'concept-sort') made.push(item); }),
      setGenerationStep: step => steps.push(step),
      extractSourceTextForProcessing: text => ({ text, englishBlock: '', isBilingual: false }),
      cleanJson: String, getGroupDifferentiationContext: () => '', getDefaultTitle: type => type,
      t: key => key, resolveTranslationPolicy: () => ({ enabled: false, target: 'English' }),
      universalImageStyle: '', conceptSortImageStyle: '', glossaryImageStyle: '', imageGenerationStyle: '', glossaryTier2Count: 1, glossaryTier3Count: 0,
      textFormat: 'Standard Text', leveledTextLength: 'Same as Source', keepCitations: false,
      conceptImageMode: 'auto', conceptItemCount: '', selectedConcepts: [], conceptSortCustomInstructions: '',
      chunkText: text => [text], countWords: text => text.trim().split(/\s+/).length, warnLog: noop, debugLog: noop,
      ...overrides,
    }, { get: (target, key) => (key in target ? target[key] : noop) });
    const run = () => dispatcher.handleGenerate('concept-sort', null, false, null, { rethrowErrors: true }, true, deps);
    const cards = () => (made.length ? made[made.length - 1].data.items : null);
    return { deps, run, cards, steps };
  }

  it('makes an image for every card on Auto, however long the cards are', async () => {
    const f = fixture();
    await f.run();
    expect(f.deps.callImagen).toHaveBeenCalledTimes(3);
    expect(f.cards().map(card => card.image)).toEqual([PIC, PIC, PIC]);
    expect(f.cards().map(card => card.content)).toEqual(LONG_CARDS);
  });

  it('makes none on Auto when no image can be made, and none on Never', async () => {
    window.__alloImageRoute = () => ({ create: 'off', edit: 'off', backend: '' });
    const off = fixture();
    await off.run();
    expect(off.deps.callImagen).not.toHaveBeenCalled();
    expect(off.cards().map(card => card.image)).toEqual([undefined, undefined, undefined]);
    delete window.__alloImageRoute;

    window.AlloImageGeneration = { isEnabled: () => false, signalFor: signal => signal };
    const disabled = fixture();
    await disabled.run();
    expect(disabled.deps.callImagen).not.toHaveBeenCalled();
    delete window.AlloImageGeneration;

    const never = fixture({ conceptImageMode: 'never' });
    await never.run();
    expect(never.deps.callImagen).not.toHaveBeenCalled();
    expect(never.cards()).toHaveLength(3);
  });

  it('waits after a rate limit, then gives each card without an image one more try', async () => {
    vi.useFakeTimers();
    const callImagen = vi.fn()
      .mockRejectedValueOnce(tooMany())
      .mockResolvedValue(PIC);
    const f = fixture({ callImagen });
    let done = false;
    const pending = f.run().then(() => { done = true; });
    await vi.advanceTimersByTimeAsync(7000);
    // The first two were asked together; the third was held back once a refusal came in.
    expect(callImagen).toHaveBeenCalledTimes(2);
    expect(done).toBe(false);
    expect(f.steps.some(step => /Image limit reached/.test(String(step)))).toBe(true);
    await vi.advanceTimersByTimeAsync(6000);
    await pending;
    expect(callImagen).toHaveBeenCalledTimes(4);
    expect(f.cards().map(card => card.image)).toEqual([PIC, PIC, PIC]);
  });

  it('stops retrying at a second rate limit and says how many cards have no image', async () => {
    vi.useFakeTimers();
    const callImagen = vi.fn(async () => { throw tooMany(); });
    const f = fixture({ callImagen });
    const pending = f.run();
    await vi.advanceTimersByTimeAsync(20000);
    await pending;
    // Two in the first pass, then one retry that is refused again: the rest are not asked.
    expect(callImagen).toHaveBeenCalledTimes(3);
    expect(f.cards().map(card => card.image || null)).toEqual([null, null, null]);
    expect(f.deps.addToast.mock.calls.some(call => call[1] === 'warning')).toBe(true);
  });
});

describe('adding or redoing one card', () => {
  const cats = [{ id: 'c1', label: 'Ancient Water Systems' }];
  function host(over = {}) {
    const scope = {
      callGemini: vi.fn(), cleanJson: String, callImagen: vi.fn(async () => PIC), callGeminiImageEdit: vi.fn(),
      conceptImageMode: 'auto', conceptSortAutoRemoveWords: false, universalImageStyle: '', gradeLevel: '8th Grade',
      csGeneratedItemBudgetRef: { current: { documentId: '', used: 0 } }, csLiveDocumentIdRef: { current: '' }, CS_GENERATED_ITEM_BUDGET: 50,
      csBeginAsyncRun: () => ({ identity: 's' }), csAsyncRunIsCurrent: () => true, setCsBusyId: vi.fn(), csUpdateData: vi.fn(),
      addToast: vi.fn(), warnLog: vi.fn(), t: () => '',
      ...over,
    };
    return { scope, h: window.AlloModules.createHostHandlers(scope) };
  }

  it('gives a sentence-length card an image on Auto', async () => {
    const { scope, h } = host();
    const card = await h.handleGenerateConceptItem(LONG_CARDS[0], cats, 'c1');
    expect(scope.callImagen).toHaveBeenCalledTimes(1);
    expect(card).toMatchObject({ content: LONG_CARDS[0], categoryId: 'c1', image: PIC });
  });

  it('skips the image on Auto when none can be made, and always on Never', async () => {
    window.__alloImageRoute = () => ({ create: 'off' });
    const off = host();
    expect((await off.h.handleGenerateConceptItem('Aqueduct', cats, 'c1')).image).toBeNull();
    expect(off.scope.callImagen).not.toHaveBeenCalled();
    delete window.__alloImageRoute;

    window.__alloAiUsable = kind => kind !== 'images';
    const blocked = host();
    expect((await blocked.h.handleGenerateConceptItem('Aqueduct', cats, 'c1')).image).toBeNull();
    expect(blocked.scope.callImagen).not.toHaveBeenCalled();
    delete window.__alloAiUsable;

    const never = host({ conceptImageMode: 'never' });
    expect((await never.h.handleGenerateConceptItem('Aqueduct', cats, 'c1')).image).toBeNull();
    expect(never.scope.callImagen).not.toHaveBeenCalled();
  });

  it('tries once more, eight seconds after a rate limit', async () => {
    vi.useFakeTimers();
    const callImagen = vi.fn().mockRejectedValueOnce(tooMany()).mockResolvedValue(PIC);
    const { scope, h } = host({ callImagen });
    let result;
    const pending = h.csRegenerateItemImage({ id: 'i1', content: 'Aqueduct', categoryId: 'c1' }, { quiet: true }).then(value => { result = value; });
    await vi.advanceTimersByTimeAsync(7900);
    expect(callImagen).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200);
    await pending;
    expect(callImagen).toHaveBeenCalledTimes(2);
    expect(result).toBe(true);
    expect(scope.csUpdateData).toHaveBeenCalledTimes(1);
  });

  it('gives up after the second rate limit, and does not retry other failures', async () => {
    vi.useFakeTimers();
    const limited = host({ callImagen: vi.fn(async () => { throw tooMany(); }) });
    let result;
    const pending = limited.h.csRegenerateItemImage({ id: 'i1', content: 'Aqueduct', categoryId: 'c1' }, { quiet: true }).then(value => { result = value; });
    await vi.advanceTimersByTimeAsync(9000);
    await pending;
    expect(limited.scope.callImagen).toHaveBeenCalledTimes(2);
    expect(result).toBe(false);
    expect(limited.scope.csUpdateData).not.toHaveBeenCalled();

    const refused = host({ callImagen: vi.fn(async () => { throw new Error('The picture was blocked by a safety filter.'); }) });
    expect(await refused.h.csRegenerateItemImage({ id: 'i1', content: 'Aqueduct', categoryId: 'c1' }, { quiet: true })).toBe(false);
    expect(refused.scope.callImagen).toHaveBeenCalledTimes(1);
  });

  it('does not retry when the activity was closed during the wait', async () => {
    vi.useFakeTimers();
    let current = true;
    const { scope, h } = host({ callImagen: vi.fn(async () => { throw tooMany(); }), csAsyncRunIsCurrent: () => current });
    const pending = h.csRegenerateItemImage({ id: 'i1', content: 'Aqueduct', categoryId: 'c1' }, { quiet: true });
    await vi.advanceTimersByTimeAsync(1000);
    current = false;
    await vi.advanceTimersByTimeAsync(8000);
    expect(await pending).toBe(false);
    expect(scope.callImagen).toHaveBeenCalledTimes(1);
  });
});
