import { describe, expect, it } from 'vitest';
// Host files are read through the helper so handlers moved to host_handlers_source.jsx
// (wave 6, 2026-11-16) are found where they used to be.
import { readFileSync } from './helpers/host_source.js';
import { resolve } from 'node:path';

// Since waves 2-5 (2026-09-13) the recovery dialog lives in view_canvas_recovery_dialog_source.jsx and
// most workspace handlers in host_handlers_source.jsx, where host bindings read as __d.<name> and
// the host keeps one-line shims. For these text pins: drop the shim lines (so a name lookup finds
// the real body, appended below) and normalize the module bodies back to the host spelling.
const stripHostShims = (text) => text.replace(/^[ \t]*(?:const|let|async function|function) [\w$]+[^\n]*_alloHostHandlers\(\)[^\n]*\n/gm, '');
const hostSpelling = (text) => text.replace(/\b([A-Za-z_$][\w$]*): __d\.\1\b/g, '$1').replace(/__d\./g, '');
const dialogSource = readFileSync(resolve(process.cwd(), 'view_canvas_recovery_dialog_source.jsx'), 'utf8');
const handlerBodies = hostSpelling(readFileSync(resolve(process.cwd(), 'host_handlers_source.jsx'), 'utf8'));
const anti = stripHostShims(readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8')) /* extracted-sources appended 2026-07-20 */ + ['misc_handlers_source.jsx','view_export_preview_source.jsx','udl_chat_source.jsx'].map(f => readFileSync(resolve(process.cwd(), f), 'utf8')).join('\n') + '\n' + dialogSource + '\n' + handlerBodies;
const historyPanel = readFileSync(resolve(process.cwd(), 'view_history_panel_source.jsx'), 'utf8');

function loadRecoveryHelpers() {
  const start = anti.indexOf('const ALLO_WORKSPACE_RECOVERY = (() => {');
  const endMarker = '\n\nconst _alloGetCanvasDeviceStorage';
  const end = anti.indexOf(endMarker, start);
  if (start < 0 || end < 0) throw new Error('Recovery helper block not found');
  const source = anti.slice(start, end) + '\nreturn { recovery: ALLO_WORKSPACE_RECOVERY, createStudentProjectSettings: _alloCreateDefaultStudentProjectSettings, normalizeStudentProjectSettings: _alloNormalizeStudentProjectSettings, captureSelAuthoringState: _alloCaptureCanvasSelAuthoringState, applySelAuthoringState: _alloApplyCanvasSelAuthoringState };';
  return new Function(source)();
}

const recoveryHelpers = loadRecoveryHelpers();
const recovery = recoveryHelpers.recovery;

function snapshot(id, savedAt, count = 1) {
  return {
    version: 1,
    id,
    title: 'Workspace ' + id,
    savedAt,
    assetPolicy: 'full',
    workspace: {
      history: Array.from({ length: count }, (_, index) => ({
        id: id + '-resource-' + index,
        type: 'quiz',
        title: 'Resource ' + index,
        data: { index }
      })),
      units: [{ id: 'unit-1', name: 'Unit One' }],
      activeResourceId: id + '-resource-' + (count - 1),
      activeView: 'quiz'
    }
  };
}

describe('Canvas workspace recovery helpers', () => {
  it('keeps overlays on their saved copy and recovers just one page from a flat list', () => {
    const start = anti.indexOf('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY');
    const end = anti.indexOf('// END ALLO_ARTIFACT_INSTANCE_IDENTITY', start);
    const { api, overlays } = new Function('window', anti.slice(start, end) +
      '\nreturn { api: window.AlloArtifactIdentity, overlays: _alloCanvasAnnotations };')({});
    const rows = api.normalizeArtifactInstanceIds([{ id: 'task', type: 'quiz' }, { id: 'task', type: 'quiz' }, { id: 'sheet', type: 'math' }]);
    const [first, second, math] = rows.map(api.getArtifactResponseId);
    const note = { author: 'student', text: 'my response' };
    const work = { [first]: { annotations: [note] }, [second]: { annotations: [note, { author: 'teacher' }] } };
    const byResource = { [first]: [], sheet: ['old worksheet'], gone: ['unrelated'] };
    expect(overlays(rows, byResource, work, rows[0], ['old'])).toEqual({ [first]: [], [second]: [note], [math]: ['old worksheet'] });
    expect(overlays(rows, null, {}, rows[1], ['old'])).toEqual({ [second]: ['old'] });
    expect(overlays(rows, null, {}, null, ['orphan'])).toEqual({});
    expect(byResource).toEqual({ [first]: [], sheet: ['old worksheet'], gone: ['unrelated'] });
  });
  it('retains a complete resource pack beyond the old 50-item cache cap', () => {
    const full = snapshot('full', '2026-07-18T12:00:00.000Z', 60);
    const store = recovery.upsert(recovery.emptyStore(), full);
    expect(store.snapshots).toHaveLength(1);
    expect(store.snapshots[0].workspace.history).toHaveLength(60);
    expect(store.snapshots[0].workspace.history.map(item => item.id)).toEqual(
      full.workspace.history.map(item => item.id)
    );
    expect(store.snapshots[0].workspace.units).toEqual(full.workspace.units);
    expect(store.snapshots[0].workspace.activeResourceId).toBe('full-resource-59');
  });

  // Standard keeps a generous count cap while the byte budget remains the
  // primary storage constraint. Start Fresh stays nondestructive until the cap.
  it('keeps up to MAX_SNAPSHOTS workspaces, newest first, so Start Fresh is nondestructive', () => {
    expect(recovery.MAX_SNAPSHOTS).toBe(20);
    let store = recovery.emptyStore();
    const ids = Array.from({ length: 21 }, (_, index) => 'w' + (index + 1));
    ids.forEach((id, index) => {
      store = recovery.upsert(store, snapshot(id, new Date(Date.UTC(2026, 6, 1, 0, index)).toISOString()));
    });
    expect(store.snapshots).toHaveLength(20);
    expect(store.snapshots.map(item => item.id)).toEqual(Array.from({ length: 20 }, (_, index) => 'w' + (21 - index)));
    expect(store.snapshots.some(item => item.id === 'w1')).toBe(false);
  });

  describe('byte-aware eviction: a tight device drops the OLDEST workspace', () => {
    // The failure this prevents: without a size budget, the browser refuses the
    // write and the save-site ladder strips karaoke audio out of the snapshot
    // BEING SAVED — silently losing read-aloud the teacher just vetted.
    const heavy = (id, savedAt, bytes) => {
      const snap = snapshot(id, savedAt);
      snap.approximateBytes = bytes;
      return snap;
    };
    const MB = 1024 * 1024;

    it('stops adding older workspaces once the size budget is spent', () => {
      const store = recovery.normalizeStore({
        version: 1,
        snapshots: [
          heavy('newest', '2026-07-18T12:00:00.000Z', 80 * MB),
          heavy('mid', '2026-07-17T12:00:00.000Z', 60 * MB),
          heavy('oldest', '2026-07-16T12:00:00.000Z', 60 * MB) // 200MB total > 150MB budget
        ]
      });
      expect(store.snapshots.map(item => item.id)).toEqual(['newest', 'mid']);
    });

    it('ALWAYS keeps the newest workspace even when it alone blows the budget', () => {
      const store = recovery.normalizeStore({
        version: 1,
        snapshots: [
          heavy('enormous', '2026-07-18T12:00:00.000Z', 400 * MB),
          heavy('older', '2026-07-17T12:00:00.000Z', 1 * MB)
        ]
      });
      // dropping the save a teacher just made would be worse than running over
      expect(store.snapshots.map(item => item.id)).toEqual(['enormous']);
    });

    it('keeps the set CONTIGUOUS — never skips a big one to fit a later small one', () => {
      const store = recovery.normalizeStore({
        version: 1,
        snapshots: [
          heavy('a', '2026-07-18T12:00:00.000Z', 100 * MB),
          heavy('b', '2026-07-17T12:00:00.000Z', 100 * MB), // does not fit
          heavy('tiny', '2026-07-16T12:00:00.000Z', 1)      // would fit, but comes after
        ]
      });
      expect(store.snapshots.map(item => item.id)).toEqual(['a']);
    });

    it('light text-only workspaces all survive — the budget never bites in normal use', () => {
      let store = recovery.emptyStore();
      for (let i = 0; i < 8; i++) {
        store = recovery.upsert(store, snapshot('light' + i, `2026-07-${String(10 + i).padStart(2, '0')}T12:00:00.000Z`));
      }
      expect(store.snapshots).toHaveLength(8);
      expect(recovery.totalBytes(store)).toBeLessThan(recovery.MAX_TOTAL_BYTES);
    });

    it('upsert measures and stamps the record so eviction never re-weighs the store', () => {
      const store = recovery.upsert(recovery.emptyStore(), snapshot('measured', '2026-07-18T12:00:00.000Z', 5));
      expect(store.snapshots[0].approximateBytes).toBeGreaterThan(0);
      expect(recovery.totalBytes(store)).toBe(store.snapshots[0].approximateBytes);
      // summaries carry it too (the manage-list UI reads size from here)
      expect(recovery.summary(store.snapshots[0]).approximateBytes).toBeGreaterThan(0);
    });
  });

  it('removes only large media on quota fallback and records an omission manifest', () => {
    const full = snapshot('media', '2026-07-18T12:00:00.000Z');
    full.workspace.history[0].data = {
      imageUrl: 'data:image/png;base64,AAAA',
      audioUrl: 'data:audio/wav;base64,BBBB',
      handout: 'data:application/pdf;base64,CCCC',
      remoteImage: 'https://example.edu/image.png',
      prompt: 'Keep this instructional text'
    };
    const stripped = recovery.stripLargeAssets(full);
    expect(stripped.workspace.history).toHaveLength(1);
    expect(stripped.workspace.history[0].data.imageUrl).toBeNull();
    expect(stripped.workspace.history[0].data.audioUrl).toBeNull();
    expect(stripped.workspace.history[0].data.handout).toBeNull();
    expect(stripped.workspace.history[0].data.remoteImage).toBe('https://example.edu/image.png');
    expect(stripped.workspace.history[0].data.prompt).toBe('Keep this instructional text');
    expect(stripped.assetPolicy).toBe('text-only');
    expect(stripped.omittedAssets).toBe(3);
    expect(stripped.omittedAssetManifest).toHaveLength(3);
    expect(stripped.omittedAssetManifest.every(item => item.reason === 'device-quota')).toBe(true);
    expect(stripped.omittedAssetManifest.map(item => item.path).join(' ')).toContain('imageUrl');
  });

  it('does not inflate the omission ledger when the same degraded snapshot is saved again', () => {
    const full = snapshot('repeat-media', '2026-07-18T12:00:00.000Z');
    full.workspace.history[0].data.imageUrl = 'data:image/png;base64,AAAA';
    const once = recovery.stripLargeAssets(full);
    const replayWithTheSameMedia = {
      ...full,
      omittedAssets: once.omittedAssets,
      omittedAssetManifest: once.omittedAssetManifest
    };
    const twice = recovery.stripLargeAssets(replayWithTheSameMedia);
    expect(twice.omittedAssets).toBe(once.omittedAssets);
    expect(twice.omittedAssetManifest).toEqual(once.omittedAssetManifest);
  });

  it('rejects malformed snapshots and supports explicit removal', () => {
    expect(recovery.normalizeSnapshot({ workspace: { history: [] } })).toBeNull();
    const store = recovery.upsert(recovery.emptyStore(), snapshot('keep', '2026-07-18T12:00:00.000Z'));
    const removed = recovery.remove(store, 'keep');
    expect(removed.snapshots).toEqual([]);
    expect(removed.legacyMigrationComplete).toBe(true);
  });



  it('keeps erase tombstones and rejects a delayed or stale resurrection', () => {
    const first = snapshot('same', '2026-07-18T12:00:00.000Z');
    const newer = snapshot('same', '2026-07-18T13:00:00.000Z');
    const older = snapshot('same', '2026-07-18T12:30:00.000Z');
    let store = recovery.upsert(recovery.emptyStore(), first);
    store = recovery.upsert(store, newer);
    store = recovery.upsert(store, older);
    expect(store.snapshots[0].savedAt).toBe(newer.savedAt);

    const removed = recovery.remove(store, 'same');
    expect(removed.removedSnapshotIds.same).toBeTruthy();
    expect(recovery.normalizeStore(removed).removedSnapshotIds.same).toBeTruthy();
    expect(recovery.upsert(removed, snapshot('same', '2026-07-19T12:00:00.000Z')).snapshots).toEqual([]);
    const prototypeNamed = recovery.upsert(recovery.emptyStore(), snapshot('toString', '2026-07-20T12:00:00.000Z'));
    expect(prototypeNamed.snapshots).toHaveLength(1);
    expect(prototypeNamed.snapshots[0].id).toBe('toString');
  });
  it('rejects future-version payloads and accepts a meaningful draft-only workspace', () => {
    expect(recovery.normalizeSnapshot({ ...snapshot('future', '2026-07-18T12:00:00.000Z'), version: 99 })).toBeNull();
    expect(recovery.normalizeStore({ version: 99, snapshots: [snapshot('future', '2026-07-18T12:00:00.000Z')] }).snapshots).toEqual([]);
    const draftOnly = snapshot('draft', '2026-07-18T12:00:00.000Z', 0);
    draftOnly.workspace.inputText = 'A lesson draft that has not generated resources yet';
    expect(recovery.normalizeSnapshot(draftOnly)?.workspace.inputText).toContain('lesson draft');
  });

  it('degrades only the current workspace when a quota fallback is needed', () => {
    const prior = snapshot('prior', '2026-07-17T12:00:00.000Z');
    prior.workspace.history[0].data.imageUrl = 'data:image/png;base64,PRIOR';
    const current = snapshot('current', '2026-07-18T12:00:00.000Z');
    current.workspace.history[0].data.imageUrl = 'data:image/png;base64,CURRENT';
    const base = recovery.upsert(recovery.emptyStore(), prior);
    const next = recovery.upsert(base, recovery.stripLargeAssets(current));
    expect(next.snapshots.find(item => item.id === 'prior').workspace.history[0].data.imageUrl).toBe('data:image/png;base64,PRIOR');
    expect(next.snapshots.find(item => item.id === 'current').workspace.history[0].data.imageUrl).toBeNull();
  });
});

describe('Storage and Recovery Manager v1 policies', () => {
  const MB = 1024 * 1024;

  it('preserves Standard and deterministically resolves Automatic', () => {
    expect(recovery.resolvePolicy('standard')).toMatchObject({
      id: 'standard',
      effectiveId: 'standard',
      maxSnapshots: 20,
      maxTotalBytes: 150 * MB,
      maxOfflineItems: 50
    });
    expect(recovery.resolvePolicy('compact')).toMatchObject({
      id: 'compact',
      effectiveId: 'compact',
      maxSnapshots: 4,
      maxTotalBytes: 50 * MB,
      maxOfflineItems: 20
    });
    expect(recovery.chooseAutomaticPolicy()).toBe('standard');
    expect(recovery.chooseAutomaticPolicy({ usage: 100 * MB, quota: 1024 * MB })).toBe('standard');
    expect(recovery.chooseAutomaticPolicy({ usage: 850 * MB, quota: 1024 * MB })).toBe('compact');
    expect(recovery.chooseAutomaticPolicy({ usage: 950 * MB, quota: 1024 * MB })).toBe('compact');
    expect(recovery.resolvePolicy('automatic', { usage: 850 * MB, quota: 1024 * MB }, 'standard').effectiveId).toBe('compact');
    expect(recovery.resolvePolicy('automatic', { usage: 100 * MB, quota: 1024 * MB }, 'compact').effectiveId).toBe('standard');
  });

  it('previews both recovery and offline-resource removals before a policy change', () => {
    let store = recovery.emptyStore();
    for (let index = 0; index < 5; index += 1) {
      const day = String(10 + index).padStart(2, '0');
      store = recovery.upsert(store, snapshot('preview-' + index, '2026-07-' + day + 'T12:00:00.000Z'));
    }
    const preview = recovery.previewPolicyChange(store, 'compact', null, 47);
    expect(preview.policy).toMatchObject({ id: 'compact', maxSnapshots: 4, maxOfflineItems: 20 });
    expect(preview.removedSnapshots).toBe(1);
    expect(preview.removedOfflineItems).toBe(27);
    expect(preview.store.snapshots).toHaveLength(4);
  });

  it('keeps pinned work through count pressure and makes unpinned work eligible again', () => {
    const snapshots = Array.from({ length: 21 }, (_, index) => {
      const item = snapshot('w' + (index + 1), new Date(Date.UTC(2026, 6, 1, 0, index)).toISOString());
      item.pinned = index === 0;
      return item;
    });
    const retained = recovery.normalizeStore({ version: 1, snapshots });
    expect(retained.snapshots.map(item => item.id)).toEqual([
      ...Array.from({ length: 19 }, (_, index) => 'w' + (21 - index)),
      'w1'
    ]);
    expect(retained.snapshots.find(item => item.id === 'w1').pinned).toBe(true);

    const allPinned = recovery.normalizeStore({
      version: 1,
      snapshots: snapshots.map(item => ({ ...item, pinned: true }))
    });
    expect(allPinned.snapshots).toHaveLength(21);
    expect(recovery.retentionStatus(allPinned)).toMatchObject({ pinnedCount: 21, overTarget: true });

    const unpinned = recovery.setPinned(allPinned, 'w1', false);
    expect(unpinned.snapshots).toHaveLength(20);
    expect(unpinned.snapshots.some(item => item.id === 'w1')).toBe(false);
  });

  it('removes embedded media explicitly while preserving pins, text, and remote links', () => {
    const full = snapshot('media-action', '2026-07-18T12:00:00.000Z');
    full.pinned = true;
    full.workspace.history[0].data = {
      imageUrl: 'data:image/png;base64,AAAA',
      remoteImage: 'https://example.edu/keep.png',
      prompt: 'Keep this text'
    };
    const stored = recovery.upsert(recovery.emptyStore(), full);
    const stripped = recovery.removeMedia(stored, 'media-action');
    const saved = stripped.snapshots[0];
    expect(saved.pinned).toBe(true);
    expect(saved.workspace.history[0].data.imageUrl).toBeNull();
    expect(saved.workspace.history[0].data.remoteImage).toBe('https://example.edu/keep.png');
    expect(saved.workspace.history[0].data.prompt).toBe('Keep this text');
    expect(saved.omittedAssetManifest.some(item => item.reason === 'user-remove-media')).toBe(true);

    const repeated = recovery.removeMedia(stripped, 'media-action');
    expect(repeated.snapshots[0].omittedAssets).toBe(saved.omittedAssets);
    expect(repeated.snapshots[0].omittedAssetManifest).toEqual(saved.omittedAssetManifest);

    const noMediaStore = recovery.upsert(recovery.emptyStore(), snapshot('no-media', '2026-07-21T12:00:00.000Z'));
    const noMediaResult = recovery.removeMedia(noMediaStore, 'no-media');
    expect(noMediaResult.snapshots[0].assetPolicy).toBe('full');
    expect(noMediaResult).toEqual(noMediaStore);

    const mediaOnly = snapshot('media-only', '2026-07-22T12:00:00.000Z', 0);
    mediaOnly.workspace.units = [];
    mediaOnly.workspace.builderDraft = { imageUrl: 'data:image/png;base64,AAAA' };
    const mediaOnlyStore = recovery.upsert(recovery.emptyStore(), mediaOnly);
    expect(mediaOnlyStore.snapshots).toHaveLength(1);
    expect(recovery.removeMedia(mediaOnlyStore, 'media-only')).toEqual(mediaOnlyStore);
  });

  it('preserves pin state across same-workspace autosaves until an explicit pin action changes it', () => {
    let store = recovery.upsert(recovery.emptyStore(), snapshot('pin-autosave', '2026-07-18T12:00:00.000Z'));
    store = recovery.setPinned(store, 'pin-autosave', true);
    const later = snapshot('pin-autosave', '2026-07-19T12:00:00.000Z');
    later.pinned = false;
    store = recovery.upsert(store, later);
    expect(store.snapshots[0].pinned).toBe(true);

    store = recovery.setPinned(store, 'pin-autosave', false);
    const stalePinnedAutosave = snapshot('pin-autosave', '2026-07-20T12:00:00.000Z');
    stalePinnedAutosave.pinned = true;
    store = recovery.upsert(store, stalePinnedAutosave);
    expect(store.snapshots[0].pinned).toBe(false);
  });

  it('drops empty drafts, keeps meaningful drafts, and only ages drafts under Compact', () => {
    const whitespace = snapshot('whitespace', '2026-07-01T00:00:00.000Z', 0);
    whitespace.workspace.units = [];
    whitespace.workspace.inputText = '   ';
    whitespace.workspace.builderDraft = { html: '  ', savedAt: '2026-07-01T00:00:00.000Z' };
    expect(recovery.normalizeSnapshot(whitespace)).toBeNull();

    const meaningful = snapshot('meaningful', '2026-07-01T00:00:00.000Z', 0);
    meaningful.workspace.builderDraft = { html: '<p>Lesson outline</p>' };
    expect(recovery.normalizeSnapshot(meaningful)?.resourceCount).toBe(0);

    const newest = snapshot('newest', '2026-08-01T00:00:00.000Z');
    const nowMs = Date.parse('2026-08-01T00:00:00.000Z');
    const standard = recovery.normalizeStore({
      version: 1,
      retentionPolicy: 'standard',
      snapshots: [newest, meaningful]
    }, { nowMs });
    expect(standard.snapshots.map(item => item.id)).toContain('meaningful');

    const compact = recovery.normalizeStore({
      version: 1,
      retentionPolicy: 'compact',
      effectiveRetentionPolicy: 'compact',
      snapshots: [newest, meaningful]
    }, { nowMs });
    expect(compact.snapshots.map(item => item.id)).not.toContain('meaningful');

    meaningful.pinned = true;
    const pinnedCompact = recovery.normalizeStore({
      version: 1,
      retentionPolicy: 'compact',
      effectiveRetentionPolicy: 'compact',
      snapshots: [newest, meaningful]
    }, { nowMs });
    expect(pinnedCompact.snapshots.map(item => item.id)).toContain('meaningful');
  });

  it('executes the quota ladder deterministically and never degrades non-quota failures', async () => {
    const full = snapshot('quota', '2026-07-18T12:00:00.000Z');
    full.workspace.history[0].data.imageUrl = 'data:image/png;base64,AAAA';
    full.workspace.builderDraft = { html: '<p>Draft</p>', storedByteLength: 42 };
    const quota = () => Object.assign(new Error('Quota exceeded'), { name: 'QuotaExceededError' });

    const fullWrites = [];
    const fullResult = await recovery.saveWithQuotaFallback(full, async candidate => {
      fullWrites.push(candidate);
      return { ok: true };
    });
    expect(fullResult).toMatchObject({ degraded: false, stage: 'full' });
    expect(fullWrites).toHaveLength(1);

    let attempts = 0;
    const mediaResult = await recovery.saveWithQuotaFallback(full, async candidate => {
      attempts += 1;
      if (attempts === 1) throw quota();
      return candidate;
    });
    expect(mediaResult).toMatchObject({ degraded: true, stage: 'media' });
    expect(mediaResult.savedSnapshot.workspace.history[0].data.imageUrl).toBeNull();

    attempts = 0;
    const draftResult = await recovery.saveWithQuotaFallback(full, async candidate => {
      attempts += 1;
      if (attempts < 3) throw quota();
      return candidate;
    });
    expect(draftResult).toMatchObject({ degraded: true, stage: 'builder-draft' });
    expect(draftResult.savedSnapshot.workspace.history[0].data.imageUrl).toBeNull();
    expect(draftResult.savedSnapshot.workspace.builderDraft).toBeNull();
    expect(attempts).toBe(3);
    expect(recovery.missingFromCopy(mediaResult.savedSnapshot)).toMatch(/Partly saved.*images/);
    expect(recovery.missingFromCopy(mediaResult.savedSnapshot)).not.toContain('Builder draft');
    const partial = draftResult.savedSnapshot;
    expect(recovery.missingFromCopy(partial)).toMatch(/Partly saved.*images.*Builder draft/);
    const reopened = recovery.reconcileOmissions(partial);
    expect(recovery.missingFromCopy(reopened)).toContain('Builder draft');
    const justDraft = recovery.reconcileOmissions({ ...partial, workspace: { ...partial.workspace, builderDraft: full.workspace.builderDraft } });
    expect(recovery.missingFromCopy(justDraft)).toContain('images');
    expect(recovery.missingFromCopy(justDraft)).not.toContain('Builder draft');
    const recovered = recovery.reconcileOmissions({ ...partial, workspace: full.workspace });
    expect(recovered).toMatchObject({ assetPolicy: 'full', omittedAssets: 0, omittedAssetManifest: [] });
    expect(recovery.missingFromCopy(recovered)).toBe('');
    expect(anti).toContain('data-workspace-save-gap');
    expect(historyPanel).toContain("canvasRecoverySaveStatus === 'partial'");

    const networkError = new Error('network unavailable');
    attempts = 0;
    await expect(recovery.saveWithQuotaFallback(full, async () => {
      attempts += 1;
      throw networkError;
    })).rejects.toBe(networkError);
    expect(attempts).toBe(1);

    attempts = 0;
    await expect(recovery.saveWithQuotaFallback(full, async () => {
      attempts += 1;
      throw quota();
    })).rejects.toMatchObject({ name: 'QuotaExceededError' });
    expect(attempts).toBe(3);
  });
});


describe('Canvas full resource-pack recovery state', () => {
  it('sanitizes and defaults teacher delivery settings without retaining unknown fields', () => {
    const normalized = recoveryHelpers.normalizeStudentProjectSettings({
      hideStudentAiFeatures: true,
      allowStudentByokAi: true,
      allowDictation: false,
      socraticCustomInstructions: 'Use one question at a time.',
      adventureMinXP: -5,
      baseXP: 250,
      unknownCredential: 'must-not-survive',
      adventurePermissions: {
        allowModeSwitch: true,
        allowCloudImageStorage: true,
        allowVisualsToggle: false
      }
    });
    expect(normalized).toMatchObject({
      hideStudentAiFeatures: true,
      allowStudentByokAi: true,
      allowDictation: false,
      socraticCustomInstructions: 'Use one question at a time.',
      adventureMinXP: 0,
      baseXP: 250
    });
    expect(normalized.adventurePermissions).toMatchObject({
      allowModeSwitch: true,
      allowCloudImageStorage: true,
      allowVisualsToggle: false
    });
    expect(normalized).not.toHaveProperty('unknownCredential');
    expect(recoveryHelpers.createStudentProjectSettings().allowSocraticTutor).toBe(true);
  });

  it('round-trips and clears teacher-authored SEL stations, tool data, and snapshots', () => {
    const prior = recoveryHelpers.captureSelAuthoringState();
    const legacyKey = 'alloSelRecoveryTest';
    try {
      recoveryHelpers.applySelAuthoringState({
        stations: [{ id: 'station-1', title: 'Calm Corner' }],
        toolData: {
          journal: { _lsKey: legacyKey, _lsValue: { entries: ['Reflect'] }, prompt: 'Notice and name' }
        },
        snapshots: [{ id: 'reflection-1', text: 'I paused before responding.' }]
      });
      expect(recoveryHelpers.captureSelAuthoringState()).toEqual({
        stations: [{ id: 'station-1', title: 'Calm Corner' }],
        toolData: {
          journal: { _lsKey: legacyKey, _lsValue: { entries: ['Reflect'] }, prompt: 'Notice and name' }
        },
        snapshots: [{ id: 'reflection-1', text: 'I paused before responding.' }]
      });
      expect(JSON.parse(localStorage.getItem('alloflow_sel_stations'))).toHaveLength(1);
      expect(JSON.parse(localStorage.getItem(legacyKey))).toEqual({ entries: ['Reflect'] });

      recoveryHelpers.applySelAuthoringState(null);
      expect(recoveryHelpers.captureSelAuthoringState()).toEqual({ stations: [], toolData: {}, snapshots: [] });
      expect(localStorage.getItem(legacyKey)).toBeNull();
    } finally {
      recoveryHelpers.applySelAuthoringState(prior);
      localStorage.removeItem(legacyKey);
    }
  });

  it('recovers student stations in this session, without keeping another project’s activity or changing the teacher library', () => {
    const prior = recoveryHelpers.captureSelAuthoringState();
    const local = { alloflow_sel_stations: 'teacher library', alloflow_sel_snapshots: 'teacher snapshots',
      alloSelRecoveryTest: 'teacher journal', 'birdLab.lifeList.v1': 'teacher list', alloflow_student_artifacts: 'teacher work' };
    const stale = ['alloflow_student_artifacts', 'alloflow_student_progress_summary', 'alloflow_sel_station_progress',
      'alloflow_sel_streak', 'birdLab.lifeList.v1', 'roadReady.permitStats.v1', 'petsLab.state.v2', 'statsLab.state.v1'];
    const student = { stations: [{ id: 'A' }], toolData: {
      journal: { _lsKey: 'alloSelRecoveryTest', _lsValue: { note: 'Garden' } }
    }, snapshots: [{ text: 'Garden' }] };
    const keys = ['StudentArtifacts', 'StudentProgressSummary', 'SelProgress', 'SelEngagement', 'BirdLab', 'RoadReady',
      'PetsLab', 'StatsLab', 'WeldLab', 'OpticsLab', 'RenewablesLab', 'FirstResponse', 'ThrowLab', 'PlayLab', 'AssessmentLiteracy'];
    const original = keys.map(k => window['__alloflow' + k]);
    const events = [];
    const onChange = event => events.push([event.type, window.__alloflowStudentArtifacts]);
    window.addEventListener('alloflow-student-artifacts-restored', onChange);
    try {
      for (const [key, value] of Object.entries(local)) localStorage.setItem(key, value);
      for (const key of stale) sessionStorage.setItem(key, 'Trees');
      sessionStorage.setItem('unrelated-test', 'unchanged');
      for (const key of keys) window['__alloflow' + key] = { note: 'Trees' };
      recoveryHelpers.applySelAuthoringState(student, true);
      expect(recoveryHelpers.captureSelAuthoringState()).toEqual(student);
      expect(JSON.parse(sessionStorage.getItem('alloSelRecoveryTest'))).toEqual({ note: 'Garden' });
      expect(JSON.parse(sessionStorage.getItem('alloflow_sel_stations'))).toEqual(student.stations);
      expect(JSON.parse(sessionStorage.getItem('alloflow_sel_snapshots'))).toEqual(student.snapshots);
      for (const key of stale) expect(sessionStorage.getItem(key), key).toBeNull();
      for (const key of keys) expect(JSON.stringify(window['__alloflow' + key]), key).not.toContain('Trees');
      expect(window.__alloflowStudentProgressSummary).toBeNull();
      expect(window.__alloflowPetsLab).toEqual({ _replace: true });
      expect(events).toEqual([['alloflow-student-artifacts-restored', []]]);
      recoveryHelpers.applySelAuthoringState(null, true);
      expect(sessionStorage.getItem('alloSelRecoveryTest')).toBeNull();
      expect(sessionStorage.getItem('unrelated-test')).toBe('unchanged');
      for (const [key, value] of Object.entries(local)) expect(localStorage.getItem(key), key).toBe(value);
    } finally {
      window.removeEventListener('alloflow-student-artifacts-restored', onChange);
      for (const key of Object.keys(local)) localStorage.removeItem(key);
      for (const key of [...stale, ...Object.keys(local), 'unrelated-test']) sessionStorage.removeItem(key);
      keys.forEach((key, index) => { window['__alloflow' + key] = original[index]; });
      recoveryHelpers.applySelAuthoringState(prior);
    }
  });
});

describe('Canvas workspace recovery integration contracts', () => {
  it('awaits the dedicated bridge with non-queued atomic recovery writes', () => {
    // The bare await became a memoised, watchdog-bounded readiness promise.
    // Both changes matter: a bare `await deviceStorage.ready()` hangs forever if
    // the bridge never becomes ready, and every caller re-awaited its own copy.
    // Now one shared promise is stashed on window and every wait is bounded by
    // ALLO_STORAGE_READY_TIMEOUT_MS, so a dead bridge surfaces as an error
    // rather than a permanently pending recovery.
    expect(anti).toContain('Promise.resolve().then(() => deviceStorage.ready()).then(() => deviceStorage),');
    expect(anti).toContain('if (!window.__alloDeviceStorageReadyPromise) {');
    expect(anti).toMatch(/window\.__alloDeviceStorageReadyPromise = _alloWithWatchdog\([\s\S]{0,200}ALLO_STORAGE_READY_TIMEOUT_MS/);
    expect(anti).toContain("throw new Error('Device storage module is unavailable.');");
    expect(anti).toContain('await deviceStorage.mutateRecovery(');
    expect(anti).toContain("action: 'markLegacyMigrated'");
    expect(anti).toContain("action: 'upsert'");
    expect(anti).toContain('{ queue: false }');
    expect(anti).not.toContain('deviceStorage.set(ALLO_WORKSPACE_RECOVERY_NAMESPACE');
    expect(anti).toContain("setCanvasRecoverySaveStatus('saved')");
  });

  it('keeps Canvas recovery above and ahead of the landing page', () => {
    // 2026-07-20: the landing page was extracted to LaunchPadView (module) and
    // the shouldShowLaunchPad predicate inlined as `isAppReady &&
    // !hasSelectedMode` at both gates. What SURVIVES the redesign and is
    // asserted here: the recovery dialog gate renders BEFORE both landing
    // gates (DOM order = paint order for these siblings), keeps its
    // data-attribute + top z-band, and LaunchPadView precedes OnboardingCoach.
    const recoveryGate = anti.indexOf("{isAppReady && canvasRecoveryDialogMode && (isCanvas || canvasRecoveryDialogMode === 'manage') && (");
    // The dialog itself (scrim + z-band) moved to view_canvas_recovery_dialog_source.jsx; the host keeps the gate.
    const recoveryGateHeader = dialogSource.slice(0, dialogSource.lastIndexOf('role="dialog"'));
    // 2026-08: both landing gates additionally wait for the recovery DECISION —
    // the same invariant this test guards, now explicit in the predicate.
    // Shell deep links now suppress both landing surfaces, but do not change their
    // recovery-first ordering. Include that shared guard in the canonical anchor.
    // Community catalog deep links and modal overlays also suppress the launch pad,
    // while keeping the exact same recovery-first ordering invariant.
    const launchPadGate = anti.indexOf('isAppReady && canvasRecoveryDecisionMade && !hasSelectedMode && !shellDeepLinkTool && !ppsLaunchTarget && window.AlloModules && window.AlloModules.LaunchPadView', recoveryGate);
    // 2026-10-16 onboarding redesign (f3c6402f3): OnboardingCoach is no longer its own
    // gate; it renders embedded as the LaunchPad's `companion`, inside the same gate.
    const launchPadEnd = anti.indexOf('\n      })}', launchPadGate);
    const launchPadBlock = anti.slice(launchPadGate, launchPadEnd);
    const coachAt = launchPadBlock.indexOf('companion: window.AlloModules.OnboardingCoach ? React.createElement(window.AlloModules.OnboardingCoach.OnboardingCoach, {');

    expect(recoveryGate).toBeGreaterThan(-1);
    expect(launchPadGate).toBeGreaterThan(recoveryGate);
    expect(launchPadEnd).toBeGreaterThan(launchPadGate);
    expect(coachAt).toBeGreaterThan(-1);
    expect(launchPadBlock.slice(coachAt)).toContain('embedded: true');
    expect(anti.split('React.createElement(window.AlloModules.OnboardingCoach.OnboardingCoach').length - 1, 'no second, ungated coach mount').toBe(1);
    // Current gate chrome (the decorated z-[13000]/data-attribute variant was
    // replaced in the recovery rework): full-viewport scrim above the app.
    expect(recoveryGateHeader).toContain('fixed inset-0');
    expect(recoveryGateHeader).toMatch(/z-\[\d{5}\]/);
    expect(recoveryGateHeader).toContain('bg-slate-950');
  });

  it('waits for recovery before mounting the Canvas launcher and opens directly outside Canvas', () => {
    // The host sets the initial decision according to its environment. Exercise
    // that initializer and the current render condition together.
    const init = anti.match(/const \[canvasRecoveryDecisionMade, setCanvasRecoveryDecisionMade\] = useState\((.+)\);/);
    const gate = anti.match(/\{([^{}]+?)&&\s*React\.createElement\(window\.AlloModules\.LaunchPadView,/);
    expect(init).toBeTruthy();
    expect(gate).toBeTruthy();
    const launches = new Function('isCanvas', 'decision', 'shellDeepLinkTool', 'hasSelectedMode', 'ppsLaunchTarget', `
      const window = { AlloModules: { LaunchPadView: true } };
      const isCommunityCatalogOpen = false, catalogDeepLinkActive = false, isAppReady = true;
      const lessonDeepLinkActive = false, lessonFileHandoffActive = false, runTour = false;
      const canvasRecoveryDecisionMade = decision ?? (${init[1]})();
      return Boolean(${gate[1]});
    `);
    expect(launches(true)).toBe(false);
    expect(launches(false)).toBe(true);
    expect(launches(true, true)).toBe(true);
    expect(launches(true, true, 'math')).toBe(false);
    expect(launches(true, true, null, true)).toBe(false);
    expect(launches(true, true, null, false, {})).toBe(false);
  });

  it('offers an accessible decision flow and protects live student entry', () => {
    expect(anti).toContain("setCanvasRecoveryDialogMode('choice')");
    expect(anti).toContain('Continue previous work');
    expect(anti).toContain('Start a fresh workspace');
    expect(anti).toContain('Manage saved work');
    expect(anti).toContain('Import project file');
    expect(anti).toContain('role="dialog"');
    expect(anti).toContain('aria-modal="true"');
    expect(anti).toContain('Shared computer?');
    expect(anti).toContain('const protectCanvasStudentEntry = () =>');
    expect(anti).toContain('if (isCanvasStudentEntry()) { protectCanvasStudentEntry(); return; }');
    expect(anti).toContain("setCanvasRecoverySaveStatus('inactive')");
  });

  it('saves full history and excludes credential configuration from the snapshot builder', () => {
    const start = anti.indexOf('const buildCanvasWorkspaceSnapshot');
    // buildCanvasWorkspaceSnapshot is host-resident again (the autosave effect reaches it), while
    // restoreCanvasWorkspaceSnapshot lives in the handlers module: end the builder at the next
    // top-level closure rather than at the restore.
    const end = Math.min(...[anti.indexOf('\n  const ', start + 1), anti.indexOf('\nconst ', start + 1)].filter(i => i > 0));
    const builder = anti.slice(start, end);
    expect(builder).toContain('history,');
    expect(builder).toContain('selectedProfileId,');
    expect(builder).toContain('studentProjectSettings: _alloNormalizeStudentProjectSettings(studentProjectSettings)');
    expect(builder).toContain('selAuthoringState: _alloCaptureCanvasSelAuthoringState()');
    expect(builder).toContain('pinned: existing?.pinned === true');
    expect(builder).not.toContain('MAX_OFFLINE_ITEMS');
    expect(builder).not.toContain('apiKey');
    expect(builder).not.toContain('auth');
  });

  it('keeps profile and project settings inside the workspace envelope and restores after initialization', () => {
    const builderStart = anti.indexOf('const buildCanvasWorkspaceSnapshot');
    const restoreStart = anti.indexOf('const restoreCanvasWorkspaceSnapshot', builderStart);
    // the builder is host-resident, the restore is module-resident: end the builder at its own next closure
    const builderEnd = Math.min(...[anti.indexOf('\n  const ', builderStart + 1), anti.indexOf('\nconst ', builderStart + 1)].filter(i => i > 0));
    const builder = anti.slice(builderStart, builderEnd);
    const workspaceStart = builder.indexOf('workspace: {');
    const lessonSettingsStart = builder.indexOf('lessonSettings: {', workspaceStart);
    const projectStateStart = builder.indexOf('projectState: {', lessonSettingsStart);
    const projectSettingsField = builder.indexOf('studentProjectSettings: _alloNormalizeStudentProjectSettings', workspaceStart);
    expect(builder.indexOf('selectedProfileId,')).toBeGreaterThan(workspaceStart);
    expect(builder.slice(0, workspaceStart)).not.toContain('selectedProfileId,');
    expect(projectSettingsField).toBeGreaterThan(projectStateStart);
    expect(projectSettingsField).not.toBeLessThan(lessonSettingsStart);

    // startFreshCanvasWorkspace stayed in the host; the restore body is in the module, so end at its next top-level handler.
    const restoreEnd = anti.indexOf('\nconst ', restoreStart + 1);
    const restore = anti.slice(restoreStart, restoreEnd);
    const state = restore.indexOf('const projectState = workspace.projectState || {}');
    const normalized = restore.indexOf('const projectSettings = _alloNormalizeStudentProjectSettings(projectState.studentProjectSettings)');
    expect(state).toBeGreaterThanOrEqual(0);
    expect(normalized).toBeGreaterThan(state);
    expect(restore.indexOf('setStudentProjectSettings(projectSettings)')).toBeGreaterThan(normalized);
    expect(restore.indexOf('setStudentNickname(projectSettings.nickname)')).toBeGreaterThan(normalized);
    expect(restore).toContain('resetCanvasWorkspaceSettings({ restoring: true })');
    expect(restore).toContain('_alloApplyCanvasSelAuthoringState(workspace.selAuthoringState, resetActivity)');
    const decision = restore.slice(restore.indexOf('const importedStudent = '), normalized);
    const learner = new Function('projectState', 'isTeacherMode', 'isStudentLinkMode', 'importedStudentProjectRef',
      decision + '\nreturn importedStudent;');
    expect(learner({}, false, true, { current: false })).toBe(true);
    expect(learner({}, false, false, { current: true })).toBe(true);
    expect(learner({}, true, true, { current: false })).toBe(false);
    expect(learner({ importedStudent: true }, true, false, { current: false })).toBe(true);
  });


  it('keeps Start Fresh nondestructive and prevents erased active work from being re-saved', () => {
    const freshStart = anti.slice(
      anti.indexOf('const startFreshCanvasWorkspace'),
      anti.indexOf('const openCanvasRecoveryManager')
    );
    expect(freshStart).toContain('ALLO_WORKSPACE_RECOVERY.newId()');
    expect(freshStart).toContain('clearCanvasWorkspaceState()');
    expect(freshStart).not.toContain('ALLO_WORKSPACE_RECOVERY.remove');

    const clear = anti.slice(anti.indexOf('const clearCanvasWorkspaceState'), anti.indexOf('const buildCanvasWorkspaceSnapshot'));
    expect(clear).toContain('setHistory([])');
    // Responses clear via the shared math-runtime reset the clear invokes.
    expect(clear).toContain('resetAllMathRuntimeState();');
    const mathReset = anti.slice(anti.indexOf('const resetAllMathRuntimeState'), anti.indexOf('const resetAllMathRuntimeState') + 800);
    expect(mathReset).toContain('setStudentResponses({})');
    const eraseStart = anti.indexOf('const eraseCanvasRecoverySnapshot');
    const eraseEnd = anti.indexOf('const handleCanvasRecoveryImport', eraseStart);
    const erase = anti.slice(eraseStart, eraseEnd);
    expect(erase).toContain('await deviceStorage.mutateRecovery(');
    expect(erase).toContain("action: 'remove'");
    expect(erase).toContain('snapshotId');
    expect(erase).not.toContain('deviceStorage.set(ALLO_WORKSPACE_RECOVERY_NAMESPACE');
    expect(erase).not.toContain('deviceStorage.remove(ALLO_WORKSPACE_RECOVERY_NAMESPACE');
    expect(erase).toContain('canvasRecoveryCurrentIdRef.current === snapshotId');
    expect(erase).toContain('clearCanvasWorkspaceState({ archivePlan: !canvasRecoveryVaultState.enabled })');
  });

  it('shows truthful Canvas device status instead of a permanent generic sync spinner', () => {
    expect(historyPanel).toContain("isCanvas && canvasRecoverySaveStatus === 'inactive'");
    expect(historyPanel).toContain('Saved on this device');
    expect(historyPanel).toContain('Device save needs attention');
    expect(historyPanel).toContain('history_device_storage');
    expect(historyPanel).toContain('onOpenDeviceRecovery');
  });

  it('routes recovery exports through the full workspace envelope and preserves older snapshots on fallback', () => {
    expect(anti).toContain('workspaceRecovery: snapshot');
    expect(anti).toContain("Object.prototype.hasOwnProperty.call(parsed, 'workspaceRecovery')");
    expect(anti).toContain('await restoreCanvasWorkspaceSnapshot(imported)');
    expect(anti).toContain('ALLO_WORKSPACE_RECOVERY.saveWithQuotaFallback(');
    expect(anti).toContain("{ version: ALLO_WORKSPACE_RECOVERY.VERSION, action: 'upsert', snapshot: candidate }");
    expect(anti).not.toContain('ALLO_WORKSPACE_RECOVERY.upsert(baseStore, reducedSnapshot)');
    expect(anti).not.toContain('nextStore.snapshots.map(item => ALLO_WORKSPACE_RECOVERY.stripLargeAssets');
  });

  it('requests an immediate best-effort save when Canvas is hidden or navigated away', () => {
    expect(anti).toContain("document.addEventListener('visibilitychange', onVisibilityChange)");
    expect(anti).toContain("window.addEventListener('pagehide', requestImmediateSave)");
    expect(anti).toContain('const saveDelay = canvasRecoveryImmediateSaveRef.current ? 0 : 1500');
  });

  it('schedules device recovery while the Document Builder remains open', () => {
    expect(anti).toContain('const _builderRecoverySaveTimerRef = React.useRef(null)');
    expect(anti).toContain("doc.addEventListener('input', function ()");
    expect(anti).toContain('setCanvasRecoveryRevision(value => value + 1)');
  });

  it('atomically updates shared storage under a cross-tab lock and clears recovered settings symmetrically', () => {
    expect(anti).toContain("navigator.locks.request('alloflow-workspace-recovery-v1'");
    const autosaveStart = anti.indexOf('const result = await queueCanvasRecoveryStorage');
    const autosaveEnd = anti.indexOf('return { nextStore, degraded }', autosaveStart);
    const autosave = anti.slice(autosaveStart, autosaveEnd);
    expect(autosave).toContain('candidate => deviceStorage.mutateRecovery(');
    expect(autosave).toContain("action: 'upsert'");
    expect(autosave).toContain('{ queue: false }');
    expect(autosave).not.toContain('const rawStore = await deviceStorage.get');
    expect(autosave).not.toContain('const baseStore = ALLO_WORKSPACE_RECOVERY.normalizeStore(rawStore)');

    // resetCanvasWorkspaceSettings is module-resident, clearCanvasWorkspaceState host-resident:
    // inspect the implementation directly, not its optional multiline host wrapper.
    const resetStart = handlerBodies.indexOf('const resetCanvasWorkspaceSettings');
    const reset = handlerBodies.slice(resetStart, Math.min(...[handlerBodies.indexOf('\n  const ', resetStart + 1), handlerBodies.indexOf('\nconst ', resetStart + 1)].filter(i => i > 0)));
    expect(reset).toContain("setGradeLevel('5th Grade')");
    expect(reset).toContain('setStudentInterests([])');
    expect(reset).toContain("setSourceCustomInstructions('')");
    expect(reset).toContain("setResourceCount('Auto')");
    expect(reset).toContain('setStudentProjectSettings(_alloCreateDefaultStudentProjectSettings())');
    expect(reset).toContain('if (!restoring) _alloApplyCanvasSelAuthoringState(null, learnerSession)');
    expect(anti).toContain('resetCanvasWorkspaceSettings({ learnerSession: leavingLearnerFile })');
  });

  it('physically removes migrated legacy history and suppresses learner storage in live entry', () => {
    expect(anti).toContain("await deviceStorage.remove('app_kv', 'allo_offline_history', { queue: false })");
    expect(anti).toContain("await storageDB.del('allo_offline_history')");
    expect(anti).toContain('function _alloShouldSuppressLearnerDeviceStorage');
    expect(anti).toContain('if (shouldStop()) return;');
  });
});
