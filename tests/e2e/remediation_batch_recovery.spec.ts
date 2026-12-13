import { test, expect, Page } from '@playwright/test';
import * as path from 'node:path';

const ROOT = path.resolve(__dirname, '../..');
const PIPELINE_SCRIPTS = [
  'dompurify/3.4.17/purify.min.js',
  'accessibility_evidence_module.js',
  'verification_policy_module.js',
  'doc_pipeline_browser_module.js',
];

async function installRuntime(page: Page) {
  for (const file of PIPELINE_SCRIPTS) {
    await page.addScriptTag({ path: path.join(ROOT, file) });
  }
  await page.evaluate(async () => {
    const w = window as any;
    w._isDesktopBundledApp = true;
    // Keep optional PDF binary helpers offline and instant in this recovery fixture.
    w.PDFLib = { PDFDocument: { load: async () => { throw new Error('stub pdf-lib'); } } };
    w.pdfjsLib = {
      GlobalWorkerOptions: { workerSrc: '' },
      getDocument: () => ({ promise: Promise.reject(new Error('stub pdf.js')) }),
    };

    // Match the host's persisted session-only privacy policy contract on window.__alloRemediationStorage.
    const SESSION_KEY = 'alloflow_pdf_session_only';
    let privateTab = false;
    const sessionOnly = () => {
      try {
        if (localStorage.getItem(SESSION_KEY) === '1') privateTab = true;
      } catch (_) { privateTab = true; }
      return privateTab;
    };
    const setSessionOnly = (value: boolean) => {
      privateTab = !!value;
      try {
        localStorage.setItem(SESSION_KEY, value ? '1' : '0');
        return true;
      } catch (_) { return false; }
    };
    w.__alloRemediationStorage = Object.freeze({ sessionOnly, setSessionOnly, SESSION_KEY });

    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('remediation-recovery-browser', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('records');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const operation = (mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest) => new Promise<any>((resolve, reject) => {
      const tx = database.transaction('records', mode);
      const request = action(tx.objectStore('records'));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error || request.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
    const storageDB = {
      get: async (key: string) => {
        if (w.__denyReads) throw new DOMException('Storage unavailable', 'InvalidStateError');
        return operation('readonly', store => store.get(key));
      },
      set: async (key: string, value: any) => {
        if (w.__denyWrites) throw new DOMException('Storage full', 'QuotaExceededError');
        await operation('readwrite', store => store.put(value, key));
        return true;
      },
    };
    w.idbKeyval = {
      keys: () => operation('readonly', store => store.getAllKeys()),
      get: (key: string) => operation('readonly', store => store.get(key)),
      set: (key: string, value: any) => operation('readwrite', store => store.put(value, key)),
      del: (key: string) => operation('readwrite', store => store.delete(key)),
    };

    const result = () => ({
      accessibleHtml: '<main><h1>Preserved result</h1></main>',
      beforeScore: 70,
      afterScore: 95,
      verificationState: 'partial',
    });
    const auditReply = JSON.stringify({
      score: 70,
      confidence: 'high',
      summary: 'Document has searchable text but needs heading structure.',
      critical: [{
        ruleId: 'heading-root',
        claimKind: 'absence',
        issue: 'Document lacks a top-level heading.',
        wcag: '1.3.1',
        count: 1,
        location: 'document',
      }],
      serious: [],
      moderate: [],
      minor: [],
      passes: ['Document language present', 'Searchable text available', 'Clear contrast', 'Valid title'],
      pageCount: 1,
      hasSearchableText: true,
      hasImages: false,
      hasTables: false,
      hasForms: false,
      documentLanguage: 'en',
    });

    w.__state = {
      queue: [
        { id: 'done', fileName: 'done.docx', fileSize: 100, base64: 'JVBERg==', status: 'done', result: result() },
        { id: 'bad', fileName: 'bad.pdf', fileSize: 100, base64: 'JVBERg==', status: 'pending' },
      ],
      busy: false,
      summary: null,
      toasts: [],
      calls: 0,
      epoch: 4,
    };
    w.__alloPdfBatchGen = 1;
    w.__failMode = true;
    w.__capturedMultiSessionSave = null;

    // Exercise the real split-module boundary in doc_pipeline_browser_module.js.
    w.AlloModules.PdfRemediation = async (captures: any) => {
      if (captures && typeof captures.saveMultiSessionRange === 'function') {
        w.__capturedMultiSessionSave = captures.saveMultiSessionRange;
      }
      if (captures && captures.batchOverrides && captures.batchOverrides._recoveryProbeOnly) {
        return result();
      }
      w.__state.calls++;
      if (w.__deferFix) {
        w.__awaitingFix = true;
        await new Promise(resolve => { w.__releaseFix = resolve; });
      }
      if (w.__failMode) throw new Error('Invalid PDF document');
      return result();
    };

    const pipeline = w.AlloModules.createDocPipeline({
      storageDB,
      t: (key: string) => key,
      addToast: (...values: any[]) => w.__state.toasts.push(values),
      warnLog: () => {},
      callGemini: async () => '<main><h1>Chunk result</h1></main>',
      callGeminiVision: async () => auditReply,
      getDocumentEpoch: () => w.__state.epoch,
      getState: () => ({
        pdfBatchQueue: w.__state.queue,
        pdfAuditorCount: 1,
        pdfTargetScore: 95,
        pdfAutoFixPasses: 2,
        pdfPolishPasses: 1,
        currentUiLanguage: 'English',
        pdfDocumentEpoch: w.__state.epoch,
        setPdfBatchQueue: (next: any) => { w.__state.queue = typeof next === 'function' ? next(w.__state.queue) : next; },
        setPdfBatchSummary: (value: any) => { w.__state.summary = value; },
        setPdfBatchProcessing: (value: boolean) => { w.__state.busy = value; },
        setPdfBatchStep: () => {},
        setPdfBatchCurrentIndex: () => {},
      }),
    });

    const ensureMultiSessionSave = async () => {
      if (!w.__capturedMultiSessionSave) {
        await pipeline.fixAndVerifyPdf({
          base64: 'JVBERg==',
          fileName: 'probe.pdf',
          auditResult: { score: 70 },
          _recoveryProbeOnly: true,
        });
      }
      if (typeof w.__capturedMultiSessionSave !== 'function') {
        throw new Error('Built browser pipeline did not expose saveMultiSessionRange to PdfRemediation');
      }
      return w.__capturedMultiSessionSave;
    };

    w.__api = {
      pipeline,
      run: (opts?: any) => pipeline.runPdfBatchRemediation(opts),
      load: (opts?: any) => pipeline.loadResumableBatch(opts),
      health: () => pipeline.getBatchRecoveryState(),
      saveMultiSessionRange: async (...args: any[]) => (await ensureMultiSessionSave())(...args),
      loadMultiSession: (sid: string, digest: string) => pipeline.loadMultiSession(sid, digest),
      clearMultiSession: (sid: string) => pipeline.clearMultiSession(sid),
      runChunked: (html: string, violations: string, label: string, routing: any, control: any) =>
        pipeline.aiFixChunked(html, violations, label, routing, control),
    };
  });
}

async function boot(page: Page) {
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith('http://localhost:4179/')) {
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body>Batch recovery fixture</body></html>' });
    }
    return route.abort();
  });
  await page.goto('http://localhost:4179/batch-recovery');
  await installRuntime(page);
}

test('failed inputs and completed results survive a real reload and a selected retry', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => (window as any).__api.run());
  const saved = await page.evaluate(() => (window as any).__api.load({ throwOnError: true }));
  expect(saved).toMatchObject({ _incompleteCount: 1, _pendingCount: 0, _failedCount: 1, _doneCount: 1 });
  expect(saved.files[1]).toMatchObject({ status: 'failed', autoRetryable: false, failureKind: 'invalid-file' });
  await page.reload();
  await installRuntime(page);
  const reopened = await page.evaluate(() => (window as any).__api.load({ throwOnError: true }));
  expect(reopened.batchId).toBe(saved.batchId);
  expect(reopened.files[0].result.accessibleHtml).toBe(saved.files[0].result.accessibleHtml);
  await page.evaluate(async () => {
    const w = window as any;
    const savedBatch = await w.__api.load();
    w.__failMode = false;
    await w.__api.run({
      resumeQueue: savedBatch.files,
      resumeBatchId: savedBatch.batchId,
      resumeSettings: savedBatch.settings,
      retryFileIds: ['bad'],
    });
  });
  expect(await page.evaluate(() => (window as any).__state.calls)).toBe(1);
  expect(await page.evaluate(() => (window as any).__state.queue.map((item: any) => item.status))).toEqual(['done', 'done']);
  await expect.poll(() => page.evaluate(() => (window as any).__api.load())).toBeNull();
});

test('another tab can take the checkpoint without an older writer deleting its saved batch', async ({ page, context }) => {
  await boot(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__deferFix = true;
    w.__running = w.__api.run();
  });
  await expect.poll(() => page.evaluate(() => !!(window as any).__awaitingFix)).toBe(true);
  const other = await context.newPage();
  await boot(other);
  await other.evaluate(() => (window as any).__api.run());
  const winningId = await other.evaluate(() => (window as any).__state.summary.batchId);
  await page.evaluate(async () => {
    const w = window as any;
    w.__releaseFix();
    await w.__running;
  });
  expect(await page.evaluate(() => (window as any).__api.health())).toMatchObject({ checkpoint: 'tab-only', checkpointReason: 'another-tab' });
  expect((await page.evaluate(() => (window as any).__api.load())).batchId).toBe(winningId);
  expect((await other.evaluate(() => (window as any).__api.load())).batchId).toBe(winningId);
});

test('unavailable storage keeps the queue in memory and exposes a strict lookup error', async ({ page }) => {
  await boot(page);
  await page.evaluate(async () => {
    const w = window as any;
    w.__denyWrites = true;
    await w.__api.run();
  });
  expect(await page.evaluate(() => (window as any).__api.health())).toMatchObject({ checkpoint: 'tab-only', phase: 'idle' });
  expect(await page.evaluate(() => (window as any).__state.queue[1].status)).toBe('failed');
  const lookup = await page.evaluate(async () => {
    const w = window as any;
    w.__denyReads = true;
    try {
      await w.__api.load({ throwOnError: true });
      return 'unexpected-success';
    } catch (error) {
      return (error as Error).message;
    }
  });
  expect(lookup).toContain('Storage unavailable');
});

test('this-tab-only blocks new batch and chunk copies and preserves private ranges in memory', async ({ page }) => {
  await boot(page);
  const result = await page.evaluate(async () => {
    const w = window as any;
    w.__alloRemediationStorage.setSessionOnly(true);
    const digest = 'sha256:' + 'a'.repeat(64);
    for (const pageNum of [1, 2]) {
      await w.__api.saveMultiSessionRange(
        'private',
        { documentDigest: digest, pageCount: 2, fileName: 'private.pdf', fileSize: 100 },
        { pages: [pageNum, pageNum], html: '<p>Private page ' + pageNum + '</p>', documentDigest: digest }
      );
    }
    const inMemory = await w.__api.loadMultiSession('private', digest);
    await w.__api.clearMultiSession('private');
    await w.__api.run();
    return {
      batchKeys: await w.idbKeyval.keys(),
      chunkDb: (await indexedDB.databases()).some(db => db.name === 'alloflow-chunk-progress'),
      ranges: inMemory.ranges.map((r: any) => r.pages),
      cleared: await w.__api.loadMultiSession('private', digest),
      loadedBatch: await w.__api.load(),
      failed: w.__state.queue[1].status,
      checkpoint: w.__api.health().checkpoint,
      checkpointReason: w.__api.health().checkpointReason,
    };
  });
  expect(result).toEqual({
    batchKeys: [],
    chunkDb: false,
    ranges: [[1, 1], [2, 2]],
    cleared: null,
    loadedBatch: null,
    failed: 'failed',
    checkpoint: 'tab-only',
    checkpointReason: 'session-only',
  });
  await page.reload();
  await installRuntime(page);
  expect(await page.evaluate(() => (window as any).__alloRemediationStorage.sessionOnly())).toBe(true);
});

test('a new range replaces expired progress without waiting for its own write chain', async ({ page }) => {
  await boot(page);
  const saved = await page.evaluate(async () => {
    const w = window as any;
    const digest = 'sha256:' + 'b'.repeat(64);
    const write = (pageNum: number) => w.__api.saveMultiSessionRange(
      'lesson',
      { documentDigest: digest, pageCount: 3, fileName: 'lesson.pdf', fileSize: 100 },
      { pages: [pageNum, pageNum], html: '<p>Page ' + pageNum + '</p>', documentDigest: digest }
    );
    const realNow = Date.now;
    try {
      Date.now = () => realNow() - 26 * 3600000;
      await write(1);
    } finally {
      Date.now = realNow;
    }
    await Promise.all([write(2), write(3)]);
    const current = await w.__api.loadMultiSession('lesson', digest);
    await w.__api.clearMultiSession('lesson');
    return { pages: current.ranges.map((r: any) => r.pages), cleared: await w.__api.loadMultiSession('lesson', digest) };
  });
  expect(saved).toEqual({ pages: [[2, 2], [3, 3]], cleared: null });
});

test('genuinely unreadable saved batch result records downgrade to pending instead of replaying a phantom completion', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => (window as any).__api.run());
  const corrupted = await page.evaluate(async () => {
    const w = window as any;
    const before = await w.__api.load({ throwOnError: true });
    const resultKey = before.files[0]._checkpointResultKey;
    const record = await w.idbKeyval.get(resultKey);
    await w.idbKeyval.set(resultKey, { ...record, serialized: '{unreadable-json' });
    return w.__api.load({ throwOnError: true });
  });
  expect(corrupted).toMatchObject({ _doneCount: 0, _pendingCount: 1, _failedCount: 1, _incompleteCount: 2 });
  expect(corrupted.files[0]).toMatchObject({ id: 'done', status: 'pending', result: null, _checkpointResultKey: null });
  expect(corrupted.files[1]).toMatchObject({ id: 'bad', status: 'failed' });
});
