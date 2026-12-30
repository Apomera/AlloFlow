// Exercise the built student/composer modules with the real host projections.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

const read = file => readFileSync(resolve(process.env.DIRECTIONS_FIX_ROOT || process.cwd(), file), 'utf8');
const host = read('AlloFlowANTI.txt');
const slice = (s, a, b) => {
  const start = s.indexOf(a), end = s.indexOf(b, start + a.length);
  if (start < 0 || end < 0) throw new Error('Missing production seam ' + a);
  return s.slice(start, end);
};
const fns = new Function('_alloStudentSafeResources', 'sanitizeHtml', 'getArtifactResponseId',
  slice(host, 'function _alloNormalizeDirectionsData(', 'let globalAudioCtx') +
  slice(host, 'function _alloDirectionChecklists(', 'let globalMuteEnabled') +
  ';return { norm: _alloNormalizeDirectionsData, evaluate: _alloEvaluateObjectives, trial: _alloPreviewChoiceBoard,' +
  ' update: _alloUpdateBoardProgress, checklists: _alloDirectionChecklists, evidence: _alloBoardEvidence, prepare: _alloBuildDirectionsResultAdapter }'
)(rows => rows.filter(r => r.type !== 'lesson-plan'), s => s, item => item.id);
const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act, Simulate } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const ctx = { window: { React, AlloModules: {}, sanitizeHtml: s => s }, console: { log() {} }, document, setTimeout, clearTimeout };
ctx.window.addEventListener = () => {};
ctx.window.removeEventListener = () => {};
vm.runInNewContext(read('view_directions_result_module.js'), ctx);
vm.runInNewContext(read('view_directions_composer_module.js'), ctx);
const { DirectionsComposer, DirectionsResult } = ctx.window.AlloModules;
const cards = ['a','b','c'].map((resourceRef, i) => ({ resourceRef, label: ['Picture','Example','Read'][i], description: 'Option ' + i }));
const resources = cards.map(c => ({ id: c.resourceRef, type: 'simplified', title: c.label }));
const draft = (rule, requiredCount = 2) => ({
  title: 'Fractions', body: 'Explain your choice.', softGate: true,
  choiceBoard: { enabled: true, rule, requiredCount, choices: cards, title: 'Explore', prompt: 'Choose a path.', explanation: 'How do you know?' },
  objectives: cards.map(c => ({ id: 'visit-' + c.resourceRef, kind: 'visited', resourceRef: c.resourceRef, label: 'Open ' + c.label })),
});
const model = (d, p = {}, history = resources) => fns.prepare({ item: { id: 'dir', type: 'directions', data: d },
  progress: { dir: p }, history, signals: { visited: { a: true, b: true, c: true } } });
const save = (d, available = resources) => {
  const handlers = read('host_handlers_source.jsx');
  let saved = [], after = d;
  const deps = { mbDirectionsDraft: d, t: () => '', _alloDirectionsGoalResources: available, _alloNormalizeDirectionsData: fns.norm,
    addToast: vi.fn(), generateUUID: () => 'new', setHistory: next => { saved = next(saved); },
    setMbDirectionsDraft: next => { after = next; }, setShowDirectionsComposer: vi.fn() };
  new Function('__d', slice(handlers, 'const addDirectionsToPack =', 'const deriveDirectionsDraft =') + ';addDirectionsToPack();')(deps);
  return { saved, after, notice: deps.addToast.mock.calls[0]?.[0] };
};

describe('assignment-scoped activity paths', () => {
  it('uses the selected activity count when the teacher clears the instructions', () => {
    const d = draft('count');
    d.choiceBoard.prompt = '   ';
    expect(fns.norm(d).choiceBoard.prompt).toBe('Choose any 2 activities');
    d.choiceBoard.rule = 'all';
    expect(fns.norm(d).choiceBoard.prompt).toBe('Complete all activities');
  });

  it.each([['one', 1], ['count', 2], ['all', 3]])('counts each %s rule once and independently requires an explanation', (rule, needed) => {
    const data = fns.norm(draft(rule));
    expect(data.objectives).toHaveLength(2);
    expect(fns.norm(data)).toEqual(data);
    expect(data.objectives[0].required).toBe(needed);
    const board = model(data).viewProps.choiceBoardView;
    let p = {};
    for (const [i, id] of ['a','b','c','a'].entries()) {
      p = fns.update(p, 'dir', board, { type: 'open', id });
      const trial = fns.trial(data, p.dir, resources);
      const adapter = model(data, p.dir).viewProps;
      expect(trial.done).toBe(i + 1 >= needed ? 1 : 0);
      expect(trial.total).toBe(2);
      expect(adapter.goalViews.map(g => g.done)).toEqual(trial.goals.map(g => g.done));
      expect(adapter.choiceBoardView.accessProgress).toBe(Math.min(needed, i+1) + '/' + needed);
      expect(trial.goals[0].observed).toHaveLength(Math.min(3, i + 1));
    }
    p = fns.update(p, 'dir', board, { type: 'share', mode: 'spoken' });
    expect(fns.trial(data, p.dir, resources)).toMatchObject({ done: 2, total: 2 });
    expect(fns.trial(data, p.dir, resources).goals.map(g => g.confirmed)).toEqual([true, false]);
    expect(model(data).viewProps.goalViews[0].done).toBe(false);
  });

  it('preserves legacy visits and never infers a rule from the language of the prompt', () => {
    const legacy = draft(undefined); legacy.choiceBoard.prompt = 'Pick just one.';
    expect(model(legacy).viewProps.goalViews.map(g => g.done)).toEqual([true,true,true]);
    expect(model(draft('one')).viewProps.goalViews.map(g => g.done)).toEqual([false,false]);
    const extra = draft('one');
    extra.objectives.push({ id: 'independent', kind: 'manual', label: 'Share with your partner' });
    expect(fns.trial(extra, { paperChoices: ['a'] }, resources)).toMatchObject({ done: 1, total: 3 });
  });

  it('counts a mixed path without double credit and records the provenance of each goal', () => {
    const data = fns.norm(draft('count'));
    const trial = p => fns.trial(data, p, resources);
    const p = { choiceAccess: ['a','a'], paperChoices: ['a','c','private'], boardResponse: { mode: 'written', answer: 'Not shared', shared: false } };
    expect(trial({ ...p, paperChoices: ['a'] }).done).toBe(0);
    expect(trial(p)).toMatchObject({ done: 1, total: 2 });
    const ev = fns.evidence(data, trial(p).goals);
    expect(ev).toMatchObject({ observed: ['Picture'], paper: ['Picture','Read'], progress: '2/2' });
    expect(ev).not.toHaveProperty('response');
    expect(trial(p).goals[0].confirmed).toBe(false);
    expect(fns.update({}, 'dir', model(data).viewProps.choiceBoardView, { type: 'open', id: 'private' })).toEqual({});
    expect(fns.update({}, 'dir', model(data).viewProps.choiceBoardView, { type: 'share', mode: 'written', answer: ' ' })).toEqual({});
  });

  it('credits only accepted activity opens and keeps required travel free of unrelated reminders', () => {
    const data = draft('count');
    const adapter = model(data), boardView = adapter.viewProps.choiceBoardView;
    const restore = slice(host, '  const handleRestoreView = (item, options = {}) => {', '  // BEGIN LEARNING_WEB_RESOURCE_OPEN_BRIDGE');
    const open = slice(host, '                    const openDirectionResource = ', '                    return <DirectionsResultView');
    const reminder = slice(read('misc_handlers_source.jsx'), '    // Phase 2 SOFT gate', '    if (!isWide) {');
    const notify = vi.fn(), setOrigin = vi.fn(), setVisit = vi.fn();
    const makeRun = new Function('fns', 'adapter', 'boardView', 'addToast', 'setDirectionsChoiceOrigin', 'resources', 'data', 'setLessonVisit', `
      let progress = {}, accepts = false;
      const allowStudy = typeof setLessonVisit === 'function', studyScope = 'test', getArtifactInstanceId = item => item._artifactInstanceId;
      const activeResponseId = 'dir', getArtifactResponseId = row => row.id;
      const setDirectionsProgress = fn => { progress = fn(progress); };
      const updateBoard = action => setDirectionsProgress(p => fns.update(p, 'dir', boardView, action));
      const supportDraftSessionRef = {}, pendingQrAssignmentOpenGenerationRef = { current: 0 };
      const setPendingQrAssignmentResource = () => {}, lessonMapMode = false;
      const _alloMiscHandlersDeps = () => ({ getArtifactResponseId });
      const _softGateNudgedRef = { current: new Set() };
      const history = [{ id:'dir', type:'directions', data }, ...resources];
      const generatedContent = history[0];
      const _alloNormalizeDirectionsData = fns.norm, _alloEvaluateObjectives = fns.evaluate;
      const _alloObjectiveSignals = { choiceResourceIds: resources.map(row => row.id) };
      const t = (key, counts) => counts.done + '/' + counts.total;
      const window = { AlloModules: { MiscHandlers: { handleRestoreView(item, options, deps) {
        if (!accepts) return false;
        const isTeacherMode = false, directionsProgress = progress, _miscIsBlockedKey = () => false;
        ${reminder}
      } } } };
      ${restore}
      ${open}
      return (item, selected, ok = true) => {
        accepts = ok;
        openDirectionResource(item, selected);
        return progress;
      };
    `);
    const run = makeRun(fns, adapter, boardView, notify, setOrigin, resources, data, setVisit);
    expect(run(resources[0], true, false)).toEqual({});
    expect(setOrigin).not.toHaveBeenCalled();
    expect(setVisit).not.toHaveBeenCalled();
    expect(run(resources[0], true).dir).toMatchObject({ choice: 'a', choiceAccess: ['a'] });
    expect(setVisit).toHaveBeenCalledWith({scope:'test', destination:'a', guide:JSON.stringify(['directions','dir'])});
    expect(run(resources[1], false).dir).toMatchObject({ choice: 'a', choiceAccess: ['a','b'] });
    expect(setOrigin).toHaveBeenLastCalledWith({ directionId: 'dir', resourceId: 'b', label: 'Example' });
    expect(notify).not.toHaveBeenCalled();
    for (let i = 0; i < 2; i++) run({ id: 'extra', type: 'quiz' }, false);
    expect(notify).toHaveBeenCalledOnce();
    expect(notify).toHaveBeenCalledWith('1/2', 'info');

    // The bundled lesson has an earlier reading and a later game goal.
    // Both are deliberate map launches, neither is a choice-board action.
    const lesson = { body: 'Read and then play.', softGate: true, objectives: [
      { id: 'match', kind: 'game', resourceRef: 'b', gameType: 'memory', label: 'Win the match' }
    ] };
    const plain = model(lesson);
    const travel = makeRun(fns, plain, null, notify, setOrigin, resources, lesson);
    setOrigin.mockClear();
    notify.mockClear();
    expect(travel(resources[1], false, false)).toEqual({});
    expect(setOrigin).not.toHaveBeenCalled();
    expect(travel(resources[1], false)).toEqual({});
    expect(setOrigin).toHaveBeenLastCalledWith({ directionId: 'dir', resourceId: 'b', label: 'Example' });
    expect(travel(resources[0], false)).toEqual({});
    expect(setOrigin).toHaveBeenLastCalledWith({ directionId: 'dir', resourceId: 'a', label: 'Picture' });
    expect(notify).not.toHaveBeenCalled();
    expect(travel(resources[2], false)).toEqual({});
    expect(setOrigin).toHaveBeenLastCalledWith({ directionId: 'dir', resourceId: 'c', label: 'Read' });
    expect(notify).toHaveBeenCalledOnce();
    expect(plain.viewProps.goalViews[0].done).toBe(false);
  });

  it('retains reported file progress without converting it to a device confirmation', () => {
    const data = fns.norm(draft('all'));
    const rows = [...resources, { type: 'directions', id: 'dir', data }];
    const bounded = fns.checklists(rows, { dir: { choiceAccess: ['a','b','private'], paperChoices: ['c'],
      boardResponse: { mode: 'visual', answer: 'Private', shared: true }, evidenceSent: 'private' } });
    expect(bounded).toEqual({ dir: { reportedChoices: ['a','b'], paperChoices: ['c'], boardResponse: { mode: 'visual', answer: '', shared: true } } });
    const status = fns.trial(data, bounded.dir, resources);
    expect(status.done).toBe(2);
    expect(status.goals.every(g => !g.confirmed)).toBe(true);
    expect(fns.checklists(rows, bounded)).toEqual(bounded);
  });

  it('ignores stale and unsafe visits and refuses duplicates or an impossible threshold on save', () => {
    const restricted = [...resources.slice(0, 2), { ...resources[2], type: 'lesson-plan' }];
    const props = model(draft('all'), { choiceAccess: ['a','b','c'] }, restricted).viewProps;
    expect(props.choiceBoardView).toMatchObject({ unavailable: true, missingCount: 1, accessProgress: '2/3' });
    expect(props.choiceBoardView.items.map(i => i.resourceId)).toEqual(['a','b']);
    expect(props.goalViews[0].done).toBe(false);
    expect(save(draft('count', 4)).saved).toEqual([]);
    expect(save(draft('all'), resources.slice(0, 2)).saved).toEqual([]);
    const dup = draft('one'); dup.choiceBoard.choices = [cards[0],cards[0]];
    expect(save(dup).saved).toEqual([]);
    expect(save(draft('all')).saved[0].data.objectives).toHaveLength(2);
  });

  it('never publishes a hidden card or a parked draft', () => {
    const d = draft('all'); d.objectives = []; d.choiceBoard.enabled = false;
    const result = save(d, []);
    expect(result.saved[0].data).toBe(d.body);
    expect(result.after.choiceBoard).toEqual(d.choiceBoard);
    const parkedDraft = { title: 'Previous assignment', body: 'Do not publish me' };
    const separate = save({ ...draft('one'), parkedDraft });
    expect(JSON.stringify(separate.saved)).not.toContain(parkedDraft.body);
    expect(separate.after).toEqual(parkedDraft);
    expect(save({ ...d, incomingFollowUp: { body: 'New practice' } }).saved).toEqual([]);
  });
});

let root, element;
function mount(Component) {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  element = document.createElement('div'); document.body.appendChild(element);
  root = createRoot(element); act(() => root.render(React.createElement(Component)));
}
afterEach(() => { if (root) act(() => root.unmount()); element?.remove(); root = element = null; });
const q = selector => element.querySelector(selector);
const click = el => act(() => el.click());
const change = (el, value) => act(() => Simulate.change(el, { target: { value } }));
const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent.trim() === label);

describe('compiled Directions views', () => {
  it('hides, restores, simulates and deliberately clears the board without changing the lesson', () => {
    let active;
    function Host() {
      const [d,set] = React.useState(draft('count')), [preview,setPreview] = React.useState(false);
      active = d;
      return React.createElement(DirectionsComposer.DirectionsComposerView, {
        mbDirectionsDraft:d,setMbDirectionsDraft:set,showDirectionsChoicePreview:preview,setShowDirectionsChoicePreview:setPreview,
        _alloDirectionsGoalResources:resources, _mbDirectionsChoiceDraftChoices:d.choiceBoard?.choices || [],
        _mbDirectionsChoicePreviewItems:cards.map((choice,i)=>({choice,resource:resources[i]})),
        _mbDirectionsChoiceReady:true,_mbDirectionsChoiceStaleCount:0,_alloPreviewChoiceBoard:fns.trial,t:()=>'' });
    }
    mount(Host);
    const toggle = () => click(q('input[aria-label="Offer an activity choice board"]'));
    toggle();
    expect(q('[data-directions-hidden-board]')).toBeTruthy();
    expect(active.choiceBoard.enabled).toBe(false);
    toggle(); expect(active).toEqual(draft('count'));
    click(button('Preview student board'));
    click(q('[data-preview-visit="a"]')); click(q('[data-preview-paper="b"]'));
    expect(q('[data-preview-total]').textContent).toContain('1/2');
    change(q('[data-preview-response]'),'spoken');
    expect(q('[data-preview-total]').textContent).toContain('2/2');
    click(button('Reset preview'));
    expect(q('[data-preview-total]').textContent).toContain('0/2');
    expect(active).toEqual(draft('count'));
    click(q('[aria-label="Close student choice board preview"]'));
    toggle(); click(button('Clear board'));
    expect(active.choiceBoard.choices).toHaveLength(3);
    click(button('Remove cards and wording'));
    expect(active.choiceBoard).toBeUndefined();
  });
  it.each([['one', 1, 6], ['count', 2, 15], ['count', 3, 20], ['count', 4, 15], ['count', 5, 6], ['all', 6, 1]])('checks every minimum set on screen and paper for %s with %i of six', (rule, n, count) => {
    const choices = 'abcdef'.split('').map(id => ({ resourceRef: id, label: 'Card ' + id }));
    const list = choices.map(c => ({ id: c.resourceRef, type: 'simplified', title: c.label }));
    const d = draft(rule, n);
    d.choiceBoard.choices = choices;
    const original = JSON.stringify(d);
    const projection = vi.fn(fns.trial);
    function Host() {
      const [preview,setPreview] = React.useState(false);
      return React.createElement(DirectionsComposer.DirectionsComposerView, {
        mbDirectionsDraft:d,showDirectionsChoicePreview:preview,setShowDirectionsChoicePreview:setPreview,
        _alloDirectionsGoalResources:list,_mbDirectionsChoiceDraftChoices:choices,
        _mbDirectionsChoicePreviewItems:choices.map((choice,i)=>({choice,resource:list[i]})),
        _mbDirectionsChoiceReady:true,_mbDirectionsChoiceStaleCount:0,_alloPreviewChoiceBoard:projection,t:()=>'' });
    }
    mount(Host);
    expect(projection).not.toHaveBeenCalled();
    click(button('Preview student board'));
    const picker = q('[data-path-picker]');
    expect(picker.options).toHaveLength(count);
    expect(q('[data-directions-paths] summary').textContent).toContain(count + '/' + count);
    const sets = key => projection.mock.calls.map(([,progress]) => progress[key]).filter(Boolean);
    const signatures = sets('choiceAccess').map(ids => ids.join(''));
    expect(new Set(signatures).size).toBe(count);
    expect(sets('paperChoices').map(ids => ids.join(''))).toEqual(signatures);
    expect(signatures.every(s => s.length === n)).toBe(true);
    change(picker, String(count - 1));
    expect(q('[data-path-detail]').textContent).toContain('Card f');
    click(q('[data-path-paper]'));
    expect(q('[data-preview-total]').textContent).toContain('1/2');
    expect(q('[data-preview-paper="f"]').getAttribute('aria-pressed')).toBe('true');
    change(q('[data-preview-response]'), 'visual');
    click(q('[data-path-open]'));
    expect(q('[data-preview-total]').textContent).toContain('2/2');
    expect(q('[data-preview-paper="f"]').getAttribute('aria-pressed')).toBe('false');
    expect(q('[data-preview-visit="f"]').getAttribute('aria-pressed')).toBe('true');
    expect(JSON.stringify(d)).toBe(original);
  });

  it('surfaces additional requirements without silently changing them and supports undoing a prompt example', () => {
    const d = draft('count');
    d.objectives.push({ id:'duration', resourceRef:'c', kind:'time', minutes:5, label:'Read for five minutes' });
    let active;
    function Host() {
      const [state,set] = React.useState(d), [preview,setPreview] = React.useState(false);
      active = state;
      return React.createElement(DirectionsComposer.DirectionsComposerView, {
        mbDirectionsDraft:state,setMbDirectionsDraft:set,showDirectionsChoicePreview:preview,setShowDirectionsChoicePreview:setPreview,
        _alloDirectionsGoalResources:resources, _mbDirectionsChoiceDraftChoices:cards,
        _mbDirectionsChoicePreviewItems:cards.map((choice,i)=>({choice,resource:resources[i]})),
        _mbDirectionsChoiceReady:true,_mbDirectionsChoiceStaleCount:0,_alloPreviewChoiceBoard:fns.trial,t:()=>'' });
    }
    mount(Host);
    expect(q('[data-board-extra-goals]').textContent).toContain('Read for five minutes');
    expect(q('[data-board-extra-goals]').textContent).not.toContain('Open Picture');
    click(q('[data-directions-review-extra]'));
    expect(document.activeElement.value).toBe('Read for five minutes');
    change(q('[data-directions-sample]'), '2');
    expect(active.choiceBoard.explanation).toBe('How do you know?');
    click(q('[data-directions-use-prompt]'));
    expect(save(active).saved[0].data.objectives[1].label).toContain('alike');
    click(q('[data-directions-undo-prompt]'));
    expect(active).toEqual(d);
    click(button('Preview student board'));
    expect(q('[data-path-extra]').textContent).toContain('Read for five minutes');
    change(q('[data-path-picker]'), '1');
    expect(q('[data-path-extra]')).toBeNull();
    click(q('[data-path-open]'));
    change(q('[data-preview-response]'), 'spoken');
    expect(q('[data-preview-total]').textContent).toContain('2/3');
    expect(active).toEqual(d);
  });

  it('separates the first unopened activity from a later goal and keeps both travel targets accurate', () => {
    const content = { body:'First, read. Then try the word games.', objectives:[
      {id:'g1', kind:'game', gameType:'wordScramble', label:'Win the scramble', resourceRef:'b'},
      {id:'g2', kind:'game', gameType:'memory', label:'Win the match', resourceRef:'b'}
    ]};
    const props = model(content).viewProps;
    const travel = vi.fn();
    mount(() => React.createElement(DirectionsResult.DirectionsResultView, { ...props,
      onTravel:travel, showQuestMap:true, t:k => k === 'directions.map_order_action' ? 'En orden' : k }));
    expect(q('[data-station-title="order"]').textContent).toContain('En orden');
    expect(q('[data-station-title="next"] bdi').textContent).toBe(cards[1].label);
    const shortcut = q('[data-station-title="next"]').closest('button');
    const reason = q('[data-goal-route]');
    expect(shortcut.getAttribute('aria-describedby')).toBe(reason.id);
    expect(reason.textContent).toContain('Win the scramble');
    expect(reason.textContent).toContain('Win the match');
    expect(reason.textContent).toContain('Opening it records a visit');
    expect(element.textContent).not.toContain('finishes your goal');
    click(q('[data-station-title="order"]').closest('button'));
    click(shortcut);
    expect(travel.mock.calls.map(args => args[0])).toEqual(['a','b']);
    expect(q('[data-directions-all-goals-done]')).toBeNull();
  });

  it('offers an explanation before unrelated resources once the choice rule is met', () => {
    const props = model(draft('one'), {paperChoices:['a']}, resources.concat({ id:'extra', type:'quiz', title:'Extension' })).viewProps;
    mount(() => React.createElement(DirectionsResult.DirectionsResultView, props));
    expect(q('[data-station-title="next"]')).toBeNull();
    click(q('[data-map-explain]'));
    expect(document.activeElement).toBe(q('[data-board-mode]'));
    expect(q('[data-station-title="jump"]')).toBeTruthy();
  });

  it('keeps the linked task visible when opening a card alone cannot finish the lesson', () => {
    const content = draft('one');
    content.objectives.push({id:'time1',kind:'time',minutes:3,resourceRef:'b',label:'Spend three minutes with this example.'});
    const props = model(content, {paperChoices:['a']}).viewProps;
    mount(() => React.createElement(DirectionsResult.DirectionsResultView, props));
    expect(q('[data-map-explain]')).toBeNull();
    expect(q('[data-goal-route]').textContent).toContain('three minutes');
    expect(q('[data-goal-route]').textContent).not.toContain('finishes');
    expect(q('[data-board-jump]')).toBeTruthy();
  });

  it('offers a focus shortcut and a check-in preview that never includes withdrawn or unfinished writing', () => {
    const d = draft('count');
    d.objectives.push({ id: 'read', kind:'time', minutes:3, resourceRef:'b', label:'Study the example for three minutes.' });
    const starting = { reportedChoices:['c'], choiceAccess:['a'], paperChoices:['a'] };
    let store;
    function Host() {
      const [p,set] = React.useState({dir:starting});
      store = p;
      const props = model(d, p.dir).viewProps;
      const apply = action => set(prev => fns.update(prev, 'dir', props.choiceBoardView, action));
      return React.createElement(DirectionsResult.DirectionsResultView, { ...props, onBoardResponse:apply, onPaperChoice:id => apply({type:'paper',id}) });
    }
    mount(Host);
    expect(q('[data-board-separate]').textContent).toContain('three minutes');
    expect(q('[data-check-method="observed"]').textContent).toContain('Picture');
    expect(q('[data-check-method="paper"]').textContent).toContain('Picture');
    expect(q('[data-check-method="reported"]').textContent).toContain('Read');
    click(q('[data-board-jump]'));
    expect(document.activeElement).toBe(q('[data-board-mode]'));
    change(q('[data-board-mode]'),'written');
    expect(q('[data-board-thinking]').textContent).toContain('One detail');
    expect(q('[data-board-answer]').value).toBe('');
    change(q('[data-board-answer]'), 'Not ready.');
    click(q('[data-board-jump]'));
    expect(document.activeElement).toBe(q('[data-board-answer]'));
    expect(q('[data-board-check-in]').textContent).not.toContain('Not ready');
    change(q('[data-board-mode]'), 'spoken');
    expect(q('[data-board-thinking]').textContent).toContain('I think');
    change(q('[data-board-mode]'), 'written');
    expect(q('[data-board-answer]').value).toBe('Not ready.');
    change(q('[data-board-answer]'),'I found equal-sized parts.');
    click(q('[data-board-share]'));
    expect(q('[data-check-answer]').textContent).toContain('equal-sized parts');
    expect(q('[data-board-jump]')).toBeNull();
    expect(q('[data-directions-all-goals-done]')).toBeNull();
    click(q('[data-board-share]'));
    change(q('[data-board-mode]'),'visual');
    click(q('[data-board-share]'));
    expect(q('[data-check-answer]').textContent).not.toContain('equal-sized');
    expect(q('[data-check-answer]').textContent).toContain('Only the way');
    expect(store.dir.boardResponse).toEqual({mode:'visual',answer:'',shared:true});
    expect(JSON.stringify(fns.checklists([{id:'dir',type:'directions',data:d}], store))).not.toContain('equal-sized');
  });

  it('counts an activity once even when it was both opened and marked on paper, with translated next steps', () => {
    const data = draft('all');
    function Host() {
      const [p,set] = React.useState({ dir:{choiceAccess:['a']} });
      const props = model(data,p.dir).viewProps;
      return React.createElement(DirectionsResult.DirectionsResultView, { ...props,
        t: k => k === 'directions.more_activities' ? 'Elige {n} más.' : k,
        onPaperChoice:id => set(prev => fns.update(prev, 'dir', props.choiceBoardView, {type:'paper',id})) });
    }
    mount(Host);
    expect(q('[data-board-next]').textContent).toBe('Elige 2 más.');
    click(q('[data-board-paper="a"]'));
    expect(q('[data-board-next]').textContent).toBe('Elige 2 más.');
    click(q('[data-board-paper="b"]'));
    expect(q('[data-board-next]').textContent).toContain('one more');
    click(q('[data-board-paper="c"]'));
    expect(q('[data-board-jump]')).toBeTruthy();
    click(q('[data-board-paper="b"]'));
    expect(q('[data-board-jump]')).toBeNull();
  });

  it.each(['written','spoken','visual','paper'])('offers an independent %s response, including a fully offline route', mode => {
    const d = fns.norm(draft('one')); let store;
    function Host() {
      const [p,set] = React.useState({});
      store = p;
      const props = model(d, p.dir).viewProps;
      const apply = action => set(prev => fns.update(prev, 'dir', props.choiceBoardView, action));
      return React.createElement(DirectionsResult.DirectionsResultView, { ...props, onBoardResponse:apply, onPaperChoice:id => apply({type:'paper', id}) });
    }
    mount(Host);
    click(q('[data-board-paper="a"]'));
    expect(q('[data-board-progress]').textContent).toContain('1/1');
    expect(q('[data-directions-all-goals-done]')).toBeNull();
    change(q('[data-board-mode]'),mode);
    if (mode === 'written') {
      expect(q('[data-board-share]').disabled).toBe(true);
      change(q('[data-board-answer]'),'I compared equal parts.');
    }
    click(q('[data-board-share]'));
    expect(q('[data-directions-all-goals-done]')).toBeTruthy();
    expect(store.dir.choiceAccess).toBeUndefined();
    expect(store.dir.boardResponse).toEqual({ mode, shared:true, answer:mode === 'written' ? 'I compared equal parts.' : '' });
    click(q('[data-board-share]'));
    expect(q('[data-directions-all-goals-done]')).toBeNull();
  });
});

it('accepts only bounded student evidence and never trusts a teacher review flag from a student', () => {
  let saved = {};
  const receive = new Function('setMbHwEvidence','cancelled',slice(read('mailbox_live_module.js'),'const applyHwEvidence = (v) => {','const answerRtcOffer = async')+';return applyHwEvidence;')(fn => { saved=fn(saved); },false);
  receive({kind:'hw-evidence',uid:'u',directionsId:'d',teacherReviewed:true,objectives:[{kind:'manual',done:true,confirmed:true}],
    boardEvidence:{required:2,observed:Array(12).fill('x'.repeat(200)),paper:['Read'],response:{mode:'written',answer:'y'.repeat(1250)}}});
  const result=saved['u|d'];
  expect(result.teacherReviewed).toBeUndefined();
  expect(result.objectives[0].confirmed).toBe(false);
  expect(result.boardEvidence.observed).toHaveLength(6);
  expect(result.boardEvidence.observed[0]).toHaveLength(120);
  expect(result.boardEvidence.response.answer).toHaveLength(1000);
});

it('downloads a working two-of-three checklist and a paper response space', () => {
  const doc = read('doc_pipeline_source.jsx');
  const start = doc.indexOf('const generateResourceHTML =');
  const fn = new Function('exportConfig','isRtlLang','leveledTextLanguage','getDefaultTitle','t',
    read('directions_markdown_source.js') + doc.slice(start,doc.indexOf('\n  };',start)+6) + ';return generateResourceHTML;')({},()=>false,'English',()=> 'Directions',k=>k);
  const item = {type:'directions',id:'d',data:fns.norm(draft('count'))};
  const html = fn(item,false);
  const parsed=new DOMParser().parseFromString(html,'text/html');
  const script=parsed.querySelector('script');
  Object.defineProperty(parsed,'currentScript',{value:script});
  new Function('document','window','Event','setTimeout',script.textContent)(parsed,{addEventListener(){}},window.Event,fn=>fn());
  const choices=parsed.querySelectorAll('.alloflow-dir-choice-rb');
  const report=()=>parsed.querySelector('.alloflow-dir-progress').textContent.replace(/\s/g,'');
  expect(choices[0].type).toBe('checkbox');
  choices[0].click();expect(report()).toContain('0/2');
  choices[1].click();expect(report()).toContain('1/2');
  choices[2].click();expect(report()).toContain('1/2');
  parsed.querySelectorAll('.alloflow-dir-goal-cb')[1].click();expect(report()).toContain('2/2');
  parsed.querySelector('.alloflow-dir-reset').click();expect(report()).toContain('0/2');
  const printed=fn(item,false,{}, {isWorksheet:true});
  expect(printed).toContain('Choose any 2 activities');expect(printed).toContain('Teacher review');
  expect(printed).not.toContain('type="radio"');
});
