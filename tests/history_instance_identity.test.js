import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n');
const hostPaths = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
];

function identityBlock(source) {
  const startMarker = '// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY';
  const endMarker = '// END ALLO_ARTIFACT_INSTANCE_IDENTITY';
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  if (start < 0 || end < 0) throw new Error('Artifact identity block is missing');
  return source.slice(start, end + endMarker.length);
}

function between(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  if (start < 0 || end < 0) throw new Error('Expected host block is missing: ' + startMarker);
  return source.slice(start, end);
}

function loadIdentityApi() {
  let sequence = 0;
  const sandboxWindow = {
    crypto: {
      randomUUID: () => {
        sequence += 1;
        return '00000000-0000-4000-8000-' + String(sequence).padStart(12, '0');
      },
    },
  };
  return new Function(
    'window',
    identityBlock(read('AlloFlowANTI.txt')) + '\nreturn window.AlloArtifactIdentity;'
  )(sandboxWindow);
}

describe('persistent history artifact instance identity', () => {
  it('keeps legacy work on one row and preserves the other response keys across saves, reorder and deletion', () => {
    const api = loadIdentityApi();
    const imported = [
      { id: 'same', type: 'sentence-frames', _artifactInstanceId: 'artifact-shared-row' },
      { id: 'same', type: 'sentence-frames', _artifactInstanceId: 'artifact-shared-row' },
      Object.freeze({ id: 'same', type: 'quiz' }),
    ];
    const items = api.normalizeArtifactInstanceIds(imported);
    const keys = items.map(api.getArtifactResponseId);
    expect(items.map(row => row.id)).toEqual(['same', 'same', 'same']);
    expect(keys[0]).toBe('same');
    expect(new Set(keys).size).toBe(3);
    const answers = { same: { 0: 'original' }, [keys[1]]: { 0: 'second answer' } };
    const saved = JSON.parse(JSON.stringify([items[1], items[2], items[0]]));
    const reopened = api.normalizeArtifactInstanceIds(saved);
    expect(reopened.map(row => answers[api.getArtifactResponseId(row)]?.[0])).toEqual(['second answer', undefined, 'original']);
    const remaining = api.normalizeArtifactInstanceIds(reopened.slice(0, 2));
    expect(remaining.map(api.getArtifactResponseId)).toEqual(keys.slice(1));
    expect(api.normalizeArtifactInstanceIds([remaining[0]]).map(api.getArtifactResponseId)).toEqual([keys[1]]);
  });

  it.each([false, true])('the actual offline save retains both ids even on a quota retry (strip images %s)', stripImages => {
    const api = loadIdentityApi();
    const serialize = new Function('window', between(read('AlloFlowANTI.txt'), 'const serializeItems = (items, stripImages)', 'const publishMediaReceipt =')
      + '\nreturn serializeItems;')({});
    const row = { id: 0, type: 'sentence-frames', title: 'Prompt', data: { mode: 'list', items: [{ text: 'Plants need ___.' }] } };
    const original = api.normalizeArtifactInstanceIds([row, { ...row }]);
    const keys = original.map(api.getArtifactResponseId);
    const saved = JSON.parse(JSON.stringify(serialize(original, stripImages)));
    expect(saved.map(item => item.id)).toEqual([0, 0]);
    expect(saved.map(api.getArtifactInstanceId)).toEqual(original.map(api.getArtifactInstanceId));
    expect(api.normalizeArtifactInstanceIds(saved.reverse()).map(api.getArtifactResponseId)).toEqual([keys[1], keys[0]]);
  });

  it('prepending a new copy cannot transfer existing work, even if the instance was copied too', () => {
    const api = loadIdentityApi();
    const initial = api.normalizeArtifactInstanceIds([{ id: 'A', type: 'quiz' }]);
    const added = { ...initial[0], title: 'Import' };
    const next = api.normalizeArtifactInstanceIds([added, ...initial], initial);
    expect(api.getArtifactInstanceId(next[1])).toBe(api.getArtifactInstanceId(initial[0]));
    expect(api.getArtifactResponseId(next[1])).toBe('A');
    expect(api.getArtifactResponseId(next[0])).not.toBe('A');
    expect(api.getArtifactInstanceId(next[0])).not.toBe(api.getArtifactInstanceId(next[1]));
  });

  it('separates numeric/string equivalents and never accepts a supplied alias for another response bucket', () => {
    const api = loadIdentityApi();
    const rows = api.normalizeArtifactInstanceIds([
      { id: 0 }, { id: '0' }, { id: 'other', _learnerResponseId: '0' },
      { id: 'constructor' }, { id: '__proto__' }, { id: 'prototype' },
    ]);
    const keys = rows.map(item => String(api.getArtifactResponseId(item)));
    expect(keys[0]).toBe('0');
    expect(new Set(keys).size).toBe(rows.length);
    for (const blocked of ['__proto__', 'constructor', 'prototype']) expect(keys).not.toContain(blocked);
    const forged = api.normalizeArtifactInstanceIds([{ id: keys[1] }, ...rows]);
    expect(new Set(forged.map(row => String(api.getArtifactResponseId(row)))).size).toBe(forged.length);
    const longId = 'x'.repeat(240);
    const copies = api.normalizeArtifactInstanceIds([{ id: longId }, { id: longId }]);
    const longAlias = api.getArtifactResponseId(copies[1]);
    expect(api.getArtifactResponseId(api.normalizeArtifactInstanceIds([{ id: longAlias }])[0])).not.toBe(longAlias);
  });

  it('reports old duplicate assignments without adding or editing identities on the source rows', () => {
    const api = loadIdentityApi();
    const rows = [{ id: 'Q', type: 'quiz' }, { id: 'Q', type: 'quiz', _learnerResponseId: 'another-quiz' }];
    const before = JSON.stringify(rows);
    const responses = { Q: { 0: 1 }, 'another-quiz': { 0: 0 } };
    for (let pass = 0; pass < 2; pass++) {
      const projected = api.projectResponseHistory(rows, responses);
      expect(projected[0].id).toBe('Q');
      expect(projected[1].id).toMatch(/^Q::artifact:artifact-/);
      expect(responses[projected[1].id]).toBeUndefined();
      expect(JSON.stringify(rows)).toBe(before);
    }
  });

  it('uses the same separate math work keys before and after the lazy helpers load', () => {
    const api = loadIdentityApi(), browser = { AlloModules: {} };
    const history = api.normalizeArtifactInstanceIds(['Sun', 'Rain'].map(title => ({ id: 'practice', type: 'math', data: { title } })));
    const getKey = new Function('window', 'history', '_alloMathResourceKey',
      between(read('AlloFlowANTI.txt'), '  const getMathResourceStateKey =', '  const mathActiveResourceKeyRef =')
        + '\nreturn getMathResourceStateKey;')(browser, history, api.mathResourceKey);
    const keys = history.map(getKey);
    expect(new Set(keys).size).toBe(2);
    expect(history.map(api.getArtifactResponseId)).toEqual(keys);
    const examples = api.normalizeArtifactInstanceIds([' spaced ', '', 'constructor', 0, 'x'.repeat(520)].map(id =>
      ({ id, type: 'math', data: { title: 'A'.repeat(3000) } })));
    const before = examples.map(getKey);
    new Function('window', 'React', read('math_helpers_module.js'))(browser, {});
    expect(history.map(getKey)).toEqual(keys);
    expect(examples.map(getKey)).toEqual(before);
    expect(examples.map(api.getArtifactResponseId)).toEqual(before);
    expect(api.projectResponseHistory(history, {}).map(api.getArtifactResponseId)).toEqual(keys);
    expect(keys).toEqual(history.map(item => item.id + '::artifact:' + item._artifactInstanceId));
  });

  it('moves legacy work to one worksheet, including index answers unclaimed by explicit ids', () => {
    const api = loadIdentityApi();
    const history = api.normalizeArtifactInstanceIds(['first', 'second'].map(title => ({ id: 'w', type: 'math',
      data: { title, problems: [{ id: '1' }, { id: 'second' }, { id: 'third' }, { id: 'third' }] } })));
    const old = { w: { 1: 'first only', 2: 'legacy third', 3: 'legacy fourth' }, quiz: { 0: 'unchanged' } };
    const first = 'w::artifact:' + history[0]._artifactInstanceId;
    const work = api.mathWorkForHistory(history.slice().reverse(), old);
    expect(work).toEqual({ [first]: { 1: 'first only', third: 'legacy third', 'third-duplicate-3-1': 'legacy fourth' }, quiz: old.quiz });
    expect(work.quiz).toBe(old.quiz);
    expect(old.w[2]).toBe('legacy third');
    expect(api.mathWorkForHistory(history, work)).toBe(work);
    const cleared = api.mathWorkForHistory(history, { ...old, [first]: {} });
    expect(cleared[first]).toEqual({});
    expect(cleared.w).toBeUndefined();
  });

  it('keeps the correct response and grade on each repeated problem in a cold teacher portfolio', () => {
    const audit = new Function('window', between(read('teacher_source.jsx'),
      'const _tdMathStableHashFallback =', 'const _tdReasoningIsNonEffort =')
      + '\nreturn _tdAuditMathFallback;')({ AlloModules: {} });
    const item = { id: 'practice', type: 'math', data: { problems: [{ id: 'p' }, { id: 'p' }] } };
    const result = audit(item, { practice: { p: 'one', 'p-duplicate-1-1': 'two' } }, { practice: {
      p: { checked: true, verdict: 'correct', score: 100 },
      'p-duplicate-1-1': { checked: true, verdict: 'incorrect', score: 0 },
    } });
    expect(result.rows.map(row => [row.studentWork, row.verdict])).toEqual([['one', 'correct'], ['two', 'incorrect']]);
    expect(result.avgScore).toBe(50);
    const numbered = { id: 'worksheet', type: 'math', data: { problems: [{ id: 1 }, { id: 2 }, { id: 'third' }] } };
    const one = audit(numbered, { worksheet: { 1: 'first only' } },
      { worksheet: { 1: { checked: true, verdict: 'correct', score: 100 } } }, { worksheet: { 1: { hintsUsed: 1 } } });
    expect(one.rows.map(row => [row.studentWork, row.verdict])).toEqual([['first only', 'correct'], ['', null], ['', null]]);
    expect(one.checkedCount).toBe(1);
    const singleton = audit({ id: 'one', type: 'math', data: { problem: 'One plus two?', answer: '3' } }, { one: { 0: 'three' } });
    expect(singleton.rows.map(row => row.studentWork)).toEqual(['three']);
  });

  it('projects both current and legacy math work without rewriting the saved portable ids', () => {
    const api = loadIdentityApi();
    const history = api.normalizeArtifactInstanceIds([{ id: 'M', type: 'math' }, { id: 'M', type: 'math' }]);
    const keys = history.map(row => 'M::artifact:' + row._artifactInstanceId);
    const responses = { [keys[0]]: { p1: '7' }, [keys[1]]: { p1: '12' } };
    expect(api.projectResponseHistory(history, responses).map(item => item.id)).toEqual(keys);
    expect(api.projectResponseHistory(history, { M: { p1: '3' } }).map(item => item.id)).toEqual(['M', keys[1]]);
    expect(history.map(item => item.id)).toEqual(['M', 'M']);
  });

  it.each(['note-taking', 'anchor-chart', 'memory-aid', 'applied-challenge'])('opens the chosen %s copy from the notebook card and voice list', type => {
    const api = loadIdentityApi();
    const history = api.normalizeArtifactInstanceIds(['Leaves', 'Roots'].map(title =>
      ({ type, id: 'plants', title: 'Plant study', data: { title } })));
    const responses = Object.fromEntries(history.map(item => [api.getArtifactResponseId(item), { studio: { summary: item.data.title } }]));
    let opened;
    const host = read('AlloFlowANTI.txt');
    const select = new Function('React', 'history', 'getArtifactInstanceId', 'getArtifactResponseId', 'setGeneratedContent',
      'setActiveView', 'setShowNotebook', between(host, '  const handleSelectNotebookEntry =', '  const fetchCloudHistory =') +
      '\nreturn handleSelectNotebookEntry;')({ useCallback: fn => fn }, history, api.getArtifactInstanceId, api.getArtifactResponseId,
      item => { opened = item; }, () => {}, () => {});
    const projected = [];
    const studio = {
      supports: () => true,
      project(item, answer) { projected.push(answer.summary); return { ...item, data: { ...item.data, ...answer } }; },
    };
    const browser = { AlloModules: { StudioResponse: studio }, AlloArtifactIdentity: api };
    const shelf = new Function('window', 'history', 'studentResponses', 'isTeacherMode', '_alloResponseResource',
      'return ' + between(host.slice(host.indexOf('React.createElement(window.AlloModules.NotebookOverlay,')),
        'history: history.map(', ',\n            onSelectEntry:').slice('history: '.length));
    const cards = shelf(browser, history, responses, false, api.responseResource);
    expect(projected).toEqual(['Leaves', 'Roots']);
    expect(new Set(cards.map(c => c.id)).size).toBe(2);
    select(cards[1]);
    expect(opened).toBe(history[1]);
    select(cards[0]);
    expect(opened).toBe(history[0]);

    const create = new Function('window', between(read('allo_commands_source.jsx'), 'function createHostVoiceControls({',
      'function registerHostVoiceScopes(') + '\nreturn createHostVoiceControls;')(browser);
    for (const isTeacherMode of [false, true]) {
      const notebook = create({ history, isTeacherMode, studentResponses: responses, handleSelectNotebookEntry: select }).notebook;
      const entries = notebook.getState().entries;
      expect(entries.map(row => row.id)).toEqual(cards.map(card => card.id));
      expect(entries.map(row => row.title)).toEqual(['Leaves', 'Roots']);
      notebook.invoke('open', { entry: entries[1] });
      expect(opened).toBe(history[1]);
      notebook.invoke('open', { entry: entries[0] });
      expect(opened).toBe(history[0]);
    }
    expect(projected).toEqual(['Leaves', 'Roots', 'Leaves', 'Roots']);
    const notebookVisibleEntriesRef = { current: [cards[1], cards[0]].map(({ id, type, data }) => ({ id, type, title: data.title })) };
    const voice = create({ history, showNotebook: true, notebookVisibleEntriesRef, studentResponses: responses, handleSelectNotebookEntry: select }).notebook;
    expect(voice.getState().entries.map(row => row.title)).toEqual(['Roots', 'Leaves']);
    voice.invoke('open', { entry: voice.getState().entries[0] });
    expect(opened).toBe(history[1]);
    notebookVisibleEntriesRef.current = notebookVisibleEntriesRef.current.slice(1);
    expect(voice.getState().entries.map(row => row.title)).toEqual(['Leaves']);
    notebookVisibleEntriesRef.current = [];
    expect(voice.getState().entries).toEqual([]);
    expect(projected).toEqual(['Leaves', 'Roots', 'Leaves', 'Roots']);
    history.pop();
    opened = null;
    select(cards[1]);
    expect(opened).toBeNull();
  });

  it('navigates between duplicate assignments in both directions and ignores a filtered-out copy', () => {
    const api = loadIdentityApi();
    const create = new Function(read('host_handlers_source.jsx') + '\nreturn createHostHandlers;')();
    const rows = api.normalizeArtifactInstanceIds(['First', 'Second'].map(title =>
      ({ id: 'repeated', type: 'sentence-frames', title, data: { items: [] } })));
    const opened = [];
    const deps = { ...api, getFilteredHistory: () => rows, generatedContent: structuredClone(rows[1]),
      setIsMapLocked() {}, setStickers() {}, stopPlayback() {}, setActiveView() {}, t: key => key,
      setGeneratedContent: item => { opened.push(item); deps.generatedContent = item; }, _alloFollowResourceLive() {} };
    const footer = new Function('getFilteredHistory', 'generatedContent', 'getArtifactInstanceId', 'findArtifactInstanceIndex', 'studentActivityFocus',
      between(read('AlloFlowANTI.txt'), 'const filteredHistory = getFilteredHistory();', 'const isSyncMode =') +
      '\nreturn [currentResourceIndex, hasPrevResource, hasNextResource, singleStudentResource];');
    const position = (focused = true) => footer(deps.getFilteredHistory, deps.generatedContent, api.getArtifactInstanceId, api.findArtifactInstanceIndex, focused);
    const move = direction => create(deps).handleNavigateResource(direction);
    expect(position()).toEqual([1, true, false, false]);
    move('next');
    expect(opened).toHaveLength(0);
    move('prev');
    expect(position()).toEqual([0, false, true, false]);
    move('next');
    expect(opened).toEqual(rows);
    deps.getFilteredHistory = () => [rows[0], { id: 'third', type: 'quiz' }];
    expect(position()).toEqual([-1, false, false, false]);
    move('next');
    expect(opened).toHaveLength(2);
    deps.getFilteredHistory = () => [rows[1]];
    expect(position()).toEqual([0, false, false, true]);
    expect(position(false)).toEqual([0, false, false, false]);
  });

  it.each([
    ['timeline', [{ date: '1', event: 'start' }], h => h.handleTimelineChange(0, 'event', 'edited')],
    ['quiz', { questions: [{ question: 'start' }] }, h => h.handleQuizChange(0, 'question', 'edited')],
    ['brainstorm', [{ title: 'start' }], h => h.handleBrainstormChange(0, 'title', 'edited')],
    ['glossary', [{ term: 'start' }], h => h.handleGlossaryChange(0, 'term', 'edited')],
    ['outline', { main: 'start', branches: [] }, h => h.handleOutlineChange(null, 'main', 'edited')],
    ['image', { visualPlan: { panels: [{ labels: [{ text: 'start' }] }] } }, h => h.handleUpdateVisualLabel(0, 0, 'edited')],
  ])('edits just one imported %s while preserving the original owner of each answer', (type, data, change) => {
    const api = loadIdentityApi();
    const create = new Function(read('host_handlers_source.jsx') + '\nreturn createHostHandlers;')();
    for (const active of [0, 1]) {
      let rows = api.normalizeArtifactInstanceIds([0, 1].map(i => ({ id: 'twice', type, title: 'Copy ' + i, data: structuredClone(data) })));
      const sibling = rows[1 - active];
      const original = structuredClone(sibling);
      const keys = rows.map(api.getArtifactResponseId);
      let displayed = structuredClone(rows[active]);
      const deps = { ...api, generatedContent: displayed, _alloActivityDispatcher: () => null,
        setHistory: fn => { rows = api.normalizeArtifactInstanceIds(fn(rows), rows); },
        setGeneratedContent: next => { displayed = typeof next === 'function' ? next(displayed) : next; } };
      change(create(deps));
      expect(rows[1 - active]).toBe(sibling);
      expect(sibling).toEqual(original);
      expect(JSON.stringify(rows[active].data)).toContain('edited');
      expect(rows[active]).toEqual(displayed);
      expect(rows.map(api.getArtifactResponseId)).toEqual(keys);
      // A callback created before deletion must not fall back to the other copy.
      rows = [sibling];
      change(create(deps));
      expect(rows).toEqual([original]);
    }
  });

  it.each([0, 1])('removes only worksheet %i and its own older device entries', index => {
    const api = loadIdentityApi();
    const browser = { AlloModules: {}, AlloArtifactIdentity: api };
    const create = new Function('window', read('host_handlers_source.jsx') + '\nreturn createHostHandlers;')(browser);
    const rows = api.normalizeArtifactInstanceIds(['A', 'B'].map(title => ({ id: 'repeat', type: 'math', title })));
    const [a, b] = rows.map(api.getArtifactResponseId);
    let history = rows;
    let undo;
    let answers = { repeat: { p: 'older A' }, [a]: { p: 'A' }, [b]: { p: 'B' } };
    const stickersMapRef = { current: { repeat: ['older A'], [a]: ['A'], [b]: ['B'] } };
    const deps = {
      ...api, history, studentResponses: answers, stickersMapRef,
      _resourceMutationStateRef: { current: { get history() { return history; } } },
      t: key => key, addToast: (_message, _kind, options) => { undo = options.action.onClick; },
      _alloSafeArtifactPublicIdValue: String, _alloSafeArtifactField: (item, key) => item?.[key],
      getMathResourceStateKey: api.mathResourceKey, getMathStoredProblemKeys: () => ['p'],
      setHistory: update => { history = api.normalizeArtifactInstanceIds(update(history), history); },
      setStudentResponses: update => { answers = update(answers); },
      setMathCheckResults() {}, setMathEditingProblem() {}, setMathHintData() {},
    };
    const handlers = create(deps);
    deps.clearMathResourceState = handlers.clearMathResourceState;
    handlers.handleDeleteHistoryItem(null, 'repeat', rows[index]);
    const kept = rows[1 - index];
    expect(history).toEqual([kept]);
    expect(answers[api.getArtifactResponseId(kept)]).toEqual({ p: kept.title });
    expect(answers[api.getArtifactResponseId(rows[index])]).toBeUndefined();
    expect(answers.repeat?.p).toBe(index === 0 ? undefined : 'older A');
    expect(stickersMapRef.current).toEqual(index === 0 ? { [b]: ['B'] } : { repeat: ['older A'], [a]: ['A'] });
    undo();
    expect(history).toEqual(rows);
    expect(answers[a]).toEqual({ p: 'A' });
    expect(answers[b]).toEqual({ p: 'B' });
    expect(stickersMapRef.current[a]).toEqual(['A']);
    expect(stickersMapRef.current[b]).toEqual(['B']);
  });

  it('undoes an active worksheet deletion without reviving temporary self-grading or copying work into a new import', () => {
    const api = loadIdentityApi();
    const browser = { AlloModules: {}, AlloArtifactIdentity: api };
    const create = new Function('window', read('host_handlers_source.jsx') + '\nreturn createHostHandlers;')(browser);
    const [original] = api.normalizeArtifactInstanceIds([{ id: 'sheet', type: 'math', data: { problems: [{ id: 'p' }] } }]);
    const live = { history: [original] };
    let answers = { sheet: { p: 'saved work' } }, draft = { p: 'private practice' }, undo;
    const deps = { ...api, history: live.history, generatedContent: original, studentResponses: answers, t: key => key,
      _resourceMutationStateRef: { current: live }, stickersMapRef: { current: { sheet: ['original note'] } },
      _alloSafeArtifactPublicIdValue: String, _alloSafeArtifactField: (item, key) => item?.[key],
      getMathResourceStateKey: api.mathResourceKey, getMathStoredProblemKeys: () => ['p'],
      setHistory: update => { live.history = api.normalizeArtifactInstanceIds(update(live.history), live.history); },
      setStudentResponses: update => { answers = update(answers); },
      setMathStudentAnswers: value => { draft = value; },
      setMathCheckResults() {}, setMathEditingProblem() {}, setMathHintData() {}, setMathSelfGradeMode() {}, setShowMathAnswers() {},
      setGeneratedContent() {}, setMbJoinError() {}, setMbJoinRetryable() {}, setMbJoinStatus() {}, setActiveView() {},
      addToast: (_message, _kind, options) => { undo = options.action.onClick; } };
    const handlers = create(deps);
    deps.clearMathResourceState = handlers.clearMathResourceState;
    handlers.handleDeleteHistoryItem(null, 'sheet', original);
    expect(answers).toEqual({});
    expect(draft).toEqual({});
    deps.setHistory(() => [{ id: 'sheet', type: 'math' }]);
    const other = api.getArtifactResponseId(live.history[0]);
    answers[other] = { p: 'new work' };
    undo();
    const first = api.getArtifactResponseId(live.history[0]);
    expect(live.history).toHaveLength(2);
    expect(answers).toEqual({ [first]: { p: 'saved work' }, [other]: { p: 'new work' } });
    expect(deps.stickersMapRef.current).toEqual({ [first]: ['original note'] });
    expect(draft).toEqual({});
  });

  it('restores a deleted answer and note to their owner if a fresh import took its id before Undo', () => {
    const api = loadIdentityApi();
    const create = new Function(read('host_handlers_source.jsx') + '\nreturn createHostHandlers;')();
    const [original, sibling] = api.normalizeArtifactInstanceIds([{ id: 'repeat', type: 'quiz' }, { id: 'repeat', type: 'quiz' }]);
    const siblingKey = api.getArtifactResponseId(sibling);
    const live = { history: [original, sibling] };
    let answers = { repeat: { 0: 'first' }, [siblingKey]: { 0: 'second' } };
    const stickersMapRef = { current: { repeat: ['first note'], [siblingKey]: ['second note'] } };
    let undo;
    const deps = { ...api, history: live.history, _resourceMutationStateRef: { current: live },
      stickersMapRef, studentWorkActorRef: { current: 'learner' },
      workspaceReplacementGenerationRef: { current: 1 }, studentResponses: answers, t: key => key,
      _alloSafeArtifactPublicIdValue: String, _alloSafeArtifactField: (item, key) => item?.[key],
      getMathStoredProblemKeys: () => [], clearMathResourceState: id => { answers = { ...answers }; delete answers[id]; },
      setHistory: update => { live.history = api.normalizeArtifactInstanceIds(update(live.history), live.history); },
      setStudentResponses: update => { answers = update(answers); },
      addToast: (_message, _kind, options) => { undo = options.action.onClick; } };
    const h = create(deps);
    h.handleDeleteHistoryItem(null, 'repeat', original);
    expect(answers).toEqual({ [siblingKey]: { 0: 'second' } });
    expect(stickersMapRef.current).toEqual({ [siblingKey]: ['second note'] });
    deps.setHistory(rows => [...rows, { id: 'repeat', type: 'quiz' }]);
    answers.repeat = { 0: 'fresh import' };
    stickersMapRef.current.repeat = ['new note'];
    h.handleDeleteHistoryItem(null, 'repeat', original);
    expect(answers.repeat[0]).toBe('fresh import');
    undo();
    undo();
    expect(live.history.map(row => answers[api.getArtifactResponseId(row)]?.[0])).toEqual(['first', 'second', 'fresh import']);
    expect(live.history.map(row => stickersMapRef.current[api.getArtifactResponseId(row)]?.[0])).toEqual(['first note', 'second note', 'new note']);
    deps.history = live.history;
    deps.studentResponses = answers;
    h.handleDeleteHistoryItem(null, 'repeat', sibling);
    deps.studentWorkActorRef.current = 'other learner';
    undo();
    expect(live.history).toHaveLength(2);
    expect(stickersMapRef.current[siblingKey]).toBeUndefined();
    deps.studentWorkActorRef.current = 'learner';
    deps.workspaceReplacementGenerationRef.current++;
    live.history = [];
    answers = {};
    stickersMapRef.current = {};
    undo();
    expect(live.history).toEqual([]);
    expect(answers).toEqual({});
    expect(stickersMapRef.current).toEqual({});
  });

  it('assigns enumerable unique ids that survive JSON, deep clone, and reorder', () => {
    const api = loadIdentityApi();
    const first = { id: 'duplicate-public-id', type: 'quiz', title: 'First' };
    const second = { id: 'duplicate-public-id', type: 'quiz', title: 'Second' };
    const normalized = api.normalizeArtifactInstanceIds([first, second]);

    expect(api.getArtifactInstanceId(normalized[0])).toMatch(/^artifact-/);
    expect(api.getArtifactInstanceId(normalized[1])).toMatch(/^artifact-/);
    expect(api.getArtifactInstanceId(normalized[0])).not.toBe(api.getArtifactInstanceId(normalized[1]));
    expect(Object.keys(normalized[0])).toContain('_artifactInstanceId');

    const roundTrip = JSON.parse(JSON.stringify(normalized));
    const before = roundTrip.map(api.getArtifactInstanceId);
    const reordered = api.normalizeArtifactInstanceIds([roundTrip[1], roundTrip[0]]);
    expect(reordered.map(api.getArtifactInstanceId)).toEqual([before[1], before[0]]);
    expect(api.sameArtifactInstance(normalized[0], structuredClone(normalized[0]))).toBe(true);
  });

  it('reuses one id for a shared generated object and remaps cloned/imported collisions', () => {
    const api = loadIdentityApi();
    const generated = { id: 'generated', type: 'math', data: { problems: [] } };
    const active = api.ensureArtifactInstanceId(generated);
    const history = api.normalizeArtifactInstanceIds([generated]);
    expect(active).toBe(generated);
    expect(history[0]).toBe(generated);
    expect(api.getArtifactInstanceId(active)).toBe(api.getArtifactInstanceId(history[0]));

    const collidingClone = structuredClone(generated);
    const withCollision = api.normalizeArtifactInstanceIds([generated, collidingClone]);
    expect(api.getArtifactInstanceId(withCollision[0])).toBe(api.getArtifactInstanceId(generated));
    expect(api.getArtifactInstanceId(withCollision[1])).not.toBe(api.getArtifactInstanceId(generated));

    const imported = api.normalizeArtifactInstanceIds([
      { id: 'a', _artifactInstanceId: 'artifact-shared-instance' },
      { id: 'b', _artifactInstanceId: 'artifact-shared-instance' },
      { id: 'c', _artifactInstanceId: 'invalid' },
    ]);
    expect(new Set(imported.map(api.getArtifactInstanceId)).size).toBe(3);
    expect(imported.every(item => /^artifact-[A-Za-z0-9_-]{8,128}$/.test(item._artifactInstanceId))).toBe(true);
  });

  it('resolves a stale clicked row against a deep-cloned, reordered latest history', () => {
    const api = loadIdentityApi();
    const [first, second] = api.normalizeArtifactInstanceIds([
      { id: 'duplicate-public-id', type: 'quiz', title: 'First' },
      { id: 'duplicate-public-id', type: 'quiz', title: 'Second' },
    ]);
    const clickedFromOldRender = second;
    const activeClone = structuredClone(second);
    const latestHistory = structuredClone([second, first]);
    const requestedId = api.getArtifactInstanceId(clickedFromOldRender);
    expect(api.sameArtifactInstance(activeClone, latestHistory[0])).toBe(true);
    const afterDelete = api.removeArtifactInstanceFromList(
      latestHistory,
      requestedId,
      clickedFromOldRender.id
    );
    expect(afterDelete.map(item => item.title)).toEqual(['First']);
  });

  it('does not delete a duplicate sibling when a stale instance is already gone', () => {
    const api = loadIdentityApi();
    const [first, staleSecond] = api.normalizeArtifactInstanceIds([
      { id: 'duplicate-public-id', type: 'quiz', title: 'First' },
      { id: 'duplicate-public-id', type: 'quiz', title: 'Second' },
    ]);
    const latestHistory = structuredClone([first]);
    const result = api.removeArtifactInstanceFromList(
      latestHistory,
      api.getArtifactInstanceId(staleSecond),
      'duplicate-public-id'
    );

    expect(result).toBe(latestHistory);
    expect(result.map(item => item.title)).toEqual(['First']);
  });

  it('clones frozen rows and ignores hostile public-id coercion', () => {
    const api = loadIdentityApi();
    const frozen = Object.freeze({ id: 'frozen', type: 'quiz', title: 'Frozen' });
    const [normalized] = api.normalizeArtifactInstanceIds([frozen]);
    expect(normalized).not.toBe(frozen);
    expect(normalized.title).toBe('Frozen');
    expect(api.getArtifactInstanceId(normalized)).toMatch(/^artifact-/);

    const hostileId = { toString: null, valueOf: null };
    expect(() => api.getArtifactPublicId({ id: hostileId })).not.toThrow();
    expect(api.getArtifactPublicId({ id: hostileId })).toBe('');
  });

  it('contains revoked rows and strips spoofed array methods without invoking them', () => {
    const api = loadIdentityApi();
    const target = { id: 'revoked', title: 'Revoked' };
    const { proxy, revoke } = Proxy.revocable(target, {});
    revoke();
    expect(() => api.ensureArtifactInstanceId(proxy)).not.toThrow();
    expect(api.ensureArtifactInstanceId(proxy)).toBeNull();

    let mapReads = 0;
    const rows = [{ id: 'safe', _artifactInstanceId: 'artifact-safe-row' }];
    Object.defineProperty(rows, 'map', {
      configurable: true,
      get() {
        mapReads += 1;
        throw new Error('own map getter must not run');
      },
    });
    const normalized = api.normalizeArtifactInstanceIds(rows);
    expect(mapReads).toBe(0);
    expect(normalized).not.toBe(rows);
    expect(normalized.map).toBe(Array.prototype.map);
    expect(api.getArtifactInstanceId(normalized[0])).toBe('artifact-safe-row');
  });

  it('rejects invalid proxy lengths and caps huge reported history arrays', () => {
    const api = loadIdentityApi();
    const invalidLength = new Proxy([], {
      get(target, property, receiver) {
        if (property === 'length') return -1;
        return Reflect.get(target, property, receiver);
      },
    });
    expect(api.normalizeArtifactInstanceIds(invalidLength)).toEqual([]);

    let indexedReads = 0;
    const hugeLength = new Proxy([], {
      get(target, property, receiver) {
        if (property === 'length') return Number.MAX_SAFE_INTEGER;
        if (typeof property === 'string' && /^\d+$/.test(property)) indexedReads += 1;
        return Reflect.get(target, property, receiver);
      },
    });
    const bounded = api.normalizeArtifactInstanceIds(hugeLength);
    expect(bounded).toHaveLength(10000);
    expect(indexedReads).toBe(10000);
  });

  it('keeps the canonical helper and normalized setters identical in all host sources', () => {
    const rootHost = read(hostPaths[0]);
    const canonicalBlock = identityBlock(rootHost);
    const extractedHandlers = read('host_handlers_source.jsx');
    const canonicalDuplicate = between(rootHost, 'const handleDuplicateResource', 'const handleDeleteHistoryItem');
    const canonicalDelete = between(rootHost, 'const handleDeleteHistoryItem', 'const handleStartEdit');
    const canonicalEdit = between(rootHost, 'const handleStartEdit', 'const handleSaveEdit');
    for (const path of hostPaths) {
      const host = read(path);
      expect(identityBlock(host), path).toBe(canonicalBlock);
      expect(between(host, 'const handleDuplicateResource', 'const handleDeleteHistoryItem'), path).toBe(canonicalDuplicate);
      expect(between(host, 'const handleDeleteHistoryItem', 'const handleStartEdit'), path).toBe(canonicalDelete);
      expect(between(host, 'const handleStartEdit', 'const handleSaveEdit'), path).toBe(canonicalEdit);
      expect(host, path).toContain('const [generatedContent, _setGeneratedContent] = useState(null)');
      expect(host, path).toContain('return ensureArtifactInstanceId(candidate)');
      expect(host, path).toContain('const [history, _setHistory] = useState([])');
      expect(host, path).toContain('return normalizeArtifactInstanceIds(candidate)');
      expect(extractedHandlers).toContain('const requestedInstanceId = __d.getArtifactInstanceId(itemRef)');
      expect(extractedHandlers).toContain('__d.removeArtifactInstanceFromList(prev, requestedInstanceId, safePublicId)');
      expect(extractedHandlers).toContain('__d.sameArtifactInstance(__d.generatedContent, deletedArtifact)');
      expect(host, path).toContain('_alloArtifactMatchesInstanceId(item, itemInstanceId)');
      expect(extractedHandlers).toContain("__d.addToast(__d.t('errors.invalid_resource') || 'This resource could not be duplicated.'");
    }
  });

  it('uses instance identity for HistoryPanel current, edit, move, reorder, and React keys', () => {
    const source = read('view_history_panel_source.jsx');
    expect(source).toContain('key={itemInstanceId}');
    expect(source).toContain('generatedArtifactInstanceId === persistedItemInstanceId');
    expect(source).toContain('editingId === itemInstanceId');
    expect(source).toContain('movingItemId === itemInstanceId');
    expect(source).toContain('selectMoveUnit(itemInstanceId');
    expect(source).toContain('handleMoveToUnit(itemId, unitId)');
    expect(source).toContain('handleDragStart(e, itemInstanceId)');
    expect(source).toContain('handleDragEnter(e, itemInstanceId)');
    expect(source).toContain("moveItem(e, itemInstanceId, 'up', getHistoryRowInstanceId(filteredHistory[idx - 1]))");
    expect(source).not.toContain('key={item.id}');
    expect(source).not.toContain('generatedContent && generatedContent.id === item.id');
  });

  it('normalizes project history before restoring the active clone and bounds malformed row fields', () => {
    const misc = read('misc_handlers_source.jsx');
    const panel = read('view_history_panel_source.jsx');
    expect(misc).toContain("const hydratedHistory = typeof normalizeArtifactInstanceIds === 'function'");
    expect(misc.indexOf('normalizeArtifactInstanceIds(hydrated)')).toBeLessThan(misc.indexOf('setGeneratedContent({ ...lastItem })'));
    expect(panel).toContain('const getSafeRowText = (value, fallback');
    expect(panel).toContain('const getSafeRowDate = (value) =>');
    expect(panel).toContain('const getSafeArraySnapshot = (value, max = 10000) =>');
    expect(panel).toContain("const itemDate = getSafeRowDate(getSafeArtifactField(item, 'timestamp'))");
    expect(panel).not.toContain('String(item.title || getDefaultTitle(item.type))');
    expect(panel).not.toContain('new Date(item.timestamp)');
    expect(panel).not.toContain('handleDeleteHistoryItem(e, item.id, item)');
  });
});
