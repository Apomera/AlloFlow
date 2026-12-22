// A lesson-audit fix used to write a rewritten passage over a preserved original's card, which then read
// "Reading text (original unavailable)". The original is put back and the rewrite becomes its own reading.
import fs from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

let Context;
const TEXT = 'The sun makes power.\nPanels catch it.';
const REWRITE = 'Le soleil produit de l’énergie.';
beforeAll(() => {
  window.AlloModules = window.AlloModules || {};
  new Function(fs.readFileSync('instructional_context_module.js', 'utf8'))();
  Context = window.AlloModules.InstructionalContext;
});
const analysis = { id: 'src', type: 'analysis', title: 'Solar power', unitId: 'u', data: { originalText: TEXT } };
function original(extra = {}) {
  const snapshot = Context.createSourceSnapshot(TEXT, { sourceArtifactId: 'src', language: 'English', capturedAt: '2026-12-01T00:00:00Z' });
  return { ...Context.createSupportedReading(snapshot, { id: 'original-a', title: 'Solar power — Original with supports', config: { grade: '7th Grade' }, sourceFamilyId: 'src', unitId: 'u' }), _artifactInstanceId: 'artifact-original1', ...extra };
}
// What the released audit fix does to the card (audit_remediator_module.js).
const overwrite = (item) => ({ ...item, data: REWRITE, meta: '7th Grade - French', title: 'Adapted Text (7th Grade)', lastRemediatedAt: 1765400000000,
  previousVersions: [{ data: item.data, meta: item.meta, title: item.title }] });

describe('a preserved original overwritten by an audit fix', () => {
  it('is named for what happened while its original text is still saved', () => {
    expect(Context.getReadingArtifactLabel(overwrite(original()))).toBe('Original was changed');
    expect(Context.getReadingArtifactLabel({ ...overwrite(original()), sourceSnapshot: null })).toBe('Reading text (original unavailable)');
  });

  it('gets its text, title and main-reading role back, and keeps the rewrite as a supporting reading', () => {
    const before = original();
    const changed = overwrite(before);
    const result = Context.repairChangedOriginals([analysis, changed, { id: 'q', type: 'quiz' }], { updatedAt: '2026-12-10T22:00:00Z' });
    expect(result.items.map((item) => item.id)).toEqual(['src', 'original-a', 'rewrite-original-a', 'q']);
    const [, restored, rewrite] = result.items;
    expect(Context.isSupportedOriginal(restored)).toBe(true);
    expect(restored).toMatchObject({ title: before.title, _artifactInstanceId: 'artifact-original1', updatedAt: '2026-12-10T22:00:00Z' });
    expect(Context.getReadingArtifactLabel(restored) + ' · ' + Context.getReadingRoleLabel(restored)).toBe('Original with supports · Main reading');
    for (const key of ['previousVersions', 'lastRemediatedAt', 'meta']) expect(restored, key).not.toHaveProperty(key);
    expect(rewrite).toMatchObject({ type: 'simplified', data: REWRITE, title: 'Adapted Text (7th Grade)', meta: '7th Grade - French', unitId: 'u', config: { language: 'French', grade: '7th Grade' } });
    expect(rewrite).not.toHaveProperty('_artifactInstanceId');
    expect(Context.getReadingArtifactLabel(rewrite) + ' · ' + Context.getReadingRoleLabel(rewrite)).toBe('Adapted text · Supporting reading');
    expect(Context.sameReadingSourceFamily(rewrite, restored)).toBe(true);
    expect(Context.getSourceSnapshot(rewrite).text).toBe(TEXT);
    expect(changed.data, 'the input is not mutated').toBe(REWRITE);
  });

  it('is settled after one repair, and an older save of the card does not add the rewrite twice', () => {
    const changed = overwrite(original());
    const once = Context.repairChangedOriginals([analysis, changed]).items;
    expect(Context.repairChangedOriginals(once).items).toBe(once);
    const again = Context.repairChangedOriginals(once.map((item) => item.id === 'original-a' ? changed : item));
    expect(again.addedIds).toEqual([]);
    expect(again.items.map((item) => item.id)).toEqual(['src', 'original-a', 'rewrite-original-a']);
  });

  it('becomes just the rewrite when the original was already reopened as another card', () => {
    const reopened = original({ id: 'original-b', _artifactInstanceId: 'artifact-original2' });
    const { items } = Context.repairChangedOriginals([analysis, overwrite(original()), reopened]);
    expect(items.map((item) => [item.id, Context.getReadingArtifactLabel(item)])).toEqual([['src', 'Source analysis'], ['original-a', 'Adapted text'], ['original-b', 'Original with supports']]);
    expect(items[1]._artifactInstanceId).toBe('artifact-original1');
  });

  it('adds no card when the text only differs in spacing or in how it was saved', () => {
    for (const data of [TEXT.replace('\n', '\r\n  '), JSON.stringify(TEXT), '']) {
      const { items } = Context.repairChangedOriginals([original({ data })]);
      expect(items.map((item) => item.id)).toEqual(['original-a']);
      expect(Context.isSupportedOriginal(items[0])).toBe(true);
    }
  });

  it('leaves healthy, adapted, shortened and unrecoverable readings alone', () => {
    const list = [analysis, original(), { id: 'a', type: 'simplified', data: 'Easy text' }, { ...overwrite(original()), sourceSnapshot: undefined },
      { ...overwrite(original()), syncTruncated: true },
      { ...overwrite(original()), readingPreservation: { status: 'unavailable', reason: 'live-session-size-limit' } },
      { id: 'a2', type: 'simplified', data: 'Not designated yet', sourceSnapshot: original().sourceSnapshot, instructionalText: { form: 'adapted', role: 'unspecified', designationSource: 'legacy-inferred' } }, null];
    const result = Context.repairChangedOriginals(list);
    expect(result.items).toBe(list);
    expect(result.changedIds).toEqual([]);
  });
});

it('still works after the card was saved and reopened, once or many times', () => {
  new Function(fs.readFileSync('firestore_sync_module.js', 'utf8'))();
  const cloud = (items) => window.hydrateHistory(window.sanitizeHistoryForCloud(items));
  const first = cloud([overwrite(original())]);
  expect(Context.getReadingArtifactLabel(first[0]), 'the loader had called it "Original unavailable"').toBe('Original was changed');
  // The device save writes neither the mismatch note nor the older versions.
  const deviceSave = ({ readingPreservation, readingSourceAvailability, previousVersions, lastRemediatedAt, ...kept }) => kept;
  for (const saved of [first, cloud(first), window.hydrateHistory(first.map(deviceSave))]) {
    const { items } = Context.repairChangedOriginals(saved);
    expect(items.map((item) => item.id)).toEqual(['original-a', 'rewrite-original-a']);
    expect(items.map((item) => item.data)).toEqual([TEXT, REWRITE]);
    expect(items.map((item) => Context.getReadingArtifactLabel(item) + ' · ' + Context.getReadingRoleLabel(item))).toEqual(['Original with supports · Main reading', 'Adapted text · Supporting reading']);
    const reopened = cloud(items);
    expect(Context.repairChangedOriginals(reopened).changedIds).toEqual([]);
    expect(Context.isSupportedOriginal(reopened[0])).toBe(true);
  }
});

describe('the repair in the app', () => {
  const shell = fs.readFileSync('AlloFlowANTI.txt', 'utf8');
  const start = indexOfOrThrow(shell, '  const _readingRepairReady =');
  const END = '[history, isTeacherMode, isProcessing, _readingRepairReady]);';
  const code = shell.slice(start, indexOfOrThrow(shell, END, { from: start }) + END.length);
  function run(list, { isTeacherMode = true, isProcessing = false, blocked = false, open = list[0] } = {}) {
    const state = {}, addToast = vi.fn();
    const Effect = new Function('React', 'useEffect', 'isTeacherMode', 'isProcessing', 'supportDraftSessionRef', 'addToast', 't', 'state', 'first', 'open',
      'return function(){ const [history,setHistory]=React.useState(first),[gc,setGeneratedContent]=React.useState(open); state.history=history; state.open=gc;\n' + code + '\nreturn null; }')(
      React, React.useEffect, isTeacherMode, isProcessing, { current: { blocked: () => blocked } }, addToast, () => '', state, list, open);
    const root = ReactDOMClient.createRoot(document.createElement('div'));
    act(() => root.render(React.createElement(Effect)));
    act(() => root.unmount());
    return { ...state, addToast };
  }

  it('repairs the lesson and the open reading, and tells the teacher once', () => {
    expect(start).toBeGreaterThan(0);
    const { history, open, addToast } = run([overwrite(original())]);
    expect(history.map((item) => item.id)).toEqual(['original-a', 'rewrite-original-a']);
    expect(open.data).toBe(TEXT);
    expect(addToast).toHaveBeenCalledTimes(1);
    expect(addToast.mock.calls[0][0]).toContain('Your original reading is back');
  });

  it('waits for students, running work and unsaved word help, and is silent on a healthy lesson', () => {
    for (const options of [{ isTeacherMode: false }, { isProcessing: true }, { blocked: true }]) expect(run([overwrite(original())], options).history).toHaveLength(1);
    const healthy = [original()];
    const result = run(healthy);
    expect(result.history).toBe(healthy);
    expect(result.addToast).not.toHaveBeenCalled();
  });

  it('has its message in the language file', () => {
    const ui = JSON.parse(fs.readFileSync('ui_strings.js', 'utf8'));
    expect(ui.toasts.original_reading_restored).toContain('Your original reading is back');
  });
});
