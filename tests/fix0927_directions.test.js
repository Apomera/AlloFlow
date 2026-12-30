// Assignment Directions fixes (2026-09-27): the view's own i18n keys, goals whose resource is
// not in the pack, packaging a subset with its directions' resources, the delete notice, the
// student's choice kept with goal progress and reported, and translated choice-board defaults.
// DIRECTIONS_FIX_ROOT points every product read at saved copies (mutation checks).
import { afterEach, describe, expect, it, vi } from 'vitest';
// Host files are read through the helper so handlers moved to host_handlers_source.jsx
// (wave 6, 2026-11-16) are found where they used to be.
import { readFileSync } from './helpers/host_source.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const ROOT = process.env.DIRECTIONS_FIX_ROOT || process.cwd();
const read = file => readFileSync(resolve(ROOT, file), 'utf8');
const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { renderToStaticMarkup } = require(resolve('desktop/web-app/node_modules/react-dom/server'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act, Simulate } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));

const host = read('AlloFlowANTI.txt');
const STRINGS = JSON.parse(read('ui_strings.js'));
const PUBLIC_STRINGS = JSON.parse(readFileSync(resolve('desktop/web-app/public/ui_strings.js'), 'utf8'));
// Same lookup rules as the app's t(): a miss is undefined, {name} params are filled in.
const makeT = strings => (key, params) => {
  let value = String(key).split('.').reduce((node, part) => node && node[part], strings);
  if (typeof value !== 'string' || !value) return undefined;
  for (const name of Object.keys(params || {})) value = value.replace('{' + name + '}', params[name]);
  return value;
};
const t = makeT(STRINGS);
const helperSlice = sliceBetween(host, 'function _alloNormalizeDirectionsData(', 'let globalAudioCtx');
const { normalize, evaluate, boardEvidence } = new Function(helperSlice + ';return { normalize: _alloNormalizeDirectionsData, evaluate: _alloEvaluateObjectives, boardEvidence: _alloBoardEvidence };')();
const adapterSlice = sliceBetween(host, 'function _alloBuildDirectionsResultAdapter(', 'let globalMuteEnabled');
const adapter = new Function('_alloStudentSafeResources', 'sanitizeHtml', helperSlice + adapterSlice + ';return _alloBuildDirectionsResultAdapter;')(items => items.filter(item => item && item.type !== 'lesson-plan'), text => text);
const identity = new Function('window', sliceBetween(host, '// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY') + ';return window.AlloArtifactIdentity;')({});
const checklists = new Function('getArtifactResponseId', '_alloNormalizeDirectionsData',
  sliceBetween(host, 'function _alloDirectionChecklists(', 'function _alloBuildDirectionsResultAdapter(') + ';return _alloDirectionChecklists;')(identity.getArtifactResponseId, normalize);
const ctx = { window: { React, AlloModules: {}, sanitizeHtml: text => text } };
vm.runInNewContext(read('view_directions_result_module.js'), ctx);
vm.runInNewContext(read('view_directions_composer_module.js'), ctx);
const View = ctx.window.AlloModules.DirectionsResult.DirectionsResultView;
const Composer = ctx.window.AlloModules.DirectionsComposer.DirectionsComposerView;
const textOf = element => new DOMParser().parseFromString(renderToStaticMarkup(element), 'text/html').body.textContent;
const directions = (data, id = 'dir-1') => ({ id, type: 'directions', title: 'Homework', data });
const board = { enabled: true, title: 'Pick', prompt: 'Pick one.', choices: [{ resourceRef: 'res-a', label: 'Glossary' }, { resourceRef: 'res-b', label: 'Quiz' }] };
const pack = () => [
  directions({ body: 'Do it.', objectives: [{ id: 'g1', kind: 'visited', label: 'Open the notes', resourceRef: 'res-c' }], choiceBoard: board }),
  { id: 'res-a', type: 'glossary', title: 'Glossary' }, { id: 'res-b', type: 'quiz', title: 'Quiz' },
  { id: 'res-c', type: 'note-taking', title: 'Notes' }, { id: 'res-d', type: 'faq', title: 'Unrelated' },
];

describe('lesson plans and directions have distinct labels', () => {
  it('uses plain, distinct feature names in both deployed string sets', () => {
    for (const strings of [STRINGS, PUBLIC_STRINGS]) {
      expect(strings.lesson_plan.title).toBe('Lesson Plan');
      expect(strings.lesson_plan.header_title).toBe('Lesson Plan');
      expect(strings.directions.title).toBe('Lesson Directions');
    }
  });

  it.each(['UDL Lesson Plan', 'Lesson Plan', 'Assignment Directions'])('displays legacy inherited title %s as Lesson Directions', title => {
    const model = adapter({ item: { ...directions('Read the resource.'), title }, t });
    expect(model.viewProps.title).toBe('Lesson Directions');
  });

  it('preserves a custom directions title', () => {
    const model = adapter({ item: directions('Read the resource.'), t });
    expect(model.viewProps.title).toBe('Homework');
  });

  it.each(['', 'Friday fieldwork'])('drafts directions with its own default while preserving an entered title: %s', async title => {
    const source = read('host_handlers_source.jsx');
    const from = source.indexOf('const deriveDirectionsDraft =');
    const to = source.indexOf('const sendPackHome =', from);
    let draft = { title };
    const deps = {
      directionsDeriving: false, setDirectionsDeriving: vi.fn(),
      history: [{ id: 'plan', type: 'lesson-plan', title: 'UDL Lesson Plan', data: { objectives: ['Observe'] } }],
      _alloStudentSafeResources: () => [], callGemini: vi.fn().mockResolvedValue('1. Observe the materials.'),
      setMbDirectionsDraft: update => { draft = update(draft); }, t, addToast: vi.fn(), warnLog: vi.fn(),
    };
    // cf1747d6d6: the draft scopes candidates through _scopePackCandidates; slice it in.
    const scopeFrom = source.indexOf('const _scopePackCandidates = ');
    const scopeTo = source.indexOf('const shareFullPackToMailbox =', scopeFrom);
    expect(scopeFrom).toBeGreaterThan(-1);
    expect(scopeTo).toBeGreaterThan(scopeFrom);
    const derive = new Function('__d', source.slice(scopeFrom, scopeTo) + source.slice(from, to) + ';return deriveDirectionsDraft;')(deps);
    await derive();
    expect(draft.title).toBe(title || 'Lesson Directions');
    expect(draft.body).toBe('1. Observe the materials.');
    expect(draft.derivedFrom).toBe('plan');
  });
});

describe('directions i18n: the view has its own keys', () => {
  it('shows "Your goals" and the checkbox instructions, never the command palette strings', () => {
    const text = textOf(React.createElement(View, { t, title: 'Homework', bodyHtml: '',
      goalViews: [{ id: 'g1', label: 'Read', kind: 'manual', done: true }, { id: 'g2', label: 'Write', kind: 'manual', done: false }] }));
    expect(text).toContain('Your goals · 1/2');
    expect(text).not.toContain('Check assignment progress');
    expect(text).not.toContain('Hear how many assignment goals');
    expect(text).toContain(String(STRINGS.directions.goals_manual_note));
    expect(text).not.toContain('earn XP');
    expect(t('directions.your_goals')).toBe('Check assignment progress');
  });
  it('explains how the available goals are checked and ignores missing activities', () => {
    const manual = { id: 'read', label: 'Read aloud', kind: 'manual' };
    const activity = { id: 'visit', label: 'Open the quiz', kind: 'visited' };
    const missing = { ...activity, id: 'gone', missing: true };
    const render = goalViews => textOf(React.createElement(View, { t, title: 'Homework', bodyHtml: '', goalViews }));
    const { goals_manual_note, goals_automatic_note, goals_device_note } = STRINGS.directions;
    for (const [goals, note] of [
      [[manual, missing], goals_manual_note], [[activity], goals_automatic_note],
      [[manual, activity], goals_device_note], [[missing], null],
    ]) {
      const text = render(goals);
      for (const label of [goals_manual_note, goals_automatic_note, goals_device_note]) {
        expect(text.includes(label), label).toBe(note === label);
      }
    }
  });
  it('registers every key the result view asks for, and every quest-map station type, in both string files', () => {
    const viewSource = read('view_directions_result_source.jsx');
    const alias = Object.fromEntries([...viewSource.matchAll(/(\w+): '(directions\.[a-z_]+)'/g)].map(match => [match[1], match[2]]));
    const keys = new Set([...viewSource.matchAll(/text\('([\w.]+)'/g)].map(match => alias[match[1]] || match[1]));
    expect(keys.size).toBeGreaterThan(25);
    for (const key of keys) {
      expect(t(key), key).toBeTruthy();
      expect(makeT(PUBLIC_STRINGS)(key), key).toBe(t(key));
      expect(t(key), key).not.toMatch(/[–—]/);
    }
    const registry = sliceBetween(host, 'const _ALLO_STATION_STYLES = {', 'const _ALLO_STATION_FALLBACK');
    const stations = [...registry.matchAll(/^ +'([\w-]+)': +\{[^\n]*label: '([^']+)'/gm)];
    expect(stations.length).toBeGreaterThan(25);
    for (const [, type, label] of stations) expect(t('directions.station_' + type.replace(/-/g, '_')), type).toBe(label);
  });
  it('the HTML export heads the goal list "Your goals"', () => {
    const doc = read('doc_pipeline_source.jsx');
    const shared = readFileSync(resolve('directions_markdown_source.js'), 'utf8').trim();
    const start = indexOfOrThrow(doc, 'const generateResourceHTML =');
    const generate = new Function('exportConfig', 'isRtlLang', 'leveledTextLanguage', 'getDefaultTitle', 't', shared + 'const _hostLabelT = (key, params) => t(key, params); const _exportLabelT = () => _hostLabelT;' + doc.slice(start, indexOfOrThrow(doc, '\n  };', { from: start }) + 6) + ';return generateResourceHTML;')({}, () => false, 'English', () => 'Assignment Directions', t);
    const html = generate(directions({ body: 'Read.', objectives: [{ id: 'g', kind: 'manual', label: 'Read it' }] }), false);
    expect(html).toContain('<h3>Your goals</h3>');
  });
});

describe('directions whose resources are not in the pack', () => {
  it('marks a goal whose resource is missing and leaves it out of the count', () => {
    const model = adapter({ item: directions({ body: 'x', objectives: [
      { id: 'g1', kind: 'visited', label: 'Open the glossary', resourceRef: 'gone' },
      { id: 'g2', kind: 'visited', label: 'Open the quiz', resourceRef: 'quiz-1' }] }),
    history: [{ id: 'quiz-1', type: 'quiz', title: 'Quiz' }], progress: {}, signals: { visited: { 'quiz-1': true } }, parseMarkdownToHTML: text => text, t });
    expect(model.viewProps.goalViews.map(goal => goal.missing)).toEqual([true, false]);
    const text = textOf(React.createElement(View, model.viewProps));
    expect(text).toContain('Not in this pack');
    expect(text).toContain('Your goals · 1/1');
  });
  it('packaging just the directions brings the resources its goals and choice cards use', () => {
    const source = sliceBetween(host, '  const resolveAssignmentResources = useCallback(', '  // Shared packet builder');
    const resolver = new Function('useCallback', 'history', 'generatedContent', '_alloStudentSafeResources', 'window', '_alloNormalizeDirectionsData', source + '\nreturn resolveAssignmentResources;')(
      fn => fn, pack(), null, items => items.filter(item => item && item.type !== 'lesson-plan'), { AlloModules: {} }, normalize);
    const ids = resolver(['dir-1']).map(item => item.id);
    expect(ids[0]).toBe('dir-1');
    expect(ids.slice(1).sort()).toEqual(['res-a', 'res-b', 'res-c']);
    expect(resolver(['dir-1', 'res-b']).map(item => item.id).filter(id => id === 'res-b')).toHaveLength(1);
    expect(resolver(['res-d']).map(item => item.id)).toEqual(['res-d']);
  });
  it('deleting a resource that directions use shows a notice and still deletes it', () => {
    const handlers = read('host_handlers_source.jsx');
    const toasts = [];
    const d = { history: pack(), generatedContent: null, t, addToast: (message, kind, options) => toasts.push([message, kind, options]), _alloNormalizeDirectionsData: normalize,
      _alloSafeArtifactPublicIdValue: value => value == null ? '' : String(value), getArtifactInstanceId: () => '',
      findArtifactInstanceIndex: (list, instance, id) => list.findIndex(item => item && String(item.id) === id), _alloSafeArtifactField: (item, field) => item ? item[field] : undefined,
      getMathResourceStateKey: item => item ? item.id : '', sameArtifactInstance: (a, b) => a === b, getArtifactPublicId: item => item && item.id,
      clearMathResourceState: () => {}, getMathStoredProblemKeys: () => [], setHistory: update => { d.history = update(d.history); },
      removeArtifactInstanceFromList: list => list, _alloArtifactListLength: list => list.length };
    const { handleDeleteHistoryItem: remove } = new Function(handlers + '\nreturn createHostHandlers;')()(d);
    const before = d.history.map(item => item.id);
    remove(null, 'res-b');
    expect(d.history.map(item => item.id)).not.toContain('res-b');
    const warnings = () => toasts.filter(row => row[1] === 'warning').map(row => [row[0], row[1]]);
    expect(warnings()).toEqual([['Heads up: Homework still uses this resource for a goal or activity choice. Edit the directions to update them.', 'warning']]);
    // 2026-11-18: every delete also offers Undo, which puts the resource back where it was, once.
    const undo = toasts.find(row => row[2] && row[2].action);
    expect(undo[2].action.label).toBeTruthy();
    undo[2].action.onClick();
    expect(d.history.map(item => item.id)).toEqual(before);
    undo[2].action.onClick();
    expect(d.history.map(item => item.id)).toEqual(before);
    remove(null, 'res-d');
    expect(warnings()).toHaveLength(1);
  });
});

describe("the student's choice is kept and reported", () => {
  it('deletes, reminds and restores by the actual assignment even after another copy is imported', () => {
    const data = { body: 'Follow the plan', softGate: true, objectives: [{ id: 'plan', kind: 'manual', label: 'I read it' }] };
    const live = { history: identity.normalizeArtifactInstanceIds([directions(data), directions(data)]) };
    const [first, second] = live.history.map(identity.getArtifactResponseId);
    const original = { [first]: { manual: { plan: false } }, [second]: { manual: { plan: true } } };
    let undo;
    const deps = { ...identity, history: live.history, directionsProgress: original, t,
      _resourceMutationStateRef: { current: live }, _alloNormalizeDirectionsData: normalize,
      _alloSafeArtifactPublicIdValue: value => String(value ?? ''), _alloSafeArtifactField: (item, key) => item?.[key],
      clearMathResourceState() {}, getMathStoredProblemKeys: () => [],
      addToast: (_text, _kind, options) => { undo = options?.action?.onClick; },
      setDirectionsProgress: update => { deps.directionsProgress = update(deps.directionsProgress); },
      setHistory: update => { live.history = identity.normalizeArtifactInstanceIds(update(live.history), live.history); } };
    const create = new Function(read('host_handlers_source.jsx') + '\nreturn createHostHandlers;')();
    create(deps).handleDeleteHistoryItem(null, first, live.history[0]);
    expect(deps.directionsProgress).toEqual({ [second]: original[second] });
    deps.setHistory(rows => [...rows, directions(data)]);
    deps.directionsProgress[first] = { choice: 'new' };
    const gate = sliceBetween(read('misc_handlers_source.jsx'), '    // Phase 2 SOFT gate', '    if (!isWide) {');
    const remind = new Function('deps', 'history', 'directionsProgress', 'addToast', '_alloEvaluateObjectives', `
      const { t, _alloNormalizeDirectionsData } = deps;
      const isTeacherMode = false, options = {}, item = { id: 'quiz', type: 'quiz' };
      const _softGateNudgedRef = { current: new Set() }, _alloObjectiveSignals = {}, _miscIsBlockedKey = () => false;
      ${gate}`);
    const toast = vi.fn();
    remind(deps, live.history, deps.directionsProgress, toast, evaluate);
    expect(toast).not.toHaveBeenCalled();
    remind(deps, live.history, {}, toast, evaluate);
    expect(toast).toHaveBeenCalledOnce();
    undo();
    expect(live.history.map(row => deps.directionsProgress[identity.getArtifactResponseId(row)])).toEqual([
      original[first], original[second], { choice: 'new' }
    ]);
  });

  it('keeps numeric goal IDs on a round trip and skips malformed checkmarks', () => {
    const row = directions({ body: 'Follow the plan', objectives: [0, 1, 2].map(id => ({ id, kind: 'manual', label: 'Step ' + id })) });
    const saved = { [row.id]: { manual: { 0: true, 1: true, 2: 'yes' } } };
    const progress = checklists([row], saved);
    expect(progress).toEqual({ [row.id]: { manual: { 0: true, 1: true } } });
    const model = adapter({ item: row, progress, history: [row], signals: {}, t });
    expect(model.viewProps.goalViews.map(item => item.done)).toEqual([true, true, false]);
    expect(checklists([row], { [row.id]: { manual: [true, true] } })).toEqual({});
    expect(checklists([row], { [row.id]: { manual: Object.create({ 1: true }) } })).toEqual({});
  });

  it('separates checkmarks and activity selections, excluding unrelated goals, device history and delivery details', () => {
    const data = { body: 'Pick a task', objectives: [
      { id: 'check', kind: 'manual', label: 'I checked' },
      { id: 'signal', kind: 'visited', label: 'I opened the quiz', resourceRef: 'res-b' }
    ], choiceBoard: board };
    const rows = identity.normalizeArtifactInstanceIds([directions(data), directions(data), ...pack().slice(1)]);
    const [first, second] = rows.map(identity.getArtifactResponseId);
    const progress = { [first]: { manual: { check: true, signal: true, old: true }, choice: 'res-b', startedAt: 'private', evidenceSent: { code: 'class' } },
      [second]: { manual: { check: false }, choice: 'res-a', xpBaseline: 95 }, orphan: { choice: 'res-b' }, _visited: { 'res-a': true } };
    expect(checklists(rows, progress)).toEqual({ [first]: { manual: { check: true }, choice: 'res-b' }, [second]: { choice: 'res-a' } });
    expect(checklists(rows.slice(0, 2), progress)).toEqual({ [first]: { manual: { check: true } } });
    expect(checklists(rows, null)).toEqual({});
    for (const [index, row] of rows.slice(0, 2).entries()) {
      const model = adapter({ item: row, progressId: identity.getArtifactResponseId(row), progress, history: rows, signals: {}, t });
      expect(model.viewProps.goalViews[0].done).toBe(index === 0);
    }
    expect(progress[first].manual).toEqual({ check: true, signal: true, old: true });
  });

  const reportSource = sliceBetween(host, '  // Phase 2 return path (student side)', '  const mbChunkStoreRef = useRef(null);');
  async function report(item, prog) {
    const id = identity.getArtifactResponseId(item);
    const sent = []; let pending; let progress = { [id]: prog };
    new Function('_alloBoardEvidence', 'getArtifactResponseId', 'useEffect', 'mbStudent', 'isTeacherMode', 'history', 'homeworkShelf', 'directionsProgress', '_alloNormalizeDirectionsData', '_alloEvaluateObjectives',
      '_alloObjectiveSignals', 'mbNicknameRef', 'globalPoints', 'mbRtcRef', '_alloMailboxCallWithRetry', 'setDirectionsProgress', 'warnLog', 'setTimeout', 'clearTimeout', 'gameCompletions', reportSource)(
      boardEvidence, identity.getArtifactResponseId, fn => fn(), { code: 'C1', uid: 'u1' }, false, [item], null, progress, normalize, evaluate, {}, { current: 'Ada' }, 0,
      { current: { dc: { readyState: 'open', send: text => sent.push(JSON.parse(text)) } } }, async () => {}, update => { progress = update(progress); }, () => {}, fn => { pending = fn(); return 1; }, () => {}, {});
    await pending;
    return { sent, progress: progress[id] };
  }
  it('uses the second directions page’s own report and receipt', async () => {
    const data = { body: 'Pick one.', choiceBoard: board };
    const [, second] = identity.normalizeArtifactInstanceIds([directions(data), directions(data)]);
    const result = await report(second, { startedAt: '2026-11-30T10:00:00Z', choice: 'res-a' });
    expect(result.sent[0].directionsId).toBe(identity.getArtifactResponseId(second));
    expect(result.sent[0].directionsId).not.toBe(second.id);
    expect(result.progress.evidenceSent.choice).toBe('res-a');
    expect((await report(second, result.progress)).sent).toHaveLength(0);
  });
  it('reports the chosen activity, also for directions that have no goals', async () => {
    const item = directions({ body: 'Pick one.', choiceBoard: board });
    const first = await report(item, { startedAt: '2026-09-27T10:00:00Z', choice: 'res-b' });
    expect(first.sent).toHaveLength(1);
    expect(first.sent[0]).toMatchObject({ kind: 'hw-evidence', directionsId: 'dir-1', total: 0, choice: { resourceId: 'res-b', label: 'Quiz' } });
    expect((await report(item, first.progress)).sent).toHaveLength(0);
    expect((await report(item, { ...first.progress, choice: 'res-a' })).sent[0].choice).toEqual({ resourceId: 'res-a', label: 'Glossary' });
  });
  it('reports grouped access and explicit explanations, including changes with the same count', async () => {
    const item = directions({ body: 'Pick one.', choiceBoard: { ...board, rule: 'one' } });
    const start = { startedAt: '2026-09-27T10:00:00Z', paperChoices: ['res-b'], boardResponse: { mode: 'written', answer: 'Unsent', shared: false } };
    const first = await report(item, start);
    expect(first.sent[0]).toMatchObject({ total: 2, doneCount: 1, boardEvidence: { observed: [], paper: ['Quiz'] } });
    expect(JSON.stringify(first.sent)).not.toContain('Unsent');
    const second = await report(item, { ...first.progress, boardResponse: { mode: 'written', answer: 'I made equal parts.', shared: true } });
    expect(second.sent[0].boardEvidence.response).toEqual({ mode: 'written', answer: 'I made equal parts.' });
    expect(second.sent[0].doneCount).toBe(2);
    expect(second.sent[0].objectives.every(o => !o.confirmed)).toBe(true);
    const changed = await report(item, { ...second.progress, boardResponse: { mode: 'visual', answer: 'Private', shared: true } });
    expect(changed.sent[0].boardEvidence.response).toEqual({ mode: 'visual', answer: '' });
    expect((await report(item, changed.progress)).sent).toHaveLength(0);
  });
  it('the teacher side keeps the reported choice', () => {
    const live = read('mailbox_live_module.js');
    const source = sliceBetween(live, 'const applyHwEvidence = (v) => {', 'const answerRtcOffer = async');
    let state = {};
    new Function('setMbHwEvidence', 'cancelled', source + ';return applyHwEvidence;')(update => { state = update(state); }, false)(
      { kind: 'hw-evidence', uid: 'u1', directionsId: 'dir-1', doneCount: 0, total: 0, objectives: [], choice: { resourceId: 'res-b', label: 'Quiz' } });
    expect(state['u1|dir-1'].choice).toEqual({ resourceId: 'res-b', label: 'Quiz' });
  });
  it('the selection lives in the persisted goal progress, and the return banner is translated', () => {
    expect(host).not.toContain('directionsChoiceSelection');
    expect(host).toContain("selectedChoiceRef: directionsProgress[activeResponseId]?.choice || ''");
    expect(host).toContain('setDirectionsProgress(previous => ({ ...previous, [activeResponseId]: { ...(previous[activeResponseId] || {}), choice: resourceId } }));');
    expect(host).toContain("try { storageDB.set('allo_directions_progress_v1', deviceDirectionsProgress); } catch (_) {}");
    expect(host).toContain('toggleManualObjective(activeResponseId, goalId)');
    expect(host).toContain('progressId: activeResponseId');
    expect(host).toContain("{t('directions.you_chose', { label: directionsChoiceOrigin.label }) || ('You chose ' + directionsChoiceOrigin.label + '.')}");
    expect(host).toContain(">{t('directions.back_to_directions') || 'Back to directions'}</button>");
    expect(t('directions.you_chose', { label: 'Quiz' })).toBe('You chose Quiz.');
    expect(t('directions.back_to_directions')).toBe('Back to directions');
  });
});

describe('choice-board defaults are seeded in the teacher language', () => {
  let root, node;
  afterEach(() => { if (root) act(() => root.unmount()); node?.remove(); root = node = null; });
  it('turning the board on stores the translated title and prompt', () => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    let draft = { title: 'Tarea', body: 'Lee.', objectives: [] };
    const spanish = { 'directions.choice_board_title': 'Elige una actividad', 'directions.choice_board_prompt': 'Elige una actividad para empezar.' };
    const Icon = () => React.createElement('span', { 'aria-hidden': true });
    const props = { ArrowRight: Icon, ClipboardList: Icon, Sparkles: Icon, X: Icon, _alloDirectionsGoalResources: [], _alloGoalOptionsForResource: () => [],
      _alloStationStyle: () => ({}), _mbDirectionsChoiceDraftChoices: [], _mbDirectionsChoicePreviewItems: [], _mbDirectionsChoiceReady: false,
      _mbDirectionsChoiceStaleCount: 0, addDirectionsToPack: vi.fn(), deriveDirectionsDraft: vi.fn(), directionsDeriving: false, generateUUID: () => 'id',
      mbDirectionsDraft: draft, setMbDirectionsDraft: update => { draft = update(draft); }, setShowDirectionsChoicePreview: vi.fn(),
      setShowDirectionsComposer: vi.fn(), showDirectionsChoicePreview: false, t: key => spanish[key] };
    node = document.createElement('div'); document.body.appendChild(node); root = createRoot(node);
    act(() => root.render(React.createElement(Composer, props)));
    act(() => Simulate.change(node.querySelector('input[aria-label="Offer an activity choice board"]'), { target: { checked: true } }));
    expect(draft.choiceBoard).toMatchObject({ enabled: true, title: 'Elige una actividad', prompt: 'Elige una actividad para empezar.' });
  });
});
