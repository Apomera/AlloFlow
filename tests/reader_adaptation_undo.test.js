import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { boot, env, antiBlocks, makeHostHook, makeHost, dom } from './helpers/reader_host_harness.js';

// Undoing an applied adaptation (2026-09-28), with the real reader, the real
// HostHandlers and GenerationHelpers modules, and verbatim host code:
//  - Ctrl+Z right after Apply skipped both the adaptation and the manual edit
//    before it (Apply recorded no undo step) and hid the Back button;
//  - "Back to previous version" restored only the text: the translation policy,
//    citation audit, level/alignment checks and kept word help stayed as the
//    adaptation left them.
const T0 = 'Herons are wading birds that live near lakes and rivers, where they hunt carefully for fish and frogs in the shallow water.';
const T1 = T0 + ' Herons nest in tall trees.';
const T2 = 'Herons are wading birds. They live near lakes and rivers. They hunt for fish and frogs in shallow water. Herons nest in tall trees.';
let root, hostEl;
beforeAll(() => { boot(); });
afterEach(() => { if (root) env.act(() => root.unmount()); hostEl?.remove(); root = null; });
const clone = value => JSON.parse(JSON.stringify(value));
const diffKeys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
function mountHost(item, candidate, extra = {}) {
  const { React, createRoot, act } = env;
  const { Host, exposed } = makeHost({ hook: makeHostHook(antiBlocks()), item, generate: async () => candidate, ...extra });
  hostEl = document.createElement('div'); document.body.append(hostEl); root = createRoot(hostEl);
  act(() => root.render(React.createElement(Host)));
  return { exposed, ...dom(hostEl) };
}
async function previewAndApply({ $, click, settle }) {
  await click($('[data-adapt-option="shorterSentences"]'));
  await click($('[data-apply-complexity]')); await settle(10);
  await click($('[data-adaptation-apply]')); await settle(10);
}

describe('repeated imports of an adapted reading', () => {
  const pair = (options = {}) => {
    const active = { id: 'herons', _artifactInstanceId: 'artifact-herons-selected', type: 'simplified', title: 'Herons', data: T0,
      instructionalText: { form: 'adapted', role: 'supplemental' }, config: { language: 'English' } };
    const other = { ...active, _artifactInstanceId: 'artifact-herons-other', levelCheck: { score: 2 } };
    const view = mountHost(active, T2, options);
    env.act(() => view.exposed.setHistory([other, active]));
    return { ...view, active, other };
  };

  for (const handler of ['handleCheckAlignment', 'handleRegenerateWithRigor']) {
    it(handler + ' updates only the chosen row and drops a result after navigation or import', async () => {
      const active = { id: 'herons', _artifactInstanceId: 'artifact-herons-second', type: 'simplified', data: T0,
        alignmentCheck: { improvement: 'Check the wording' }, instructionalText: { form: 'adapted' } };
      const other = { ...active, _artifactInstanceId: 'artifact-herons-first' };
      let calls = 0;
      const deps = {
        generatedContent: active, history: [other, active], textUndoRef: { current: {} },
        gradeLevel: 'Grade 4', leveledTextLanguage: 'English', standardsInput: 'Quote a detail',
        getSimplifiedRigorApi: () => env.M.SimplifiedView,
        callGemini: async () => { calls++; return '{"status":"Aligned"}'; },
        generateBilingualText: async () => { calls++; return T2; },
        splitReferencesFromBody: env.M.TextPipelineHelpers.splitReferencesFromBody,
        extractSourceTextForProcessing: env.M.TextPipelineHelpers.extractSourceTextForProcessing,
        setGeneratedContent(next) { deps.generatedContent = typeof next === 'function' ? next(deps.generatedContent) : next; },
        setHistory(next) { deps.history = next(deps.history); },
        cleanJson: value => value, t: key => key, setIsProcessing() {}, setIsCheckingAlignment() {},
        addToast() {}, speak() {}, warnLog(message, err) { throw err || Error(message); },
      };
      const actions = env.M.createHostHandlers(deps);
      deps._getFreshTextComplexityEvidence = actions._getFreshTextComplexityEvidence;
      await actions[handler]();
      expect(calls).toBe(1);
      expect(deps.history[0]).toBe(other);
      expect(deps.history[1]).toEqual(deps.generatedContent);
      if (handler === 'handleCheckAlignment') expect(deps.generatedContent.alignmentCheck.status).toBe('Aligned');
      else expect(deps.generatedContent.data).toBe(T2);

      for (const change of ['copy', 'project', 'edit']) {
        deps.generatedContent = active;
        deps.history = [other, active];
        const result = actions[handler]();
        if (change === 'copy') deps.generatedContent = other;
        if (change === 'project') deps.textUndoRef.current = {};
        if (change === 'edit') deps.generatedContent = { ...active, data: T1 };
        const current = deps.generatedContent;
        await result;
        expect(deps.generatedContent).toBe(current);
        expect(deps.history).toEqual([other, active]);
      }
      expect(calls).toBe(4);
    });
  }

  it('applies a rewrite, Ctrl+Z, redo and Back only to the selected copy', async () => {
    const view = pair();
    const { exposed, $, key, settle, click, other } = view;
    await previewAndApply(view);
    const check = data => {
      expect(exposed.history[0]).toBe(other);
      expect(exposed.history[1].data).toBe(data);
      expect(exposed.generatedContent.data).toBe(data);
    };
    check(T2);
    await key('z'); await settle(10); check(T0);
    await key('y'); await settle(10); check(T2);
    await click($('[data-adaptation-undo]')); await settle(10); check(T0);
    expect(other.levelCheck).toEqual({ score: 2 });
  });

  it('closes a preview when the selected copy changes even if the text and ID match', async () => {
    const { exposed, $, click, settle, other } = pair();
    await click($('[data-adapt-option="shorterSentences"]'));
    await click($('[data-apply-complexity]')); await settle(10);
    expect($('[data-adaptation-apply]')).not.toBeNull();
    env.act(() => exposed.setGeneratedContent(other));
    await settle(10);
    expect($('[data-adaptation-apply]')).toBeNull();
    expect(exposed.history.map(item => item.data)).toEqual([T0, T0]);
  });

  it('returns to the selected original when keeping the adapted text as a new copy', async () => {
    const view = pair({ saveOriginalOnAdjust: true });
    const reader = view.exposed.h.viewerKey;
    await previewAndApply(view);
    const { exposed, $, click, settle, active, other } = view;
    expect(exposed.history).toHaveLength(3);
    expect(exposed.history.slice(0, 2)).toEqual([other, active]);
    expect(exposed.generatedContent).toBe(exposed.history[2]);
    expect(exposed.history[2]._artifactInstanceId).toMatch(/^artifact-/);
    expect(exposed.history[2]._artifactInstanceId).not.toBe(active._artifactInstanceId);
    expect(exposed.h.viewerKey).toBe(reader);
    await click($('[data-adaptation-undo]')); await settle(10);
    expect(exposed.generatedContent).toBe(active);
    env.act(() => exposed.setGeneratedContent(exposed.history[2]));
    expect(exposed.h.viewerKey).not.toBe(reader);
    expect($('[data-adaptation-undo]')).toBeNull();
  });
});

describe('Ctrl+Z after applying an adaptation', () => {
  it('steps back one change at a time: the adaptation, then the manual edit before it', async () => {
    const view = mountHost({ id: 'adapted-1', type: 'simplified', title: 'Herons', data: T0, instructionalText: { form: 'adapted', role: 'supplemental' }, config: { language: 'English' } }, T2);
    const { exposed, $, settle, typeInto, key } = view;
    env.act(() => exposed.setIsEditingLeveledText(true));
    await typeInto(hostEl.querySelector('textarea[data-allo-textundo="simplified"]'), T1);
    env.act(() => exposed.setIsEditingLeveledText(false));
    await settle(1000); // the typing burst ends
    await previewAndApply(view);
    expect(exposed.generatedContent.data).toBe(T2);
    expect($('[data-adaptation-undo]')).not.toBeNull();
    const shown = () => exposed.generatedContent.data;
    await key('z'); await settle(10); expect(shown()).toBe(T1);
    await key('z'); await settle(10); expect(shown()).toBe(T0);
    await key('y'); await settle(10); expect(shown()).toBe(T1);
    await key('y'); await settle(10); expect(shown()).toBe(T2);
    expect($('[data-adaptation-undo]')).not.toBeNull(); // Back is offered again on the applied text
  });
});

describe('Back to previous version', () => {
  it('restores every field the adaptation wrote, not only the text', async () => {
    const contract = env.M.InstructionalContext;
    const item = { id: 'adapted-1', type: 'simplified', title: 'Herons', data: T0, instructionalText: { form: 'adapted', role: 'supplemental' },
      config: { language: 'English', grade: 'Grade 4', textFormat: 'Standard Text', translationPolicy: { enabled: false, target: '', mode: 'off' }, translationTarget: '' },
      levelCheck: { status: 'checked', estimatedGrade: '6', at: 'earlier' }, alignmentCheck: { status: 'aligned', at: 'earlier' } };
    const start = T0.indexOf('wading');
    item.adaptedReadingSupports = contract.setAdaptedReadingSupportsShown(item, contract.upsertAdaptedReadingSupport(item, undefined, { id: 'w1', start, end: start + 6, quote: 'wading', text: 'Walking in water.' }), true);
    const view = mountHost(item, T2);
    const before = clone(view.exposed.history[0]);
    await previewAndApply(view);
    expect(diffKeys(before, clone(view.exposed.history[0]))).toContain('config'); // the adaptation did rewrite it
    await view.click(view.$('[data-adaptation-undo]')); await view.settle(10);
    expect(diffKeys(before, clone(view.exposed.history[0]))).toEqual([]);
    expect(JSON.stringify(view.exposed.generatedContent)).toBe(JSON.stringify(view.exposed.history[0]));
    expect(view.$('[data-adaptation-notice]').textContent).toBe('Back to the previous version.');
  });

  it('brings back word help that was kept after Apply', async () => {
    const contract = env.M.InstructionalContext;
    const item = { id: 'adapted-1', type: 'simplified', title: 'Herons', data: T0, instructionalText: { form: 'adapted', role: 'supplemental' }, config: { language: 'English' } };
    const start = T0.indexOf('wading');
    item.adaptedReadingSupports = contract.setAdaptedReadingSupportsShown(item, contract.upsertAdaptedReadingSupport(item, undefined, { id: 'w1', start, end: start + 6, quote: 'wading', text: 'Walking in water.' }), true);
    const view = mountHost(item, T2);
    await previewAndApply(view);
    // The teacher keeps the matching word help on the new text and shows it again.
    const keep = current => current && current.id === item.id ? { ...current, adaptedReadingSupports: contract.setAdaptedReadingSupportsShown(current, contract.rebaseAdaptedReadingSupports(current, current.adaptedReadingSupports), true) } : current;
    env.act(() => { view.exposed.setGeneratedContent(keep); view.exposed.setHistory(list => list.map(keep)); });
    await view.settle(10);
    await view.click(view.$('[data-adaptation-undo]')); await view.settle(10);
    const back = view.exposed.history[0];
    expect(back.data).toBe(T0);
    expect(contract.studentAdaptedReadingSupports(back, back.adaptedReadingSupports)?.annotations.length ?? 0).toBe(1);
  });
});
