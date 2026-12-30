import { beforeAll, describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { React } from './helpers/games_live_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const file = 'AlloFlowANTI.txt';
const source = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const part = (start, end) => sliceBetween(source, start, end, {file});
const {beginLiveClassFollow, liveSessionForStudent} = new Function(
  part('const resolveLiveStudentResourceTarget =', 'const summarizeLiveSessionResourceDelivery =') +
  'return {beginLiveClassFollow, liveSessionForStudent};'
)();
const followSource = part('const enqueueLiveSessionResourcePublish =', 'const resolveRosterCodenamesToLiveUids =')
  + part('const _mbFollowResource = async (item) =>', '\n  };\n') + '\n  }; return _mbFollowResource;';
const diagram = {id:'map', type:'outline', data:{structureType:'T-Chart', revision:'1'}};
const book = {id:'book', type:'simplified', data:'New text.'};
const activity = {type:'tchart', activityId:'a', armedAt:100, resourceId:'map', resourceRevision:'1'};

beforeAll(() => {
  window.React = React;
  loadAlloModule('session_transport_module.js');
  loadAlloModule('live_session_routing_module.js');
  loadAlloModule('host_handlers_module.js');
});

function setup(mailbox = false) {
  const sessionData = { mode: 'sync', currentResourceId: 'map', interactiveOrganizer: activity };
  const state = {
    isTeacherMode: true, activeSessionCode: 'CLASS', activeSessionAppId: 'school', appId: 'school',
    organizerRef: {current: activity.type}, organizerQueue: {current: Promise.resolve()},
    sessionData, clearOrganizer: vi.fn(), mailboxPublishedFingerprints: {},
    mbLive: mailbox ? {code: 'CLASS'} : null, mbMode: 'sync',
  };
  const liveSessionCommandStateRef = {current:state};
  state.beginFollow = id => beginLiveClassFollow(liveSessionCommandStateRef, id);
  const deps = {
    ...state, liveSessionCommandStateRef, activeInteractiveOrganizerTypeRef:state.organizerRef,
    interactiveOrganizerWriteQueueRef:state.organizerQueue,
    db: {}, doc: () => mailbox ? {__alloMbRef:'session'} : {}, mbConfig: {url:'fixture'},
    _alloMbBridgeActive: () => mailbox, _alloStudentSafeResources: items => items.filter(item => !item.private),
    updateDoc: vi.fn(async (_ref, patch) => { Object.assign(sessionData, patch); }),
    _mbPushOneResource: vi.fn(async () => ({rtcCount:0})), prepareMailboxResourceImages: async item => item,
    mbFollowRequestRef: {}, mbFollowQueuesRef:{current:{}}, _alloQuickHash: value => value,
    requestWordSoundsAudioConfirmation: () => false, _alloSessionSyncTrace: vi.fn(),
    warnLog: vi.fn(), addToast: vi.fn(), generatedContent: diagram, setInteractiveOrganizerSync:vi.fn(),
    getLiveOrganizerResourceRevision: () => '1', getLiveOrganizerReadiness: () => ({ok:true}), _setOnlyInteractiveOrganizer:vi.fn(),
  };
  deps._mbFollowResource = new Function(...Object.keys(deps), followSource)(...Object.values(deps));
  const handlers = window.AlloModules.HostHandlers(deps);
  const send = item => handlers._alloFollowResourceLive(item, {awaitDelivery:true});
  return {deps, handlers, state, send, sessionData};
}

async function route(data, uid = 'learner') {
  const open = vi.fn();
  await window.AlloModules.LiveSessionRouting.routeStudent({
    user:{uid}, data:liveSessionForStudent(data, uid), _alloMbBridgeActive:()=>true,
    hydratedHistoryRef:{current:[diagram, book]}, _alloStudentSafeResources: items => items, isCurrentSnapshot:()=>true,
    getLiveOrganizerResourceRevision:item=>item?.data?.revision || '', currentGenContentIdRef:{current:'map'},
    currentGenContentRevisionRef:{current:'1'}, lastOrganizerPushKeyRef:{}, lastIndividualPushKeyRef:{}, lastGroupPushKeyRef:{},
    _maybeOpenReadingBookSync:()=>false, setGeneratedContent:open, setVisualSupportsPayload:vi.fn(), setActiveView:vi.fn(), hydrateWordSoundsFromSync:vi.fn(),
    audioRef:{}, t:()=>'', debugLog:vi.fn(), warnLog:vi.fn(), addToast:vi.fn(), getDefaultTitle: type => type,
  });
  return open;
}

describe('a teacher can move the class on from an interactive diagram', () => {
  it.each([false, true])('writes a single move, then routes the learner to the reading (Mailbox=%s)', async mailbox => {
    const {deps,state,send,sessionData} = setup(mailbox);
    expect(await send(book)).toBe(true);
    expect(deps.updateDoc).toHaveBeenCalledExactlyOnceWith(expect.anything(), {currentResourceId:'book', interactiveOrganizer:null});
    expect(state.clearOrganizer).toHaveBeenCalledOnce();
    if (mailbox) {
      expect(deps._mbPushOneResource).toHaveBeenCalledWith(book, expect.objectContaining({open:false,quiet:true}));
      expect(deps._mbPushOneResource.mock.invocationCallOrder[0]).toBeLessThan(deps.updateDoc.mock.invocationCallOrder[0]);
    }
    expect(await route(sessionData)).toHaveBeenCalledWith(expect.objectContaining({id:'book'}));
  });

  it.each([false,true])('preserves the invitation when the same diagram is re-shared (Mailbox=%s)', async mailbox => {
    const {deps,state,send,sessionData} = setup(mailbox);
    expect(await send(diagram)).toBe(true);
    expect(deps.updateDoc.mock.calls[0][1]).toEqual({currentResourceId:diagram.id});
    expect(sessionData.interactiveOrganizer).toBe(activity);
    expect(state.clearOrganizer).not.toHaveBeenCalled();
  });

  it('does not stop the activity on a blocked resource or failed delivery', async () => {
    const {deps,state,send,sessionData} = setup();
    expect(await send({...book, private:true})).toBe(false);
    expect(deps.updateDoc).not.toHaveBeenCalled();
    deps.updateDoc.mockRejectedValueOnce(new Error('Offline'));
    expect(await send(book)).toBe(false);
    expect(state.clearOrganizer).not.toHaveBeenCalled();
    expect(sessionData.interactiveOrganizer).toBe(activity);
    expect(await send(book)).toBe(true);
  });

  it('releases only after an explicit Mailbox push, never a quiet pack refresh', async () => {
    const {deps,handlers,state} = setup(true);
    await handlers.pushResourceToMailbox(book, {silentTeacher:true, quiet:true});
    await handlers.pushResourceToMailbox(book, {silentTeacher:true, open:false});
    expect(deps.updateDoc).not.toHaveBeenCalled();
    deps._mbPushOneResource.mockRejectedValueOnce(new Error('No channel'));
    await handlers.pushResourceToMailbox(book, {silentTeacher:true});
    expect(state.clearOrganizer).not.toHaveBeenCalled();
    await handlers.pushResourceToMailbox(book, {silentTeacher:true});
    expect(deps.updateDoc).toHaveBeenCalledExactlyOnceWith(expect.anything(), {currentResourceId:'book', interactiveOrganizer:null});
  });

  it('does not let a slow Mailbox send stop the next invitation', async () => {
    const {deps,state,send,handlers} = setup(true);
    const previous = window.__alloWriteToSession;
    window.__alloWriteToSession = vi.fn(async () => {});
    let release;
    try {
      deps._mbPushOneResource.mockImplementationOnce(() => new Promise(resolve => { release = resolve; }));
      const pending = send(book);
      await vi.waitFor(() => expect(release).toBeTypeOf('function'));
      expect((await handlers.broadcastInteractiveOrganizer('tchart')).ok).toBe(true);
      release({rtcCount:1});
      expect(await pending).toBe(false);
      expect(deps.updateDoc).not.toHaveBeenCalled();
      expect(state.clearOrganizer).not.toHaveBeenCalled();
    } finally { window.__alloWriteToSession = previous; }
  });

  it('uses a successful Start acknowledgement before the matching snapshot arrives', async () => {
    const {state,sessionData,send} = setup();
    sessionData.interactiveOrganizer = null;
    Object.assign(state.organizerRef,{sessionKey:'school/CLASS', current:'tchart', resourceId:'map', activityId:'a', armedAt:100});
    expect(await send(book)).toBe(true);
    expect(state.clearOrganizer).toHaveBeenCalledOnce();
  });

  it.each(['group','individual'])('respects later %s sends only for the addressed students', async kind => {
    const target = {resourceId:'book',resourceAt:110};
    const data = {mode:'sync', currentResourceId:'map', interactiveOrganizer:activity,
      roster:{learner:kind==='individual'?target:{groupId:'blue'}}, groups:{blue:target}};
    expect(liveSessionForStudent(data, 'peer')).toBe(data);
    expect(await route(data)).toHaveBeenCalledWith(expect.objectContaining({id:'book'}));
    expect(data.interactiveOrganizer).toBe(activity);
    target.resourceAt = 82;
    expect(liveSessionForStudent(data, 'learner')).toBe(data);
    target.resourceAt = 110;
    data.interactiveOrganizer = {...activity, retryAt:120, retryUids:['learner']};
    expect(liveSessionForStudent(data, 'learner')).toBe(data);
  });
});
