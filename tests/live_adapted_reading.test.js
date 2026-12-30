import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { React } from './helpers/games_live_harness.js';

const host = readFileSync('AlloFlowANTI.txt', 'utf8');
function section(first, last) {
  const start = host.indexOf(first), end = host.indexOf(last, start);
  if (start < 0 || end <= start) throw new Error('Missing live handler ' + first);
  return host.slice(start, end);
}

let studentSafe, original, adapted, chunks;
beforeAll(() => {
  window.React = React;
  for (const name of ['instructional_context', 'firestore_sync', 'session_transport', 'live_aac', 'host_handlers', 'mailbox_live', 'live_session_routing']) {
    loadAlloModule(name + '_module.js');
  }
  studentSafe = new Function(section('const TEACHER_ONLY_TYPES = [', 'const _alloIsStudentSafeResource =') +
    '\nreturn _alloStudentSafeResources;')();
  chunks = new Function(section('function _alloPruneResChunks(', '// Non-trickle ICE:') +
    '\nreturn { _alloCollectResChunk, _alloFinishResChunk };')();
  original = window.AlloModules.InstructionalContext.createSupportedReading('Plants require water.', {
    id: 'saved-original', sourceFamilyId: 'plants', unitId: 'science',
  });
  adapted = { id: 'adapted-5', type: 'simplified', data: 'Plants need water.', title: 'Plants',
    sourceSnapshot: original.sourceSnapshot, sourceFamilyId: 'plants', unitId: 'science',
    instructionalText: { form: 'adapted', role: 'supplemental' }, teacherNotes: 'PRIVATE' };
});

function teacher(mailbox) {
  const deps = {
    isTeacherMode: true, activeSessionCode: 'DEMO', activeSessionAppId: 'fixture', db: {}, doc: () => ({}),
    mbLive: mailbox ? { code: 'DEMO' } : null, mbConfig: { url: 'fixture' }, mbMode: 'sync',
    _alloMbBridgeActive: () => mailbox, _alloStudentSafeResources: studentSafe, history: [original, adapted],
    generatedContent: adapted, requestWordSoundsAudioConfirmation: () => false, warnLog: vi.fn(), addToast: vi.fn(),
    _mbFollowResource: vi.fn(async () => true), updateDoc: vi.fn(async () => {}), _alloSessionSyncTrace: vi.fn(),
    _mbPushOneResource: vi.fn(async () => ({ rtcCount: 0 })),
  };
  return { deps, handlers: window.AlloModules.HostHandlers(deps) };
}

function student(sessionData) {
  const session = { d: sessionData, w: 1 };
  const receive = { ...chunks, _alloStudentSafeResources: studentSafe, user: { uid: 'learner' },
    _alloMbBridgeState: { uid: 'learner', docs: new Map([['s', session]]) }, _alloMbBridgeActive: () => true,
    mbChunkStoreRef: { current: {} }, mbStudentCursorRef: { current: 1 }, hydratedHistoryRef: { current: [] },
    mbReceivedRevisionRef: { current: new WeakMap() }, _alloQuickHash: () => 'fp', _alloDecodeAlloPack: async v => v,
    setReceivedDeliveryResources: vi.fn(), setHistory: vi.fn(), setPendingQrAssignmentResource: vi.fn(),
    setMbResourceReceiveError: vi.fn(), addToast: vi.fn(), warnLog: vi.fn(), isCurrentSnapshot: () => true,
    getLiveOrganizerResourceRevision: item => item?.data?.revision || '', currentGenContentIdRef: {}, currentGenContentRevisionRef: {},
    lastOrganizerPushKeyRef: {}, lastIndividualPushKeyRef: {}, lastGroupPushKeyRef: {}, _maybeOpenReadingBookSync: () => false,
    setGeneratedContent: vi.fn(), setActiveView: vi.fn(), setVisualSupportsPayload: vi.fn(), hydrateWordSoundsFromSync: vi.fn(),
    audioRef: {}, t: () => '', debugLog: vi.fn(), getDefaultTitle: type => type,
  };
  const route = () => window.AlloModules.LiveSessionRouting.routeStudent({ ...receive, data: sessionData });
  receive._alloMbStoreAndFire = vi.fn(route);
  const deliver = async (resource, open = false) => {
    await window.AlloModules.MailboxLive.applyDownPayload(receive, {
      kind: 'res', rid: 'sample-' + resource.id, part: 1, of: 1, data: JSON.stringify(resource), open, quiet: true,
    });
    expect(receive.warnLog).not.toHaveBeenCalled();
    await Promise.all(receive._alloMbStoreAndFire.mock.results.map(result => result.value));
  };
  return { receive, deliver, route };
}

describe('explicit live reading selection', () => {
  it.each(['lesson first', 'instruction first'])('opens the selected adaptation for a late joiner (%s)', async order => {
    // The Mailbox session doc has the pointer, while the pack carries the
    // resources. Both can already be waiting when the learner first joins.
    const state = { mode: 'sync', currentResourceId: adapted.id };
    const { receive, deliver, route } = student(state);
    const docs = receive._alloMbBridgeState.docs;
    if (order === 'lesson first') docs.clear();
    else await route();
    const items = studentSafe([adapted, { id: 'diagram', type: 'outline', data: { main: 'Plants' } }]);
    expect(items.findIndex(item => item.id === adapted.id)).toBe(1);
    for (const item of items) {
      const { resource } = await window.AlloModules.LiveAac.prepareMailboxResource(item, {
        sanitizeHistoryForCloud: window.sanitizeHistoryForCloud, stripUndefined: window.stripUndefined, audioChannel: 'live',
      });
      await deliver(resource);
    }
    if (order === 'lesson first') {
      expect(receive.setGeneratedContent).not.toHaveBeenCalled();
      docs.set('s', { d: state, w: 1 });
      await route();
    }
    expect(receive.setGeneratedContent).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ id: adapted.id, data: adapted.data }),
    );
    expect(receive.hydratedHistoryRef.current.map(item => item.id)).toEqual(items.map(item => item.id));
    expect(receive.setPendingQrAssignmentResource).not.toHaveBeenCalled();
  });

  it.each([true, false])('follows the requested reading ID even when pairing prepends an original (mailbox=%s)', async mailbox => {
    const { deps, handlers } = teacher(mailbox);
    const pack = studentSafe(deps.history);
    expect(pack.map(item => item.id)).toEqual([original.id, adapted.id]);
    expect(pack.map(item => item.id)).not.toContain(studentSafe([adapted])[0].id);
    expect(await handlers._alloFollowResourceLive(adapted, { awaitDelivery: true })).toBe(true);
    const sentId = mailbox ? deps._mbFollowResource.mock.calls[0][0].id : deps.updateDoc.mock.calls[0][1].currentResourceId;
    expect(pack.find(item => item.id === sentId)?.data).toBe(adapted.data);
  });

  it.each([true, false])('opens the adaptation after a manual Mailbox push (explicit target=%s)', async explicit => {
    const { deps, handlers } = teacher(true);
    await handlers.pushResourceToMailbox(explicit ? adapted : undefined, { silentTeacher: true });
    const sent = deps._mbPushOneResource.mock.calls[0][0];
    const { resource } = await window.AlloModules.LiveAac.prepareMailboxResource(sent, {
      sanitizeHistoryForCloud: window.sanitizeHistoryForCloud, stripUndefined: window.stripUndefined, audioChannel: 'live',
    });
    const { receive, deliver } = student({});
    const open = receive.setPendingQrAssignmentResource, history = receive.hydratedHistoryRef;
    await deliver(resource, true);
    expect(open).toHaveBeenCalledWith(expect.objectContaining({ id: adapted.id, data: adapted.data }));
    expect(history.current[0]).toBe(open.mock.calls[0][0]);
    expect(JSON.stringify(history.current)).not.toContain('PRIVATE');
  });

  it('never substitutes a different resource for an explicitly excluded target', async () => {
    const { deps, handlers } = teacher(true);
    const privateItem = { id: 'private', type: 'persona-session', data: 'PRIVATE' };
    expect(handlers._alloFollowResourceLive(privateItem)).toBe(false);
    await handlers.pushResourceToMailbox(privateItem, { silentTeacher: true });
    expect(deps._mbFollowResource).not.toHaveBeenCalled();
    expect(deps._mbPushOneResource).not.toHaveBeenCalled();
  });
});

describe('Mailbox activities and reading targets arriving before the quiet resource', () => {
  it.each([
    ['group', { roster: { learner: { groupId: 'blue' } }, groups: { blue: { resourceId: 'adapted-5', resourceAt: 45 } } }],
    ['individual', { roster: { learner: { resourceId: 'adapted-5', resourceAt: 46 } } }],
  ])('consumes a %s delivery even if the student already has that reading open', async (_, target) => {
    const { receive, route, deliver } = student({ mode: 'async', ...target });
    receive.currentGenContentIdRef.current = adapted.id;
    receive.currentGenContentRevisionRef.current = adapted.data;
    await deliver(adapted);
    receive.currentGenContentIdRef.current = 'student-navigated-away';
    await route();
    expect(receive.setGeneratedContent).not.toHaveBeenCalled();
  });

  it.each(['async', 'sync'])('opens a matching late diagram only once in %s mode', async mode => {
    const diagram = { id: 'diagram', type: 'outline', data: { revision: 'r2' } };
    const { receive, route, deliver } = student({
      mode, currentResourceId: adapted.id,
      interactiveOrganizer: { type: 'venn', resourceId: diagram.id, resourceRevision: 'r2', activityId: 'venn1', armedAt: 1 },
    });
    await route();
    await deliver(original);
    expect(receive._alloMbStoreAndFire).not.toHaveBeenCalled();
    expect(receive.setGeneratedContent).not.toHaveBeenCalled();
    await deliver(diagram);
    expect(receive.setGeneratedContent).toHaveBeenCalledExactlyOnceWith(diagram);
    receive.currentGenContentIdRef.current = 'student-navigated-away';
    await route();
    expect(receive.setGeneratedContent).toHaveBeenCalledOnce();
  });

  it.each([
    ['class', { mode: 'sync', currentResourceId: 'adapted-5' }],
    ['group', { mode: 'async', roster: { learner: { groupId: 'blue' } }, groups: { blue: { resourceId: 'adapted-5', resourceAt: 45 } } }],
    ['individual', { mode: 'async', roster: { learner: { resourceId: 'adapted-5', resourceAt: 46 } } }],
  ])('repairs an open blank %s reading without reopening unchanged text', async (_, session) => {
    const { receive, route, deliver } = student(session);
    receive.currentGenContentIdRef.current = adapted.id;
    receive.currentGenContentRevisionRef.current = '';
    await route();
    await deliver(adapted);
    expect(receive.setGeneratedContent).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: adapted.id, data: adapted.data }));
    receive.currentGenContentRevisionRef.current = adapted.data;
    await route();
    expect(receive.setGeneratedContent).toHaveBeenCalledOnce();
  });
});
