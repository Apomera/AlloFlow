// Roster linkage + year boundary (2026-08-23): one child, one identity.
//
//  - Finding 5: the same child could be keyed under a roster codename on one
//    path and a file-derived real name on another. Codenames are TWO fields —
//    "<Adjective> <Animal>" from StudentEntryModal's two dropdowns — so
//    matching tolerates case/spacing/punctuation via the host's
//    normalizeRosterSessionCodename convention, but ONLY on a unique hit.
//    Linking rewrites the row's name to the codename (every record lookup
//    keys off name, so no read path changed), records the alias so
//    re-imports auto-resolve, and merges the split records.
//  - Year boundary: download-everything archive, then an explicit clear-all
//    that keeps roster membership.
//
// All functions are EXECUTED out of the live sources, never hand-copied.

import { describe, it, expect, beforeAll } from 'vitest';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync } from './helpers/host_source.js';

let anti;
let ac;

beforeAll(() => {
  anti = readFileSync('AlloFlowANTI.txt', 'utf8');
  ac = readFileSync('student_analytics_module.js', 'utf8');
});

function braceBalanced(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return src.slice(open, i + 1); }
  }
  throw new Error('unbalanced region');
}

function extractDecl(src, marker) {
  const at = src.indexOf(marker);
  expect(at, `${marker} not found`).toBeGreaterThan(-1);
  return src.slice(at, src.indexOf('{', at)) + braceBalanced(src, src.indexOf('{', at)) + ';';
}

// 2026-12-13 (47369aed58): the handlers' toasts are localized through tr(), the module's own translator.
// Prepend the real one so a sliced handler resolves it the way the module does.
function withTranslator(fnSrc) {
  return extractDecl(ac, 'function _acWsText(t, key, fallback, params)') + ' var tr = _acWsText; ' + fnSrc;
}

describe('two-field codename resolution', () => {
  function loadResolver() {
    const helpers =
      extractDecl(ac, 'function _acNormalizeIdentityName(rawName)') +
      extractDecl(ac, 'async function _acIdentityLinkKey(rawName)') +
      extractDecl(ac, 'async function _acCanonicalStudentName(rawName, rosterKeyValue, identityLinksValue)');
    // eslint-disable-next-line no-new-func
    return new Function(helpers + ' return { resolve: _acCanonicalStudentName, keyFor: _acIdentityLinkKey };')();
  }
  const roster = {
    students: { 'Swift Falcon': {}, 'Quiet Heron': {}, 'Bright Owl': {} },
  };

  it('an exact codename passes through', async () => {
    expect(await loadResolver().resolve('Swift Falcon', roster, {})).toBe('Swift Falcon');
  });

  it('a fingerprinted Assessment Center link resolves after reload without a roster alias', async () => {
    const { resolve, keyFor } = loadResolver();
    const key = await keyFor('Marcus Reyes');
    expect(key).toMatch(/^(sha256|fallback-v1):[a-f0-9]+$/);
    expect(key.toLowerCase()).not.toContain('marcus');
    expect(await resolve('Marcus Reyes', roster, { [key]: 'Swift Falcon' })).toBe('Swift Falcon');
  });

  it('two-field variance (case, spacing, punctuation) resolves on a UNIQUE normalized match', async () => {
    const { resolve } = loadResolver();
    expect(await resolve('swift falcon', roster, {})).toBe('Swift Falcon');
    expect(await resolve('SwiftFalcon', roster, {})).toBe('Swift Falcon');
    expect(await resolve('swift_falcon', roster, {})).toBe('Swift Falcon');
    expect(await resolve('  Swift  Falcon ', roster, {})).toBe('Swift Falcon');
  });

  it('ambiguity refuses to guess', async () => {
    const ambiguous = { students: { 'Swift Falcon': {}, 'SWIFT falcon': {} } };
    expect(await loadResolver().resolve('swiftfalcon', ambiguous, {})).toBe('swiftfalcon');
  });

  it('an unknown real name passes through unchanged', async () => {
    const { resolve } = loadResolver();
    expect(await resolve('Jamie Alvarez', roster, {})).toBe('Jamie Alvarez');
    expect(await resolve('', roster, {})).toBe('');
    expect(await resolve('Anyone', null, {})).toBe('Anyone');
  });

  it('a stale link pointing at a removed roster student is ignored', async () => {
    const { resolve, keyFor } = loadResolver();
    const key = await keyFor('Marcus Reyes');
    const staleRoster = { students: { 'Quiet Heron': {} } };
    expect(await resolve('Marcus Reyes', staleRoster, { [key]: 'Swift Falcon' })).toBe('Marcus Reyes');
  });

  it('the import path awaits fingerprint resolution and marks roster-linked rows', () => {
    expect(ac).toContain('const canonicalName = await _acCanonicalStudentName(studentName, rosterKey, identityLinks);');
    expect(ac).toContain('name: canonicalName,');
    expect(ac).toContain('importedName: linkedToRoster ? null : studentName,');
    expect(ac).toContain('const linkedToRoster = !!(rosterKey && rosterKey.students');
    expect(ac).not.toContain('prev.importAliases');
  });
});

describe('host mergeStudentRecords', () => {
  function loadMerge() {
    const fnSrc = extractDecl(anti, 'const mergeStudentRecords = (fromName, toName) => {');
    const state = {
      probe: {
        'Marcus Reyes': [{ wcpm: 42, timestamp: 2000 }, { wcpm: 50, timestamp: '2026-08-20T00:00:00Z' }],
        'Swift Falcon': [{ wcpm: 38, timestamp: 1000 }],
      },
      logs: { 'Marcus Reyes': [{ id: 'a' }] },
      goals: { 'Marcus Reyes': { fluencyGoal: 80 }, 'Swift Falcon': { fluencyGoal: 90 } },
    };
    const writes = [];
    const wrap = (key) => (u) => { state[key] = typeof u === 'function' ? u(state[key]) : u; };
    // eslint-disable-next-line no-new-func
    const merge = new Function('setProbeHistory', 'setInterventionLogs', 'setRtiGoals', 'localStorage',
      fnSrc + ' return mergeStudentRecords;')(wrap('probe'), wrap('logs'), wrap('goals'), { setItem: (k, v) => writes.push([k, v]) });
    return { merge, state, writes };
  }

  it('folds the split identity into the codename, interleaved by time (numeric and ISO both)', () => {
    const { merge, state } = loadMerge();
    merge('Marcus Reyes', 'Swift Falcon');
    expect(state.probe['Marcus Reyes']).toBeUndefined();
    expect(state.probe['Swift Falcon'].map(p => p.wcpm)).toEqual([38, 42, 50]);
    expect(state.logs['Swift Falcon']).toHaveLength(1);
    // The codename's deliberately-set goal wins over the import's.
    expect(state.goals['Swift Falcon'].fluencyGoal).toBe(90);
    expect(state.goals['Marcus Reyes']).toBeUndefined();
  });

  it('no records under the from-name means no writes at all', () => {
    const { merge, writes } = loadMerge();
    merge('Nobody', 'Swift Falcon');
    expect(writes).toHaveLength(0);
  });

  it('self-merge and empty names are no-ops', () => {
    const { merge, writes, state } = loadMerge();
    merge('Swift Falcon', 'Swift Falcon');
    merge('', 'Swift Falcon');
    merge('Swift Falcon', '');
    expect(writes).toHaveLength(0);
    expect(state.probe['Swift Falcon']).toHaveLength(1);
  });
});

describe('module handleLinkImportedStudent', () => {
  const PARAMS = ['askStudentAnalyticsConfirmation', 'mergeStudentRecords', 'setExternalCBMScores',
    'setIdentityLinks', 'setRosterKey', 'setImportedStudents', 'selectedStudent', 'setSelectedStudent',
    'researchStudent', 'setResearchStudent', 'activeStudent', 'setActiveStudent', 'setProbeTargetStudent',
    // probeHistoryAll: the whole store, take-home results included (the undo snapshot must hold them too).
    'addToast', 't', 'localStorage', 'window', 'rosterKey', 'probeHistoryAll', 'interventionLogs', 'rtiGoals',
    'externalCBMScores', '_acIdentityLinkKey', '_acPersistableStudent', 'identityLinks',
    'safeSessionSetItem', 'AC_LINK_UNDO_KEY', 'setLastLinkUndo'];

  async function runLink(student, codename, confirmAnswer, world = {}) {
    const fnSrc = withTranslator(extractDecl(ac, 'const handleLinkImportedStudent = async (student, codename) => {'));
    const calls = { merges: [], toasts: [], repointed: [] };
    const fingerprint = 'sha256:' + 'a'.repeat(64);
    let cbm = world.cbm || { 'Marcus Reyes': [{ score: 88 }], 'Swift Falcon': [{ score: 91 }] };
    let links = world.identityLinks || {};
    let roster = world.roster || { students: { 'Swift Falcon': {} }, progressHistory: { 'Marcus Reyes': [{ date: '2026-05-01' }], 'Swift Falcon': [{ date: '2026-04-01' }] } };
    let imported = world.imported || [{ name: 'Marcus Reyes', filename: 'Marcus_Reyes.json', importedName: 'Marcus Reyes', stats: {} }, { name: 'Quiet Heron', stats: {} }];
    let selected = world.selectedStudent !== undefined ? world.selectedStudent : { name: 'Marcus Reyes', importedName: 'Marcus Reyes' };
    // eslint-disable-next-line no-new-func
    const link = new Function('student', 'codename', ...PARAMS,
      fnSrc + ' return handleLinkImportedStudent(student, codename);');
    await link(student, codename,
      async () => confirmAnswer,
      (from, to) => calls.merges.push([from, to]),
      (u) => { cbm = typeof u === 'function' ? u(cbm) : u; },
      (u) => { links = typeof u === 'function' ? u(links) : u; },
      (u) => { roster = typeof u === 'function' ? u(roster) : u; },
      (u) => { imported = typeof u === 'function' ? u(imported) : u; },
      selected,
      (u) => { selected = typeof u === 'function' ? u(selected) : u; },
      world.researchStudent !== undefined ? world.researchStudent : 'Marcus Reyes',
      (v) => calls.repointed.push(['research', v]),
      world.activeStudent !== undefined ? world.activeStudent : 'Marcus Reyes',
      (v) => calls.repointed.push(['active', v]),
      (v) => calls.repointed.push(['probeTarget', v]),
      (msg, level) => calls.toasts.push({ msg, level }),
      () => undefined,
      { setItem: () => {} },
      { dispatchEvent: () => {} },
      roster,
      world.probe || { 'Marcus Reyes': [{ wcpm: 42 }] },
      world.logs || {},
      world.goals || {},
      cbm,
      async () => fingerprint,
      (st) => ({ ...st, restored: true }),
      links,
      (k, v) => { calls.undoSaved = { k, v }; },
      'undo-key',
      (snap) => { calls.undoState = snap; },
    );
    return { calls, cbm, links, fingerprint, roster, imported, selected };
  }

  it('a confirmed link merges, fingerprints, rekeys the row, and repoints every selection', async () => {
    const { calls, cbm, links, fingerprint, roster, imported, selected } = await runLink({ name: 'Marcus Reyes' }, 'Swift Falcon', true);
    expect(calls.merges).toEqual([['Marcus Reyes', 'Swift Falcon']]);
    expect(cbm['Marcus Reyes']).toBeUndefined();
    expect(cbm['Swift Falcon'].map(e => e.score).sort()).toEqual([88, 91]);
    expect(links).toEqual({ [fingerprint]: 'Swift Falcon' });
    expect(roster).not.toHaveProperty('importAliases');
    expect(roster.progressHistory['Marcus Reyes']).toBeUndefined();
    expect(roster.progressHistory['Swift Falcon'].map(s => s.date)).toEqual(['2026-04-01', '2026-05-01']);
    const row = imported.find(s => s.name === 'Swift Falcon');
    expect(row).toMatchObject({ importedName: null, filename: null, linkedToRoster: true });
    expect(imported.find(s => s.name === 'Marcus Reyes')).toBeUndefined();
    expect(imported.find(s => s.name === 'Quiet Heron')).toBeDefined();
    expect(selected).toMatchObject({ name: 'Swift Falcon', importedName: null, linkedToRoster: true });
    expect(calls.repointed).toEqual(expect.arrayContaining([['research', 'Swift Falcon'], ['active', 'Swift Falcon'], ['probeTarget', 'Swift Falcon']]));
    expect(calls.toasts.some(x => x.level === 'success')).toBe(true);
    expect(calls.undoState).toBeDefined();
    expect(calls.undoState.fromName).toBe('Marcus Reyes');
    expect(calls.undoState.toName).toBe('Swift Falcon');
    expect(calls.undoState.identityKey).toBe(fingerprint);
    expect(calls.undoState.priorLink).toBe(null);
    expect(calls.undoState.stores.alloflow_probe_history.from).toEqual([{ wcpm: 42 }]);
    expect(calls.undoState.stores.alloflow_external_cbm.to).toEqual([{ score: 91 }]);
    expect(calls.undoSaved.k).toBe('undo-key');
    expect(calls.undoSaved.v).toContain('Marcus Reyes');
  });

  it('cancel changes nothing', async () => {
    const { calls, cbm, imported, links } = await runLink({ name: 'Marcus Reyes' }, 'Swift Falcon', false);
    expect(calls.merges).toHaveLength(0);
    expect(cbm['Marcus Reyes']).toBeDefined();
    expect(imported.find(s => s.name === 'Marcus Reyes')).toBeDefined();
    expect(links).toEqual({});
  });

  it('empty codename and already-linked are early no-ops (no confirmation shown)', async () => {
    const a = await runLink({ name: 'Marcus Reyes' }, '', true);
    expect(a.calls.merges).toHaveLength(0);
    const b = await runLink({ name: 'Swift Falcon' }, 'Swift Falcon', true);
    expect(b.calls.merges).toHaveLength(0);
    expect(b.calls.toasts).toHaveLength(0);
  });
});

describe('year boundary', () => {
  it('the archive carries every store plus the durable roster projection', () => {
    // 2026-11-17: _acPersistableStudent keeps screening records through _acKeptScreening (2026-11-13).
    const helpers = extractDecl(ac, 'function _acTrimStudentData(data)') + extractDecl(ac, 'function _acKeptScreening(list)') + extractDecl(ac, 'function _acPersistableStudent(s)');
    // `() => ({...})` — the brace-balanced slice ends at the object's close,
    // so restore the arrow's wrapping paren before the terminator.
    const at = ac.indexOf('const buildYearArchive = () => (');
    expect(at).toBeGreaterThan(-1);
    const fnSrc = ac.slice(at, ac.indexOf('{', at)) + braceBalanced(ac, ac.indexOf('{', at)) + ');';
    // eslint-disable-next-line no-new-func
    // The archive reads the whole store (probeHistoryAll): a take-home result is a record too.
    const build = new Function('probeHistoryAll', 'interventionLogs', 'rtiGoals', 'externalCBMScores', 'rosterKey', 'importedStudents',
      helpers + fnSrc + ' return buildYearArchive;')(
      { Falcon: [{ wcpm: 42 }, { activity: 'math_dcpm', dcpm: 21, home: true, source: 'take_home_file' }] }, { Falcon: [] }, {}, { Falcon: [] },
      { progressHistory: { Falcon: [{ date: '2026-05-01' }] } },
      [{ name: 'Falcon', stats: {} }, { name: 'Ghost', isLive: true, stats: {} }],
    );
    const archive = build();
    expect(archive.schemaVersion).toBe(1);
    expect(archive.probeHistory.Falcon).toHaveLength(2);
    expect(archive.progressHistory.Falcon).toHaveLength(1);
    expect(archive.importedStudents.map(s => s.name)).toEqual(['Falcon']); // live rows excluded
    expect(archive.importedStudents[0].restored).toBe(true);
  });

  it('linked durable rows omit the original name and filename', () => {
    const helpers = extractDecl(ac, 'function _acTrimStudentData(data)') + extractDecl(ac, 'function _acKeptScreening(list)') + extractDecl(ac, 'function _acPersistableStudent(s)');
    // eslint-disable-next-line no-new-func
    const persist = new Function(helpers + ' return _acPersistableStudent;')();
    const linked = persist({
      id: 'row-1', name: 'Swift Falcon', importedName: 'Marcus Reyes',
      filename: 'Marcus_Reyes.json', linkedToRoster: true, stats: {},
    });
    expect(linked).toMatchObject({
      name: 'Swift Falcon', importedName: null, filename: null, nickname: null, linkedToRoster: true,
    });
    expect(JSON.stringify(linked)).not.toContain('Marcus');
    const unlinked = persist({ name: 'Marcus Reyes', importedName: 'Marcus Reyes', filename: 'Marcus.json', stats: {} });
    expect(unlinked.importedName).toBe('Marcus Reyes');
    expect(unlinked.linkedToRoster).toBe(false);
  });


  it('host clearAllStudentRecords empties and flushes all three stores', () => {
    const fnSrc = extractDecl(anti, 'const clearAllStudentRecords = () => {');
    const state = { probe: { A: [] }, logs: { A: [] }, goals: { A: {} } };
    const writes = [];
    const wrap = (key) => (u) => { state[key] = typeof u === 'function' ? u(state[key]) : u; };
    // eslint-disable-next-line no-new-func
    new Function('setProbeHistory', 'setInterventionLogs', 'setRtiGoals', 'localStorage',
      fnSrc + ' return clearAllStudentRecords;')(wrap('probe'), wrap('logs'), wrap('goals'), { setItem: (k, v) => writes.push([k, v]) })();
    expect(state).toEqual({ probe: {}, logs: {}, goals: {} });
    expect(writes.map(([k]) => k).sort()).toEqual(['alloflow_intervention_logs', 'alloflow_probe_history', 'alloflow_rti_goals']);
    expect(writes.every(([, v]) => v === '{}')).toBe(true);
  });

  it('the module clear keeps roster MEMBERSHIP while clearing snapshots, links, and undo data', async () => {
    const fnSrc = withTranslator(extractDecl(ac, 'const handleClearAllStudentRecords = async () => {'));
    let roster = { students: { 'Swift Falcon': {} }, learnerIds: { 'Swift Falcon': 'LRN-1' }, progressHistory: { 'Swift Falcon': [{}] } };
    let cbm = { 'Swift Falcon': [{}] };
    let imported = [{ name: 'Swift Falcon', stats: {} }];
    let links = { ['sha256:' + 'a'.repeat(64)]: 'Swift Falcon' };
    let undoState = { fromName: 'Marcus Reyes' };
    let takeHomeLabels = { ['sha256:' + 'b'.repeat(64)]: 'Swift Falcon' };
    const cleared = [];
    const localRemoved = [];
    const sessionRemoved = [];
    // eslint-disable-next-line no-new-func
    const run = new Function('listRecordIdentities', 'askStudentAnalyticsConfirmation', 'clearAllStudentRecords',
      'setExternalCBMScores', 'setRosterKey', 'setImportedStudents', 'setSelectedStudent', 'setResearchStudent',
      'setActiveStudent', 'setProbeTargetStudent', 'setRecordsRemovalTarget', 'addToast', 't', 'localStorage', 'window',
      'setIdentityLinks', 'safeRemoveItem', 'AC_IDENTITY_LINK_STORE_KEY', 'AC_ROSTER_STORE_KEY',
      'safeSessionRemoveItem', 'AC_LINK_UNDO_KEY', 'setLastLinkUndo',
      'setThLabels', 'setThPreview', 'AC_TH_LABEL_STORE_KEY',
      fnSrc + ' return handleClearAllStudentRecords();');
    await run(
      () => ['Swift Falcon'],
      async () => true,
      () => cleared.push('host'),
      (u) => { cbm = typeof u === 'function' ? u(cbm) : u; },
      (u) => { roster = typeof u === 'function' ? u(roster) : u; },
      (u) => { imported = typeof u === 'function' ? u(imported) : u; },
      () => cleared.push('selected'), () => cleared.push('research'),
      () => cleared.push('active'), () => cleared.push('probeTarget'), () => cleared.push('target'),
      () => {}, () => undefined, { setItem: () => {} }, { dispatchEvent: () => {} },
      (u) => { links = typeof u === 'function' ? u(links) : u; },
      (key) => localRemoved.push(key), 'identity-key', 'roster-key',
      (key) => sessionRemoved.push(key), 'undo-key',
      (u) => { undoState = u; },
      (u) => { takeHomeLabels = u; }, () => cleared.push('takeHomePreview'), 'take-home-labels-key',
    );
    // The teacher's take-home learner choices go with the records.
    expect(takeHomeLabels).toEqual({});
    expect(localRemoved).toContain('take-home-labels-key');
    expect(cleared).toContain('host');
    expect(cbm).toEqual({});
    expect(imported).toEqual([]);
    expect(links).toEqual({});
    expect(undoState).toBeNull();
    expect(localRemoved).toEqual(expect.arrayContaining(['identity-key', 'roster-key', 'undo-key']));
    expect(sessionRemoved).toEqual(['undo-key']);
    expect(roster.students).toEqual({ 'Swift Falcon': {} });
    expect(roster.learnerIds).toEqual({ 'Swift Falcon': 'LRN-1' });
    expect(roster.progressHistory).toEqual({});
    expect(roster).not.toHaveProperty('importAliases');
  });

  it('the wiring: props reach the module, and the table has the link column', () => {
    expect(anti).toContain('mergeStudentRecords={mergeStudentRecords}');
    expect(anti).toContain('clearAllStudentRecords={clearAllStudentRecords}');
    expect(ac).toContain("t('class_analytics.roster_link') || 'Roster link'");
    expect(ac).toContain("'Roster link for ' + student.name");
    expect(ac).toContain('AlloFlow_Student_Records_Archive_CONFIDENTIAL_');
  });
});

describe('one-step link undo', () => {
  const fingerprint = 'sha256:' + 'a'.repeat(64);
  const UNDO_PARAMS = ['lastLinkUndo', 'askStudentAnalyticsConfirmation', 'setIdentityLinks', 'setRosterKey',
    'setImportedStudents', 'addToast', 't', 'localStorage', 'window', 'safeSessionRemoveItem',
    'safeRemoveItem', 'AC_LINK_UNDO_KEY', 'setLastLinkUndo'];

  function makeSnap() {
    return {
      at: Date.now(), fromName: 'Marcus Reyes', toName: 'Swift Falcon', rowId: 'row-1',
      identityKey: fingerprint, priorLink: null,
      row: { id: 'row-1', name: 'Marcus Reyes', importedName: 'Marcus Reyes', stats: {}, restored: true },
      stores: {
        alloflow_probe_history: { from: [{ wcpm: 42 }], to: [{ wcpm: 38 }] },
        alloflow_intervention_logs: { from: [{ id: 'a' }] },
        alloflow_rti_goals: { to: { fluencyGoal: 90 } },
        alloflow_external_cbm: { from: [{ score: 88 }], to: [{ score: 91 }] },
      },
      progressHistory: { from: [{ date: '2026-05-01' }], to: [{ date: '2026-04-01' }] },
    };
  }

  async function runUndo(snap, confirmAnswer) {
    const fnSrc = withTranslator(extractDecl(ac, 'const handleUndoLastLink = async () => {'));
    const backing = {
      alloflow_probe_history: JSON.stringify({ 'Swift Falcon': [{ wcpm: 38 }, { wcpm: 42 }] }),
      alloflow_intervention_logs: JSON.stringify({ 'Swift Falcon': [{ id: 'a' }] }),
      alloflow_rti_goals: JSON.stringify({ 'Swift Falcon': { fluencyGoal: 90 } }),
      alloflow_external_cbm: JSON.stringify({ 'Swift Falcon': [{ score: 91 }, { score: 88 }] }),
    };
    const fakeLS = {
      getItem: (k) => (k in backing ? backing[k] : null),
      setItem: (k, v) => { backing[k] = v; },
    };
    let links = { [fingerprint]: 'Swift Falcon' };
    let roster = { students: { 'Swift Falcon': {} }, progressHistory: { 'Swift Falcon': [{ date: '2026-04-01' }, { date: '2026-05-01' }] } };
    let imported = [{ id: 'row-1', name: 'Swift Falcon', importedName: null, filename: null, linkedToRoster: true, stats: {} }];
    const events = [];
    const calls = { toasts: [], cleared: false, sessionRemoved: [], localRemoved: [] };
    // eslint-disable-next-line no-new-func
    const run = new Function(...UNDO_PARAMS, fnSrc + ' return handleUndoLastLink();');
    await run(
      snap,
      async () => confirmAnswer,
      (u) => { links = typeof u === 'function' ? u(links) : u; },
      (u) => { roster = typeof u === 'function' ? u(roster) : u; },
      (u) => { imported = typeof u === 'function' ? u(imported) : u; },
      (msg, level) => calls.toasts.push({ msg, level }),
      () => undefined,
      fakeLS,
      { dispatchEvent: (e) => events.push(e && e.type) },
      (key) => calls.sessionRemoved.push(key),
      (key) => calls.localRemoved.push(key),
      'undo-key',
      (v) => { if (v === null) calls.cleared = true; },
    );
    return { backing, links, roster, imported, events, calls };
  }

  it('restores every store slice, the fingerprint map, and the original row exactly', async () => {
    const { backing, links, roster, imported, events, calls } = await runUndo(makeSnap(), true);
    expect(JSON.parse(backing.alloflow_probe_history)).toEqual({ 'Marcus Reyes': [{ wcpm: 42 }], 'Swift Falcon': [{ wcpm: 38 }] });
    expect(JSON.parse(backing.alloflow_intervention_logs)).toEqual({ 'Marcus Reyes': [{ id: 'a' }] });
    expect(JSON.parse(backing.alloflow_rti_goals)).toEqual({ 'Swift Falcon': { fluencyGoal: 90 } });
    expect(JSON.parse(backing.alloflow_external_cbm)).toEqual({ 'Marcus Reyes': [{ score: 88 }], 'Swift Falcon': [{ score: 91 }] });
    expect(links).toEqual({});
    expect(roster).not.toHaveProperty('importAliases');
    expect(roster.progressHistory).toEqual({ 'Marcus Reyes': [{ date: '2026-05-01' }], 'Swift Falcon': [{ date: '2026-04-01' }] });
    expect(imported[0].name).toBe('Marcus Reyes');
    expect(imported[0].importedName).toBe('Marcus Reyes');
    expect(events).toContain('alloflow:study-bundle-imported');
    expect(calls.sessionRemoved).toEqual(['undo-key']);
    expect(calls.localRemoved).toEqual(['undo-key']);
    expect(calls.cleared).toBe(true);
    expect(calls.toasts.some(x => x.level === 'success')).toBe(true);
  });

  it('cancel keeps the merged world and its fingerprint link', async () => {
    const { backing, links, roster } = await runUndo(makeSnap(), false);
    expect(JSON.parse(backing.alloflow_probe_history)['Swift Falcon']).toHaveLength(2);
    expect(links[fingerprint]).toBe('Swift Falcon');
    expect(roster).not.toHaveProperty('importAliases');
  });

  it('no snapshot means a silent no-op', async () => {
    const { calls } = await runUndo(null, true);
    expect(calls.toasts).toHaveLength(0);
  });

  it('the undo row discloses its scope and expires instead of persisting', () => {
    expect(ac).toContain("'\\u21A9 Undo last link'");
    expect(ac).toContain('use this immediately after a mistaken link, not as a general unlink');
    expect(ac).toContain('available in this tab for up to 30 minutes');
    expect(ac).toContain('safeSessionSetItem(AC_LINK_UNDO_KEY');
    expect(ac).not.toContain('safeSetItem(AC_LINK_UNDO_KEY');
  });
});
