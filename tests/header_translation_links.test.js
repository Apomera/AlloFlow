import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';

const createHost = new Function(readFileSync('host_handlers_source.jsx', 'utf8') + '\nreturn createHostHandlers;')();
afterEach(() => vi.useRealTimers());

describe('translated pack resource links', () => {
  it.each([false, true])('repoints successful copies and retains failed or external targets (failure=%s)', async failReading => {
    vi.useFakeTimers();
    const reading = { id: 'reading', type: 'simplified', data: 'Water.' };
    const plan = { id: 'plan', type: 'lesson-plan', data: { materialsNeeded: [
      '[Read](resource:reading)', 'Read (resource: reading)', '[Outside](resource:outside)'],
      activities: [{ resourceRef: 'reading', resourceId: 'outside', id: 'stable-activity' }] } };
    const state = { history: [reading, plan], generatedContent: plan };
    const warnings = vi.fn();
    const deps = {
      ...state, _resourceMutationStateRef: { current: state }, targetTranslationLang: 'German',
      translationMode: 'off', currentUiLanguage: 'French',
      setIsProcessing: vi.fn(), setGenerationStep: vi.fn(), setIsTranslateModalOpen: vi.fn(),
      setProcessingProgress: vi.fn(), setActiveView: vi.fn(), t: () => '', warnLog: vi.fn(), addToast: warnings,
      setHistory: updater => { state.history = updater(state.history); }, setGeneratedContent: vi.fn(),
      translateResourceItem: vi.fn(async item => {
        if (failReading && item.id === 'reading') throw new Error('No reply');
        return { ...item, data: structuredClone(item.data), translationOf: item.id };
      })
    };
    const pending = createHost(deps).handleTranslateAction('all');
    await vi.runAllTimersAsync(); await pending;
    const translatedPlan = state.history.find(item => item.translationOf === 'plan');
    const targetId = failReading ? 'reading' : state.history.find(item => item.translationOf === 'reading').id;
    expect(translatedPlan.data.materialsNeeded).toEqual([
      `[Read](resource:${targetId})`, `Read (resource: ${targetId})`, '[Outside](resource:outside)']);
    expect(translatedPlan.data.activities[0]).toEqual({ resourceRef: targetId, resourceId: 'outside', id: 'stable-activity' });
    expect(plan.data.materialsNeeded[0]).toBe('[Read](resource:reading)');
    if (failReading) expect(warnings).toHaveBeenCalledWith(expect.stringContaining('simplified'), 'warning');
  });

  it('retries only the original failure and reconnects both copies without replacing teacher edits', async () => {
    vi.useFakeTimers();
    const reading = { id: 'reading', type: 'simplified', title: 'Water', data: '[Plan](resource:plan)' };
    const plan = { id: 'plan', type: 'lesson-plan', title: 'Water lesson', data: { materialsNeeded: ['[Read](resource:reading)'] } };
    const state = { history: [reading, plan], generatedContent: plan };
    const translationRunRef = { current: null };
    let failReading = true;
    const deps = {
      ...state, _resourceMutationStateRef: { current: state }, translationRunRef, workspaceReplacementGenerationRef: { current: 1 },
      targetTranslationLang: 'German', translationMode: 'auto', currentUiLanguage: 'French',
      setIsProcessing: vi.fn(), setGenerationStep: vi.fn(), setIsTranslateModalOpen: vi.fn(), setTranslationRun: vi.fn(),
      setProcessingProgress: vi.fn(), t: () => '', warnLog: vi.fn(), addToast: vi.fn(),
      setHistory: updater => { state.history = updater(state.history); },
      setGeneratedContent: updater => { state.generatedContent = updater(state.generatedContent); },
      translateResourceItem: vi.fn(async item => {
        if (item.id === 'reading' && failReading) throw new Error('No reply');
        return { ...item, data: structuredClone(item.data), translationOf: item.id };
      })
    };
    const host = createHost(deps);
    const initial = host.handleTranslateAction('all');
    await vi.runAllTimersAsync();
    await initial;
    expect(translationRunRef.current.entries.map(entry => entry.status)).toEqual(['failed', 'done']);
    expect(deps.setIsTranslateModalOpen).not.toHaveBeenCalled();
    const planCopy = state.history.find(item => item.translationOf === 'plan');
    planCopy.data.teacherNote = 'Keep this edit';
    state.generatedContent = planCopy;
    deps.targetTranslationLang = 'Arabic';
    deps.currentUiLanguage = 'Spanish';
    failReading = false;
    const retry = host.handleTranslateAction('single', { retryFailed: true });
    await vi.runAllTimersAsync();
    await retry;
    const readingCopy = state.history.find(item => item.translationOf === 'reading');
    expect(deps.translateResourceItem.mock.calls.map(([item]) => item.id)).toEqual(['reading', 'plan', 'reading']);
    expect(deps.translateResourceItem).toHaveBeenLastCalledWith(reading, 'German', {
      translationPolicy: { enabled: true, target: 'French', mode: 'auto' }, requireTranslatedTitle: true
    });
    expect(state.history.filter(item => item.translationOf === 'plan')).toHaveLength(1);
    expect(state.history.find(item => item.id === planCopy.id).data).toEqual({
      materialsNeeded: [`[Read](resource:${readingCopy.id})`], teacherNote: 'Keep this edit'
    });
    expect(state.generatedContent.data.materialsNeeded[0]).toBe(`[Read](resource:${readingCopy.id})`);
    expect(readingCopy.data).toBe(`[Plan](resource:${planCopy.id})`);
    expect(translationRunRef.current.entries.map(entry => entry.status)).toEqual(['done', 'done']);
  });
});

describe('passage translation uses the saved lesson glossary', () => {
  const shared = { unitId: 'lesson', sourceFamilyId: 'lesson-source' };
  const reading = { ...shared, id: 'reading', type: 'simplified', config: { language: 'English' }, data: 'The water cycle.' };
  const source = { ...shared, id: 'glossary', type: 'glossary', baseLanguage: 'English', data: [{ id: 'cycle', term: 'water cycle' }] };
  const french = { ...source, id: 'french', config: { translationOf: 'glossary' }, baseLanguage: 'French', data: [{ id: 'cycle', term: 'cycle de l’eau' }] };
  const unrelated = { ...french, id: 'other-french', sourceFamilyId: 'different-source', config: {}, data: [{ id: 'cycle', term: 'mot sans rapport' }] };

  function harness(history, translate) {
    vi.useFakeTimers();
    loadAlloModule('glossary_helpers_module.js');
    loadAlloModule('text_pipeline_helpers_module.js');
    const state = { history, generatedContent: history[0] };
    const translateResourceItem = vi.fn(translate || (async (item, targetLanguage) => ({
      ...(item.type === 'glossary' ? french : item), translationOf: item.id, language: targetLanguage,
    })));
    const translationRunRef = { current: null };
    const host = createHost({
      _resourceMutationStateRef: { current: state }, translationRunRef,
      targetTranslationLang: 'French', translationMode: 'off', currentUiLanguage: 'English',
      setIsProcessing: vi.fn(), setGenerationStep: vi.fn(), setTranslationRun: vi.fn(),
      setProcessingProgress: vi.fn(), setActiveView: vi.fn(), t: () => '', warnLog: vi.fn(), addToast: vi.fn(),
      setHistory: update => { state.history = update(state.history); },
      setGeneratedContent: update => { state.generatedContent = typeof update === 'function' ? update(state.generatedContent) : update; },
      translateResourceItem,
    });
    return { state, translateResourceItem, translationRunRef, async run(scope, options) {
      const pending = host.handleTranslateAction(scope, options);
      await vi.runAllTimersAsync();
      return pending;
    } };
  }

  it('translates the related glossary before the passage while saving copies in the original order', async () => {
    const app = harness([reading, source, unrelated]);
    await app.run('pack');
    expect(app.translateResourceItem.mock.calls.map(([item]) => item.id)).toEqual(['glossary', 'reading', 'other-french']);
    const copies = app.state.history.slice(3);
    expect(copies.map(item => item.translationOf)).toEqual(['reading', 'glossary', 'other-french']);
    const context = app.translateResourceItem.mock.calls[1][2].translationGlossaries;
    expect(context).toEqual([expect.objectContaining({ id: copies[1].id, data: french.data }), source]);
    expect(app.translationRunRef.current.entries.map(entry => entry.id)).toEqual(['reading', 'glossary', 'other-french']);
  });

  it('passes the saved target copy and source glossary when translating the current passage', async () => {
    const app = harness([reading, source, french, unrelated]);
    await app.run('single');
    expect(app.translateResourceItem).toHaveBeenCalledExactlyOnceWith(reading, 'French', expect.objectContaining({ translationGlossaries: [french, source] }));
  });

  it('fences an unscoped reading and mismatched same-unit glossary away from unrelated terminology', async () => {
    for (const current of [reading, { id: 'unscoped', type: 'simplified', data: reading.data }]) {
      const app = harness([current, unrelated]);
      await app.run('single');
      expect(app.translateResourceItem.mock.calls[0][2]).not.toHaveProperty('translationGlossaries');
    }
  });

  it('does not claim an unscoped copy by an imported public ID shared across lessons', async () => {
    const sameIdElsewhere = { ...source, unitId: 'other-lesson', sourceFamilyId: 'other-source' };
    const unscopedFrench = { ...french, unitId: null, sourceFamilyId: null };
    const app = harness([reading, source, sameIdElsewhere, unscopedFrench]);
    await app.run('single');
    expect(app.translateResourceItem.mock.calls[0][2].translationGlossaries).toEqual([source]);
  });

  it('reuses the successful glossary copy when retrying a passage failure', async () => {
    let failOnce = true;
    const app = harness([reading, source], async item => {
      if (item.type === 'glossary') return { ...french, translationOf: item.id };
      if (failOnce) { failOnce = false; throw new Error('No passage reply'); }
      return { ...item, translationOf: item.id };
    });
    await app.run('pack');
    const savedGlossary = app.state.history[2];
    const newerSource = { ...source, id: 'new-glossary', data: [{ id: 'cycle', term: 'water system' }] };
    app.state.history.push(newerSource);
    await app.run('pack', { retryFailed: true });
    expect(app.translateResourceItem.mock.calls.map(([item]) => item.id)).toEqual(['glossary', 'reading', 'reading']);
    expect(app.translateResourceItem.mock.calls[2][2].translationGlossaries).toEqual([savedGlossary, source]);
    expect(app.state.history.filter(item => item.translationOf === source.id)).toHaveLength(1);
  });

  it('continues with the saved source terms when the related glossary fails', async () => {
    const app = harness([reading, source], async item => {
      if (item.type === 'glossary') throw new Error('No glossary reply');
      return { ...item, translationOf: item.id };
    });
    await app.run('pack');
    expect(app.translateResourceItem.mock.calls[1][2].translationGlossaries).toEqual([source]);
    expect(app.translationRunRef.current.entries.map(entry => entry.status)).toEqual(['done', 'failed']);
  });
});
