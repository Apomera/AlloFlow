import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const segment = (source, start, end) => {
  const a = source.indexOf(start), b = source.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error('Missing guide implementation at ' + start);
  return source.slice(a,b);
};
const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const handlers = readFileSync('host_handlers_source.jsx', 'utf8');
const { draft, normalize } = new Function(
  segment(host,'function _alloNormalizeDirectionsData(', 'let globalAudioCtx') +
  ';return { draft:_alloGuideDraft, normalize:_alloNormalizeDirectionsData }'
)();
const actions = new Function('__d',
  segment(handlers,'const _scopePackCandidates = ', 'const shareFullPackToMailbox =') +
  segment(handlers,'const addDirectionsToPack =', 'const sendPackHome =') +
  ';return { save:addDirectionsToPack, derive:deriveDirectionsDraft }'
);
const order = (...ids) => ids.map(resourceRef => ({ resourceRef }));
const guide = () => ({
  type:'directions', id:'intro', _artifactInstanceId:'guide.2', unitId:'unit', title:'Guide',
  data:{ body:'**Due:** Friday\n\nTry this.', title:'Guide', resourceOrder:order('b','a'),
    objectives:[{ id:'self', kind:'manual', label:'Explain why.' }], softGate:true, other:'preserve' }
});
function setup(current = guide()) {
  const history = [current, { id:'a',type:'simplified',title:'Read it',data:'passage',unitId:'unit' },
    { id:'adult', type:'teacher-notes',title:'Staff',data:'PRIVATE',unitId:'unit' },
    { id:'b',type:'image',title:'See it',data:'picture',unitId:'unit' },
    { id:'c',type:'quiz',title:'Other lesson',data:'OTHER',unitId:'elsewhere' }];
  const safe = rows => rows.filter(r => r.type !== 'teacher-notes');
  const deps = { history, isTeacherMode:true, activeUnitId:'unit',
    getFilteredHistory:() => deps.history.filter(r => r.unitId === 'unit'),
    getArtifactInstanceId:r => r._artifactInstanceId,
    _alloStudentSafeResources:safe, _alloNormalizeDirectionsData:normalize, _alloDirectionsGoalResources:safe(history),
    mbDirectionsDraft:draft(current,current._artifactInstanceId,null),
    addToast:vi.fn(), t:()=>'', warnLog:vi.fn(), setDirectionsDeriving:vi.fn(),
    callGemini:vi.fn().mockResolvedValue('First look, then read.'), generateUUID:()=>'new-id',
    setMbDirectionsDraft:fn=>{deps.mbDirectionsDraft = typeof fn === 'function' ? fn(deps.mbDirectionsDraft) : fn;},
    setHistory:fn=>{deps.history = fn(deps.history);}, setShowDirectionsComposer:vi.fn(),
    onUpdateResource:vi.fn((id,fn,{instanceId})=>{
      const i = deps.history.findIndex(r=>r.id === id && r._artifactInstanceId === instanceId);
      if (i < 0) return false;
      const next = fn(deps.history[i]);
      if (next === deps.history[i]) return false;
      deps.history[i] = next;
      return true;
    })
  };
  return { deps, ...actions(deps) };
}

describe('Teaching order and Step 4 revisions', () => {
  it('preserves instruction groups in a clean order without copying unknown link data', () => {
    const parts = order('a','b').map(row=>({...row, instruction:1}));
    const input = { body:'1. Compare the pictures.', resourceOrder:parts.map(row=>({...row, internal:'omit'})) };
    expect(normalize(input).resourceOrder).toEqual(parts);
    expect(draft({ ...guide(), data:input }).resourceOrder).toEqual(parts);
    expect(normalize({...input,resourceOrder:[...parts,parts[0]]}).resourceOrder).toEqual(order('a','b'));
    for (const instruction of [0,-1,1.5,'1',3]) {
      expect(normalize({ ...input,resourceOrder:[{resourceRef:'a',instruction}] }).resourceOrder).toEqual(order('a'));
    }
  });

  it('keeps a deliberate return between stations through a guide edit', () => {
    const steps = [
      { resourceRef:'a', instruction:1 },
      { resourceRef:'b', instruction:3, revisitBefore:'intro' }
    ];
    const data = { body:'1. Read.\n2. Discuss offline.\n3. Look at the picture.', resourceOrder:steps };
    const {deps,save} = setup({ ...guide(), data });
    expect(deps.mbDirectionsDraft.resourceOrder).toEqual(steps);
    save('update-guide');
    expect(deps.history[0].data.resourceOrder).toEqual(steps);
    for (const ref of ['__proto__', 'constructor', 'prototype', '', 3, {}, 'x'.repeat(201)]) {
      const resourceOrder = [steps[0], {...steps[1], revisitBefore:ref}];
      expect(normalize({ ...data, resourceOrder }).resourceOrder[1]).toEqual({resourceRef:'b'});
    }
    for (const target of ['pb-note-4', 'essay']) {
      const resourceOrder = [steps[0], {...steps[1], revisitFocus:target}];
      const edited = setup({...guide(), data:{...data,resourceOrder}});
      edited.save('update-guide');
      expect(edited.deps.history[0].data.resourceOrder).toEqual(resourceOrder);
    }
    for (const revisitFocus of ['constructor','prototype',{},42,null,'x'.repeat(201)]) {
      const resourceOrder = [steps[0], {...steps[1], revisitFocus}];
      expect(normalize({...data,resourceOrder}).resourceOrder).toEqual(steps);
    }
    const changed = [steps[0], {...steps[1], instruction:2, revisitFocus:'row 2'}];
    expect(normalize({ ...data, resourceOrder:changed }).resourceOrder[1]).toEqual({resourceRef:'b',instruction:2});
  });

  it('updates one instance without losing due date, goals, metadata, or existing references', () => {
    const { deps, save } = setup();
    const previous = guide();
    expect(deps.mbDirectionsDraft).toMatchObject({ title:'Guide', due:'Friday', body:'Try this.', resourceOrder:order('b','a') });
    deps.mbDirectionsDraft.title = 'A different order';
    deps.mbDirectionsDraft.resourceOrder = order('a','b');
    save('update-guide');
    expect(deps.history).toHaveLength(5);
    expect(deps.history[0]).toEqual({ ...previous, title:'A different order',
      data:{ ...previous.data, title:'A different order', resourceOrder:order('a','b') } });
    expect(deps.onUpdateResource.mock.calls[0][2].instanceId).toBe('guide.2');
    expect(deps.mbDirectionsDraft).toBeNull();
  });
  it('can explicitly copy a guide or clear the order, and keeps plain drafts compatible', () => {
    const { deps, save } = setup();
    save();
    expect(deps.history.at(-1)).toMatchObject({ id:'new-id', unitId:'unit', data:{ resourceOrder:order('b','a') } });
    expect(deps.history[0]).toEqual(guide());
    deps.mbDirectionsDraft = { body:'Simply read this.' };
    save();
    expect(deps.history.at(-1).data).toBe('Simply read this.');
    deps.mbDirectionsDraft = draft(deps.history[0],'guide.2',null);
    deps.mbDirectionsDraft.resourceOrder = [];
    save('update-guide');
    expect(deps.history[0].data.resourceOrder).toBeUndefined();
  });
  it('keeps an in-progress edit and never turns a stale edit into an insertion', () => {
    const work = {body:'Unfinished text'};
    expect(draft(guide(),'guide.2',work)).toBe(work);
    for (const change of [d=>{d.history[0].data.body='New';}, d=>{d.history[0]._artifactInstanceId='different';},
      d=>{d.history.push(guide());}, d=>{d.mbDirectionsDraft.editingGuide=null;},d=>{d.isTeacherMode=false;}]) {
      const { deps, save } = setup();
      change(deps);
      const before = JSON.stringify(deps.history);
      save('update-guide');
      expect(JSON.stringify(deps.history)).toEqual(before);
      expect(deps.setShowDirectionsComposer).not.toHaveBeenCalled();
      expect(deps.addToast).toHaveBeenCalledWith(expect.stringContaining('changed'),'info');
    }
  });
  it('round trips board goals once and never makes an optional activity a required step', () => {
    const item = guide();
    item.data = normalize({ ...item.data, choiceBoard:{ enabled:true, rule:'one',
      choices:order('a','b').map((row,i)=>({...row,label:'Task '+i})), accessLabel:'Pick a task', explanation:'Tell us why.' } });
    const { deps, save } = setup(item);
    expect(deps.mbDirectionsDraft.choiceBoard).toMatchObject({ accessLabel:'Pick a task', explanation:'Tell us why.' });
    deps.mbDirectionsDraft.resourceOrder = order('a','b');
    save('update-guide');
    expect(deps.history[0].data).toEqual(item.data);
    expect(deps.onUpdateResource).toHaveBeenCalledOnce();
  });

  it.each(['b','absent','adult','c','intro','constructor'])('refuses duplicate, out-of-scope or invalid step %s in save and draft', async bad => {
    const { deps, save, derive } = setup();
    deps.mbDirectionsDraft.resourceOrder = order('b', bad);
    save('update-guide');
    await derive();
    expect(deps.onUpdateResource).not.toHaveBeenCalled();
    expect(deps.callGemini).not.toHaveBeenCalled();
    expect(deps.setDirectionsDeriving).toHaveBeenLastCalledWith(false);
  });
  it('resolves only unambiguous resources before drafting or saving', async () => {
    const { deps, save, derive } = setup();
    const extra = {...deps.history[1],title:'Ambiguous'};
    deps.history.push(extra);
    deps._alloDirectionsGoalResources.push(extra);
    save('update-guide');
    await derive();
    expect(deps.onUpdateResource).not.toHaveBeenCalled();
    expect(deps.callGemini).not.toHaveBeenCalled();
  });
  it('drafts only the chosen subset in order and omits teacher notes and other units', async () => {
    const { deps, derive } = setup();
    await derive();
    const prompt = deps.callGemini.mock.calls[0][0];
    expect(prompt).toMatch(/See it \(image\)[\s\S]+Read it \(simplified\)/);
    expect(prompt).not.toMatch(/PRIVATE|OTHER|Try this/);
    expect(deps.mbDirectionsDraft.body).toBe('First look, then read.');
  });
  it('clamps the last excerpt to the actual remaining budget', async () => {
    const { deps, derive } = setup();
    deps.mbDirectionsDraft = {};
    deps.history = Array.from({length:27},(_,i)=>({ id:String(i),type:'simplified',unitId:'unit',title:'T',data:'~'.repeat(i===0?205:300) }));
    await derive();
    const prompt = deps.callGemini.mock.calls[0][0];
    expect(prompt.match(/~/g)).toHaveLength(6000);
  });
});
