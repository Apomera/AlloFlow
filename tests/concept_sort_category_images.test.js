import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Concept Sort editor, 2026-12-14.
// 1. Each category header has one image button. It makes an AI image for every card in the category that has none,
//    one card at a time through the host's image handler, and stops at the first card that fails. When every card
//    has an image it offers new images for all of them, after a second press to confirm.
// 2. The "remove text" card action draws its icon. It was an emoji followed by a combining mark, which printed
//    on top of the label.
// The view cases mount the built module; the handler cases run the built host handlers.

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const PIC = 'data:image/png;base64,iVBORw0KGgo=';
let host, root;

beforeAll(() => {
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_concept_sort_module.js');
  loadAlloModule('host_handlers_module.js');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  document.body.innerHTML = '';
  delete window.__alloAiUsable;
  vi.restoreAllMocks();
});

const resource = (items) => ({
  id: 'sort-1',
  type: 'concept-sort',
  data: {
    categories: [{ id: 'c1', label: 'Ancient Water Systems' }, { id: 'c2', label: 'Modern Water Systems' }],
    items,
  },
});
const CARDS = [
  { id: 'i1', content: 'Aqueduct', categoryId: 'c1', image: PIC },
  { id: 'i2', content: 'Gravity channel', categoryId: 'c1', image: null },
  { id: 'i3', content: 'Stone cistern', categoryId: 'c1' },
  { id: 'i4', content: 'Pump station', categoryId: 'c2', image: PIC },
  { id: 'i5', content: 'Treatment plant', categoryId: 'c2', image: PIC },
];
function mount(items, image, extra = {}) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(React.createElement(window.AlloModules.ConceptSortView, {
    t: k => k,
    isTeacherMode: true,
    isIndependentMode: false,
    generatedContent: resource(items),
    csBusyId: null,
    csRegenerateItemImage: image,
    csRefineItemImage: vi.fn(),
    ...extra,
  })));
}
const button = (catId) => host.querySelector(`[data-concept-sort-cat-images="${catId}"]`);
const status = (catId) => host.querySelector(`[data-concept-sort-cat-images-status="${catId}"]`);
const press = (catId) => act(async () => { button(catId).click(); });
// A handler the test settles by hand, one card at a time.
function manual() {
  const waiting = [];
  const image = vi.fn(() => new Promise(done => waiting.push(done)));
  const settle = (value) => act(async () => { waiting.shift()(value); });
  return { image, settle };
}

describe('the category image button', () => {
  it('makes an image for each card that has none, in order, and reports once', async () => {
    const { image, settle } = manual();
    mount(CARDS, image);
    expect(button('c1').textContent).toContain('Add 2 images');
    expect(button('c1').getAttribute('data-concept-sort-cat-images-state')).toBe('add');
    expect(status('c1').textContent).toBe('');

    await press('c1');
    expect(image).toHaveBeenCalledTimes(1);
    expect(image.mock.calls[0][0].id).toBe('i2');
    expect(image.mock.calls[0][1]).toEqual({ quiet: true });
    expect(status('c1').textContent).toBe('Making image 1 of 2…');
    expect(button('c1').textContent).toContain('Stop (0/2)');
    expect(button('c2').disabled).toBe(true);

    await settle(true);
    expect(image).toHaveBeenCalledTimes(2);
    expect(image.mock.calls[1][0].id).toBe('i3');
    expect(status('c1').textContent).toBe('Making image 2 of 2…');

    await settle(true);
    expect(image).toHaveBeenCalledTimes(2);
    expect(status('c1').textContent).toBe('Made 2 images.');
    expect(status('c1').getAttribute('role')).toBe('status');
    expect(button('c2').disabled).toBe(false);
  });

  it('says "Add 1 image" for a single card', () => {
    mount(CARDS.filter(c => c.id !== 'i3'), vi.fn());
    expect(button('c1').textContent).toContain('Add 1 image');
    expect(button('c1').textContent).not.toContain('images');
  });

  it('stops at the first card that fails and names it', async () => {
    const { image, settle } = manual();
    mount(CARDS.map(c => ({ ...c, image: c.categoryId === 'c1' ? null : c.image })), image);
    expect(button('c1').textContent).toContain('Add 3 images');
    await press('c1');
    await settle(true);
    await settle(false);
    expect(image).toHaveBeenCalledTimes(2);
    expect(status('c1').textContent).toBe('Made 1 of 3 images, then stopped: the image for “Gravity channel” could not be made. Wait a minute and try again.');
    expect(button('c1').getAttribute('data-concept-sort-cat-images-state')).toBe('add');
  });

  it('treats a handler that throws, or answers anything but true, as a failure', async () => {
    const image = vi.fn().mockRejectedValueOnce(new Error('quota'));
    mount(CARDS, image);
    await press('c1');
    expect(image).toHaveBeenCalledTimes(1);
    expect(status('c1').textContent).toContain('Made 0 of 2 images, then stopped');

    const silent = vi.fn(async () => undefined);
    act(() => root.unmount());
    mount(CARDS, silent);
    await press('c1');
    expect(silent).toHaveBeenCalledTimes(1);
  });

  it('stops after the image being made when Stop is pressed', async () => {
    const { image, settle } = manual();
    mount(CARDS, image);
    await press('c1');
    await press('c1');
    await settle(true);
    expect(image).toHaveBeenCalledTimes(1);
    expect(status('c1').textContent).toBe('Stopped. Made 1 of 2 images.');
  });

  it('asks before replacing images that are already there', async () => {
    const image = vi.fn(async () => true);
    mount(CARDS, image);
    expect(button('c2').textContent).toContain('New images');
    await press('c2');
    expect(image).not.toHaveBeenCalled();
    expect(button('c2').textContent).toContain('Replace all 2?');
    expect(button('c2').getAttribute('data-concept-sort-cat-images-state')).toBe('confirm');
    await press('c2');
    expect(image.mock.calls.map(call => call[0].id)).toEqual(['i4', 'i5']);
    expect(status('c2').textContent).toBe('Made 2 images.');
  });

  it('drops the question when focus leaves the button', async () => {
    const image = vi.fn(async () => true);
    mount(CARDS, image);
    await press('c2');
    act(() => { button('c2').focus(); button('c2').blur(); });
    expect(button('c2').textContent).toContain('New images');
    expect(image).not.toHaveBeenCalled();
  });

  it('is off while image AI is unavailable or another card is busy, and absent for an empty category', () => {
    window.__alloAiUsable = (kind) => kind !== 'images';
    mount(CARDS, vi.fn());
    expect(button('c1').disabled).toBe(true);
    expect(button('c1').title).toBe('AI setup required');
    act(() => root.unmount());
    delete window.__alloAiUsable;

    mount(CARDS, vi.fn(), { csBusyId: 'i4' });
    expect(button('c1').disabled).toBe(true);
    act(() => root.unmount());

    mount(CARDS.filter(c => c.categoryId === 'c1'), vi.fn());
    expect(button('c1')).toBeTruthy();
    expect(button('c2')).toBeNull();
  });

  it('is not shown to students', () => {
    mount(CARDS, vi.fn(), { isTeacherMode: false });
    expect(host.querySelector('[data-concept-sort-cat-images]')).toBeNull();
  });
});

describe('the remove-text card action', () => {
  it('draws its icon and keeps its name', () => {
    mount(CARDS, vi.fn());
    const remove = host.querySelector('[aria-label="Auto-remove text from image: Aqueduct"]');
    expect(remove).toBeTruthy();
    expect(remove.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    expect(remove.textContent).toBe('Remove text');
  });

  it('has no combining enclosing mark left in the built view', () => {
    expect(readFileSync('view_concept_sort_module.js', 'utf8')).not.toMatch(/[⃝-⃠]/);
  });
});

describe('the host image handler', () => {
  function handlers(over = {}) {
    const scope = {
      callImagen: vi.fn(async () => PIC),
      csBeginAsyncRun: () => ({ identity: 'sort-1' }),
      csAsyncRunIsCurrent: () => true,
      setCsBusyId: vi.fn(),
      csUpdateData: vi.fn(),
      addToast: vi.fn(),
      warnLog: vi.fn(),
      t: () => '',
      universalImageStyle: '',
      conceptSortAutoRemoveWords: false,
      ...over,
    };
    return { scope, run: window.AlloModules.createHostHandlers(scope).csRegenerateItemImage };
  }
  const card = { id: 'i2', content: 'Gravity channel', categoryId: 'c1' };

  it('answers true and saves the image, with one toast unless asked to be quiet', async () => {
    const loud = handlers();
    expect(await loud.run(card)).toBe(true);
    expect(loud.scope.csUpdateData).toHaveBeenCalledTimes(1);
    expect(loud.scope.addToast).toHaveBeenCalledWith('Image regenerated.', 'success');

    const quiet = handlers();
    expect(await quiet.run(card, { quiet: true })).toBe(true);
    expect(quiet.scope.csUpdateData).toHaveBeenCalledTimes(1);
    expect(quiet.scope.addToast).not.toHaveBeenCalled();
    expect(quiet.scope.setCsBusyId.mock.calls).toEqual([['i2'], [null]]);
  });

  it('answers false and saves nothing when the image cannot be made', async () => {
    // A rate limit is retried once after a wait; that is covered in concept_sort_images_default_2026_12_14.
    const failed = handlers({ callImagen: vi.fn(async () => { throw new Error('The picture was blocked.'); }) });
    expect(await failed.run(card, { quiet: true })).toBe(false);
    expect(failed.scope.csUpdateData).not.toHaveBeenCalled();
    expect(failed.scope.addToast).not.toHaveBeenCalled();

    const empty = handlers({ callImagen: vi.fn(async () => null) });
    expect(await empty.run(card)).toBe(false);
    expect(empty.scope.csUpdateData).not.toHaveBeenCalled();
    expect(empty.scope.addToast).toHaveBeenCalledWith('Image regeneration failed. Try again or upload your own.', 'error');
  });

  it('answers false when the activity was closed or replaced while the image was being made', async () => {
    const gone = handlers({ csAsyncRunIsCurrent: () => false });
    expect(await gone.run(card, { quiet: true })).toBe(false);
    expect(gone.scope.csUpdateData).not.toHaveBeenCalled();
    expect(await handlers({ csBeginAsyncRun: () => null }).run(card)).toBe(false);
  });
});
