import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { transformSync } from '@babel/core';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
let ConceptSpace, host, root, options, scene, props;
const nodes = [{ id: 'b0', label: 'Leaves' }, { id: 'b1', label: 'Roots' }];
const branches = [{ title: 'Leaves', items: ['Green', 'Flat'] }, { title: 'Roots', items: ['Anchor', 'Water'] }];
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};

beforeAll(() => {
  const source = readFileSync(require.resolve('../view_renderers_source.jsx'), 'utf8');
  const { code } = transformSync(source, {
    plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false,
  });
  ConceptSpace = new Function('React', code + '\nreturn ConceptSpace3DView;')(React);
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  document.head.querySelectorAll('script[data-cg-test]').forEach(script => script.remove());
  root = host = options = scene = props = null;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function render(strict = false) {
  const view = React.createElement(ConceptSpace, props);
  await act(async () => root.render(strict ? React.createElement(React.StrictMode, null, view) : view));
}

async function open({ strict, art, lazy, failOnce } = {}) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('callGemini', vi.fn(async () => 'recipe'));
  vi.stubGlobal('AlloModules', {
    ConceptGraphEngine: {
      adaptGenerated: () => ({ nodes }),
      buildStrandChallenge: () => ({ graph: { nodes }, targets: ['b0'], answerKey: { b0: 'plant' }, strands: ['plant', 'animal'] }),
    },
    ConceptGraph3D: {
      buildScene: () => ({ nodes }),
      pairKey: (a, b) => [a, b].sort().join(':'),
      buildRelatednessPrompt: (a, b) => 'Rate ' + a + ' ' + b,
      parseRelatedness: text => ({ score: 0.42, why: text }),
      render(_el, _graph, callbacks) {
        options = callbacks;
        scene = { destroy: vi.fn(), setNodeObject: vi.fn(), clearNodeArt: vi.fn(), setNodeImage: vi.fn() };
        return scene;
      },
    },
    Prim3D: {
      buildRecipePrompt: label => 'Sculpt ' + label,
      buildRefinePrompt: (_recipe, instruction) => 'Change ' + instruction,
      parseRecipe: text => ({ text }),
    },
    MemoryPalace: {
      buildPromptEvalPrompt: ({ userPrompt }) => 'Check ' + userPrompt,
      parsePromptEval: text => ({ verdict: 'ok', enhancedPrompt: text }),
    },
  });
  if (lazy) {
    const graph = window.AlloModules.ConceptGraph3D;
    delete window.AlloModules.ConceptGraph3D;
    const append = document.head.appendChild.bind(document.head);
    vi.spyOn(document.head, 'appendChild').mockImplementation(script => {
      if (!script.hasAttribute('data-cg-src')) return append(script);
      const url = script.src;
      script.removeAttribute('src');
      script.setAttribute('data-cg-test', '');
      append(script);
      queueMicrotask(() => {
        if (failOnce) {
          failOnce = false;
          script.dispatchEvent(new Event('error'));
        } else {
          if (url.includes('concept_graph_3d_module')) window.AlloModules.ConceptGraph3D = graph;
          script.dispatchEvent(new Event('load'));
        }
      });
      return script;
    });
  }
  props = {
    data: { main: 'Plants', branches, conceptArt: art }, t: () => '',
    isTeacherMode: true, addToast: vi.fn(), onPersist: vi.fn(), callImagen: vi.fn(),
  };
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  const retry = failOnce;
  await render(strict);
  if (retry) {
    expect(options).toBeFalsy();
    await act(async () => root.render(null));
    await render(strict);
  }
  expect(options?.onSelectNode).toBeTypeOf('function');
}

const choose = index => act(async () => { options.onSelectNode(nodes[index].id, { ...nodes[index] }); });
const panel = () => host.querySelector('[aria-label="Concept art"]');
const button = text => Array.from(host.querySelectorAll('button')).find(el => el.textContent.includes(text));
const click = el => act(async () => { el.click(); });
const resolveCall = (call, answer = 'recipe') => act(async () => { call.resolve(answer); });
async function submit(text) {
  const field = panel().querySelector('form input');
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, text);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await act(async () => { field.form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
}
async function startBatch() {
  await click(host.querySelector('button[title^="Teacher: generate"]'));
  await click(button('Make art for'));
}

describe('Concept Space art requests', () => {
  it('saves one sculpture after StrictMode remount', async () => {
    await open({ strict: true });
    await choose(0);
    await click(button('Sculpt from this concept'));
    expect(window.callGemini).toHaveBeenCalledExactlyOnceWith('Sculpt Leaves', true);
    expect(scene.setNodeObject).toHaveBeenCalledExactlyOnceWith('b0', { name: 'Leaves', text: 'recipe' });
    expect(props.onPersist).toHaveBeenCalledOnce();
    expect(button('Remove art')).toBeTruthy();
  });

  it('does not generate a previous idea for a different concept after review', async () => {
    await open();
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await choose(0);
    await submit('green canopy');
    expect(window.callGemini).toHaveBeenCalledWith('Check green canopy', true);
    await choose(1);
    await resolveCall(pending, 'glowing green canopy');
    expect(window.callGemini).toHaveBeenCalledOnce();
    expect(props.onPersist).not.toHaveBeenCalled();
    expect(button('Sculpt from this concept')?.disabled).toBe(false);
  });

  it('lets a newly selected concept finish even if a previous review fails late', async () => {
    await open();
    const a = deferred(), b = deferred();
    window.callGemini.mockReturnValueOnce(a.promise).mockReturnValueOnce(b.promise);
    await choose(0);
    await submit('canopy');
    await choose(1);
    expect(button('Sculpt from this concept')).toBeTruthy();
    await click(button('Sculpt from this concept'));
    await act(async () => { a.reject(new Error('stale review')); });
    expect(panel().textContent).toContain('Creating');
    expect(window.callGemini).toHaveBeenCalledTimes(2);
    await resolveCall(b);
    expect(scene.setNodeObject).toHaveBeenCalledExactlyOnceWith('b1', { name: 'Roots', text: 'recipe' });
  });

  it('keeps a removed sculpture deleted if refinement finishes later', async () => {
    await open({ art: { b0: { type: 'sculpture', recipe: { text: 'first version' } } } });
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await choose(0);
    await submit('taller');
    expect(window.callGemini).toHaveBeenCalledWith('Change taller', true);
    await click(button('Remove art'));
    await resolveCall(pending);
    expect(props.onPersist).toHaveBeenCalledExactlyOnceWith({}, 'conceptArt');
    expect(scene.setNodeObject).not.toHaveBeenCalled();
  });

  it('preserves a manual rotation made while a sculpture is being refined', async () => {
    await open({ art: { b0: { type: 'sculpture', recipe: { text: 'initial', rotY: 45 } } } });
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await choose(0);
    await submit('a taller sculpture');
    await click(button('Rotate'));
    expect(scene.setNodeObject.mock.calls.at(-1)[1].rotY).toBe(90);
    await resolveCall(pending, 'taller');
    expect(scene.setNodeObject.mock.calls.at(-1)[1]).toMatchObject({ text: 'taller', rotY: 90 });
  });

  it('clears local progress when a new lesson uses the same node IDs', async () => {
    await open();
    await startBatch();
    expect(button('Every concept already has art')).toBeTruthy();
    props = { ...props, data: { main: 'Another lesson', branches } };
    await render();
    expect(button('Make art for 2 concepts')?.disabled).toBe(false);
    await choose(0);
    expect(button('Remove art')).toBeFalsy();
  });

  it('keeps the latest revision on a node while other edits are saved', async () => {
    await open();
    await choose(0);
    await submit('maple leaf');
    await choose(1);
    await click(button('Sculpt from this concept'));
    expect(props.onPersist.mock.calls.at(-1)[0]).toMatchObject({
      b0: { type: 'sculpture' }, b1: { type: 'sculpture' },
    });
    await choose(0);
    await click(button('Remove art'));
    expect(Object.keys(props.onPersist.mock.calls.at(-1)[0])).toEqual(['b1']);
  });

  it('does not place the pending sculpture once the teacher presses Stop', async () => {
    await open();
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await startBatch();
    expect(window.callGemini).toHaveBeenCalledOnce();
    await click(button('Stop'));
    await resolveCall(pending);
    expect(window.callGemini).toHaveBeenCalledOnce();
    expect(scene.setNodeObject).not.toHaveBeenCalled();
    expect(props.onPersist).not.toHaveBeenCalled();
    expect(button('Make art for')?.disabled).toBe(false);
  });

  it('releases Stop immediately and ignores a late result after a second batch starts', async () => {
    await open();
    const first = deferred(), second = deferred();
    window.callGemini.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    await startBatch();
    await click(button('Stop'));
    expect(button('Make art for')?.disabled).toBe(false);
    await click(button('Make art for'));
    await resolveCall(first, 'cancelled version');
    expect(scene.setNodeObject).not.toHaveBeenCalled();
    expect(button('Stop')).toBeTruthy();
    await resolveCall(second, 'new version');
    expect(scene.setNodeObject.mock.calls).toEqual([
      ['b0', { name: 'Leaves', text: 'new version' }],
      ['b1', { name: 'Roots', text: 'recipe' }],
    ]);
    expect(props.onPersist.mock.calls.at(-1)[0]).toMatchObject({
      b0: { recipe: { text: 'new version' } }, b1: { recipe: { text: 'recipe' } },
    });
  });

  it('keeps art out of a Strand Challenge even if a teacher batch was pending', async () => {
    await open();
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await startBatch();
    await click(button('Strand Challenge'));
    expect(options.initialNodeArt).toEqual({});
    await resolveCall(pending);
    expect(props.onPersist).not.toHaveBeenCalled();
    expect(scene.setNodeObject).not.toHaveBeenCalled();
  });

  it('ignores work from a closed art panel even if the same concept is opened again', async () => {
    await open();
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await choose(0);
    await click(button('Sculpt from this concept'));
    await click(panel().querySelector('button[aria-label="Close"]'));
    await choose(0);
    await resolveCall(pending);
    expect(scene.setNodeObject).not.toHaveBeenCalled();
    expect(props.onPersist).not.toHaveBeenCalled();
    expect(button('Sculpt from this concept')?.disabled).toBe(false);
  });

  it('unlocks creation after a synchronous service failure', async () => {
    await open();
    window.callGemini.mockImplementationOnce(() => { throw new Error('Service is offline'); });
    await choose(0);
    await click(button('Sculpt from this concept'));
    expect(props.addToast).toHaveBeenCalledWith(expect.any(String), 'error');
    expect(button('Sculpt from this concept')?.disabled).toBe(false);
    await click(button('Sculpt from this concept'));
    expect(props.onPersist).toHaveBeenCalledOnce();
  });

  it('never places an earlier lesson’s pending art on a new graph with reused node IDs', async () => {
    await open();
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await startBatch();
    props = { ...props, data: { main: 'Weather', branches } };
    await render();
    await resolveCall(pending);
    expect(scene.setNodeObject).not.toHaveBeenCalled();
    expect(props.onPersist).not.toHaveBeenCalled();
    expect(window.callGemini).toHaveBeenCalledOnce();
  });
});

describe('Concept Space loading and comparison', () => {
  it('populates both concept pickers when the 3D engine loads after first render', async () => {
    await open({ lazy: true });
    await click(button('Constellation'));
    for (const label of ['First concept', 'Second concept']) {
      const picker = host.querySelector('select[aria-label="' + label + '"]');
      expect(Array.from(picker.options, el => el.value)).toEqual(['', 'b0', 'b1']);
    }
  });

  it('retries the engine on reopening the organizer after a failed load', async () => {
    await open({ lazy: true, failOnce: true });
    await choose(0);
    expect(panel().textContent).toContain('Leaves');
  });

  it('drops an old comparison and resets both choices on a different lesson', async () => {
    await open();
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await click(button('Constellation'));
    for (const [index, label] of ['First concept', 'Second concept'].entries()) {
      const picker = host.querySelector('select[aria-label="' + label + '"]');
      await act(async () => {
        picker.value = nodes[index].id;
        picker.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
    await click(button('AI rating'));
    expect(window.callGemini).toHaveBeenCalledExactlyOnceWith('Rate Leaves Roots', true);
    props = { ...props, data: { main: 'A new lesson', branches } };
    await render();
    await resolveCall(pending, 'old comparison');
    expect(props.onPersist).not.toHaveBeenCalled();
    expect(host.querySelector('select[aria-label="First concept"]').value).toBe('');
    expect(host.querySelector('select[aria-label="Second concept"]').value).toBe('');
  });
});

async function playChallenge() {
  await open();
  const E = window.AlloModules.ConceptGraphEngine;
  E.scoreStrandChallenge = (_answers, placements) => {
    const complete = placements.b0 === 'plant';
    return { complete, correct: Number(complete), total: 1, results: { b0: complete ? 'correct' : 'wrong' } };
  };
  E.buildStrandHintPrompt = ({ itemLabel }) => 'Hint about ' + itemLabel;
  props = { ...props, onScoreUpdate: vi.fn(), onGameComplete: vi.fn() };
  await render();
  await click(button('Strand Challenge'));
}

async function checkPlacement(value) {
  await act(async () => { options.onArrangementChange({ categories: { b0: value } }); });
  await click(button('Check placements'));
}

describe('Concept Space activity sessions', () => {
  it('reports a completed challenge once until the learner chooses Retry', async () => {
    await playChallenge();
    await checkPlacement('plant');
    await click(button('Check placements'));
    expect(props.onScoreUpdate).toHaveBeenCalledTimes(1);
    expect(props.onGameComplete).toHaveBeenCalledTimes(1);
    expect(button('Check placements').disabled).toBe(true);
    await click(button('Retry'));
    expect(button('Check placements').disabled).toBe(true);
    await checkPlacement('plant');
    expect(props.onGameComplete).toHaveBeenCalledTimes(2);
    expect(props.onScoreUpdate).toHaveBeenCalledTimes(2);
  });

  it('does not show an answer hint after the learner exits the challenge', async () => {
    await playChallenge();
    await checkPlacement('animal');
    const pending = deferred();
    window.callGemini.mockReturnValueOnce(pending.promise);
    await click(button('Hint'));
    expect(window.callGemini).toHaveBeenCalledWith('Hint about Leaves');
    await click(button('Exit challenge'));
    await resolveCall(pending, 'old answer hint');
    expect(host.textContent).not.toContain('old answer hint');
  });

  it('discards an old hint on Retry and lets the new hint finish normally', async () => {
    await playChallenge();
    const first = deferred(), second = deferred();
    window.callGemini.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    await checkPlacement('animal');
    await click(button('Hint'));
    await click(button('Retry'));
    await checkPlacement('animal');
    await click(button('Hint'));
    await resolveCall(first, 'old hint');
    expect(host.textContent).not.toContain('old hint');
    await resolveCall(second, 'current hint');
    expect(host.textContent).toContain('current hint');
    await checkPlacement('plant');
    expect(host.textContent).not.toContain('current hint');
  });

  it('stops showing stale hints when a placement changes', async () => {
    await playChallenge();
    await checkPlacement('animal');
    await click(button('Hint'));
    expect(host.textContent).toContain('recipe');
    await act(async () => { options.onArrangementChange({ categories: { b0: 'plant' } }); });
    expect(host.textContent).not.toContain('recipe');
    expect(button('Hint')).toBeUndefined();
    await click(button('Check placements'));
    expect(props.onScoreUpdate).toHaveBeenCalledExactlyOnceWith(10, 'Strand Challenge Complete');
  });

  it('ignores callbacks from a retired scene after Retry', async () => {
    await playChallenge();
    const stale = options;
    await click(button('Retry'));
    await act(async () => { stale.onArrangementChange({ categories: { b0: 'plant' } }); });
    expect(button('Check placements').disabled).toBe(true);
  });

  it('resets a challenge when a new lesson shares the same graph IDs', async () => {
    await playChallenge();
    await checkPlacement('animal');
    props = { ...props, data: { ...props.data, main: 'Animals' } };
    await render();
    expect(button('Exit challenge')).toBeUndefined();
    expect(button('Strand Challenge')).toBeTruthy();
    await click(button('Strand Challenge'));
    expect(button('Check placements').disabled).toBe(true);
  });

  it('releases Hint after the provider throws before returning a promise', async () => {
    await playChallenge();
    await checkPlacement('animal');
    window.callGemini.mockImplementationOnce(() => { throw new Error('offline'); });
    await click(button('Hint'));
    expect(button('Hint')?.disabled).toBe(false);
    await click(button('Hint'));
    expect(host.textContent).toContain('recipe');
  });

  it('does not replace a manual arrangement with an older automatic result', async () => {
    await open();
    const layout = deferred(), E = window.AlloModules.ConceptGraphEngine;
    E.layoutWithGemini = () => layout.promise;
    E.extractArrangement = graph => graph.layout;
    await click(button('Arrange by meaning'));
    await act(async () => { options.onArrangementChange({ positions: { b0: 7 } }); });
    await resolveCall(layout, { layout: { positions: { b0: 1 } } });
    expect(props.onPersist).toHaveBeenCalledExactlyOnceWith({ positions: { b0: 7 } }, 'conceptSpace');
    expect(button('Arrange by meaning')?.disabled).toBe(false);
  });

  it('discards an automatic arrangement when the teacher starts a challenge', async () => {
    await open();
    const layout = deferred(), E = window.AlloModules.ConceptGraphEngine;
    E.layoutWithGemini = () => layout.promise;
    E.extractArrangement = graph => graph.layout;
    await click(button('Arrange by meaning'));
    await click(button('Strand Challenge'));
    await resolveCall(layout, { layout: { positions: { b0: 1 } } });
    expect(props.onPersist).not.toHaveBeenCalled();
    expect(button('Check placements').disabled).toBe(true);
    await click(button('Exit challenge'));
    expect(button('Arrange by meaning')?.disabled).toBe(false);
  });
});

async function prepareRecall() {
  await open();
  const items = [...nodes, { id: 'b2', label: 'Seeds' }];
  window.AlloModules.ConceptGraphEngine.adaptGenerated = () => ({ nodes: items });
  window.AlloModules.MemoryPalace.buildRecallBank = ({ loci }) => loci;
  window.AlloModules.MemoryPalace.scoreRecall = vi.fn(() => ({ points: 3, total: 3 }));
  props = {
    ...props, onGameComplete: vi.fn(), onRecallClose: vi.fn(), onRecallArm: vi.fn(),
    data: { ...props.data, conceptArt: Object.fromEntries(items.map(n => [n.id, { mnemonic: n.label }])) },
  };
  await render();
  expect(button('Concept Recall')).toBeTruthy();
}

describe('Concept Recall lesson changes', () => {
  it('cancels the last scheduled result when a new lesson reuses the same node IDs', async () => {
    await prepareRecall();
    await click(button('Concept Recall'));
    vi.useFakeTimers();
    try {
      for (let i = 0; i < 3; i++) {
        await click(button('Show me this one'));
        if (i !== 2) await act(async () => { vi.advanceTimersByTime(950); });
      }
      props = { ...props, data: { ...props.data, main: 'Another lesson' } };
      await render();
      await act(async () => { vi.advanceTimersByTime(1000); });
      expect(button('Exit recall')).toBeUndefined();
      expect(props.onGameComplete).not.toHaveBeenCalled();
      expect(props.onRecallClose).not.toHaveBeenCalled();
      await click(button('Concept Recall'));
      expect(host.textContent).toContain('Concept 1 of 3');
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not launch the old bank if the recall module loads after a lesson switch', async () => {
    await prepareRecall();
    const memory = window.AlloModules.MemoryPalace;
    delete window.AlloModules.MemoryPalace;
    const append = document.head.appendChild.bind(document.head);
    let pending;
    vi.spyOn(document.head, 'appendChild').mockImplementation(script => {
      if (!script.src?.includes('memory_palace_module.js')) return append(script);
      pending = script;
      script.removeAttribute('src');
      script.setAttribute('data-cg-test', '');
      return append(script);
    });
    await click(button('Concept Recall'));
    expect(pending).toBeTruthy();
    props = { ...props, data: { ...props.data, main: 'A new lesson' } };
    await render();
    window.AlloModules.MemoryPalace = memory;
    await act(async () => { pending.dispatchEvent(new Event('load')); });
    expect(props.onRecallArm).not.toHaveBeenCalled();
    expect(button('Exit recall')).toBeUndefined();
    await click(button('Concept Recall'));
    expect(props.onRecallArm).toHaveBeenCalledTimes(1);
    expect(button('Exit recall')).toBeTruthy();
  });
});
