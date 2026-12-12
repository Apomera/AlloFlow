import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');

function loadCacheManager(storage = createStorage()) {
  const start = anti.indexOf('const ALLO_PDF_REMEDIATION_CACHE = (() => {');
  const end = anti.indexOf('\nconst ALLO_EVALUATION_PORTAL_URL_KEY', start);
  if (start < 0 || end < 0) throw new Error('PDF remediation cache helper block not found');
  return new Function('localStorage', 'window', anti.slice(start, end) + '\nreturn ALLO_PDF_REMEDIATION_CACHE;')(storage, {});
}

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial).map(([key, value]) => [key, String(value)]));
  return {
    get length() { return values.size; },
    key(index) { return Array.from(values.keys())[index] ?? null; },
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
    has(key) { return values.has(key); },
  };
}

const cache = loadCacheManager();
const remediationPayload = ({ name, savedAt, beforeScore, afterScore, pageCount = 1, sourceText = 'private source text', auditResult = null }) => JSON.stringify({
  documentName: name,
  savedAt,
  pdfFixResult: { sourceText, finalText: sourceText + ' remediated', beforeScore, afterScore, pageCount },
  ...(auditResult ? { auditResult } : {})
});

describe('PDF remediation device-cache ownership', () => {
  it('dismisses only the latest exact result and automatically reveals a newer one', () => {
    const first = cache.ENTRY_PREFIX + 'first.pdf__100__abc';
    const second = cache.ENTRY_PREFIX + 'second.pdf__200__def';
    const storage = createStorage({ [first]: remediationPayload({ name: 'First', savedAt: Date.now() }), [cache.LATEST_KEY]: first });

    expect(cache.isLatestDismissed(storage)).toBe(false);
    expect(cache.dismissLatest(storage)).toBe(true);
    expect(cache.dismissedStorageKey(storage)).toBe(first);
    expect(cache.isLatestDismissed(storage)).toBe(true);

    storage.setItem(second, remediationPayload({ name: 'Second', savedAt: Date.now() }));
    storage.setItem(cache.LATEST_KEY, second);
    expect(cache.isLatestDismissed(storage)).toBe(false);

    cache.clearDismissal(storage);
    expect(storage.getItem(cache.DISMISSED_KEY)).toBeNull();
  });

  it('deletes every remediation cache generation but preserves unrelated local data', () => {
    const first = cache.ENTRY_PREFIX + 'first.pdf__100__abc';
    const second = cache.ENTRY_PREFIX + 'second.pdf__200__def';
    const storage = createStorage({
      [first]: '{"result":1}',
      [second]: '{"result":2}',
      [cache.LATEST_KEY]: second,
      [cache.LEGACY_KEY]: '{"legacy":true}',
      [cache.DISMISSED_KEY]: second,
      allo_preferences: '{"contrast":"high"}',
      other_app_cache: 'leave me alone',
    });

    expect(cache.clear(storage)).toEqual({ ok: true, failed: 0, removed: 2 });
    expect(storage.has(first)).toBe(false);
    expect(storage.has(second)).toBe(false);
    expect(storage.has(cache.LATEST_KEY)).toBe(false);
    expect(storage.has(cache.LEGACY_KEY)).toBe(false);
    expect(storage.has(cache.DISMISSED_KEY)).toBe(false);
    expect(storage.getItem('allo_preferences')).toBe('{"contrast":"high"}');
    expect(storage.getItem('other_app_cache')).toBe('leave me alone');
  });

  it('lists all valid generations newest-first without exposing document content', () => {
    const first = cache.ENTRY_PREFIX + 'first.pdf__100__abc';
    const second = cache.ENTRY_PREFIX + 'second.pdf__200__def';
    const storage = createStorage({
      [first]: remediationPayload({ name: 'First lesson.pdf', savedAt: Date.now() - 120000, beforeScore: 61, afterScore: 92, sourceText: 'first private passage' }),
      [second]: remediationPayload({
        name: 'Second lesson.pdf', savedAt: Date.now() - 60000, beforeScore: 72, afterScore: 97,
        pageCount: 4, sourceText: 'second private passage',
        auditResult: { score: 72, summary: 'Full saved audit context', scores: [{ key: 'structure', score: 70 }] }
      }),
      [cache.LATEST_KEY]: second,
    });

    const summaries = cache.listSummaries(storage);
    expect(summaries.map(entry => entry.documentName)).toEqual(['Second lesson.pdf', 'First lesson.pdf']);
    expect(summaries[0]).toMatchObject({ storageKey: second, beforeScore: 72, afterScore: 97, pageCount: 4 });
    expect(JSON.stringify(summaries)).not.toContain('private passage');
    expect(summaries[0]).not.toHaveProperty('pdfFixResult');
    expect(summaries[0]).not.toHaveProperty('auditResult');
    expect(cache.readEntry(storage, first)?.pdfFixResult.sourceText).toBe('first private passage');
    expect(cache.readEntry(storage, second)?.auditResult).toMatchObject({ score: 72, summary: 'Full saved audit context' });
  });

  it('deletes one selected generation and promotes the newest remaining entry', () => {
    const first = cache.ENTRY_PREFIX + 'first.pdf__100__abc';
    const second = cache.ENTRY_PREFIX + 'second.pdf__200__def';
    const storage = createStorage({
      [first]: remediationPayload({ name: 'First.pdf', savedAt: Date.now() - 120000, beforeScore: 60, afterScore: 90 }),
      [second]: remediationPayload({ name: 'Second.pdf', savedAt: Date.now() - 60000, beforeScore: 70, afterScore: 95 }),
      [cache.LATEST_KEY]: second,
      [cache.DISMISSED_KEY]: second,
      allo_preferences: '{"contrast":"high"}',
    });

    expect(cache.remove(storage, second)).toBe(true);
    expect(storage.getItem(second)).toBeNull();
    expect(storage.getItem(cache.LATEST_KEY)).toBe(first);
    expect(storage.getItem(cache.DISMISSED_KEY)).toBeNull();
    expect(cache.listSummaries(storage).map(entry => entry.storageKey)).toEqual([first]);
    expect(storage.getItem('allo_preferences')).toBe('{"contrast":"high"}');
    expect(cache.remove(storage, 'allo_preferences')).toBe(false);
  });

  it('rejects expired and undated records, falls back safely, and never extends the original lifetime', () => {
    const stale = cache.ENTRY_PREFIX + 'old';
    const fresh = cache.ENTRY_PREFIX + 'fresh';
    const unknown = cache.ENTRY_PREFIX + 'unknown';
    const future = cache.ENTRY_PREFIX + 'future';
    const storage = createStorage({
      [cache.LATEST_KEY]: stale, [cache.DISMISSED_KEY]: stale,
      [stale]: remediationPayload({ name: 'Old', savedAt: Date.now() - cache.RETENTION_MS }),
      [fresh]: remediationPayload({ name: 'New', savedAt: Date.now() - 3600000 }),
      [unknown]: remediationPayload({ name: 'No date' }),
      [future]: remediationPayload({ name: 'Clock error', savedAt: Date.now() + 60000 }),
      [cache.LEGACY_KEY]: remediationPayload({ name: 'Too old', savedAt: Date.now() - 2 * cache.RETENTION_MS }),
    });
    const original = storage.getItem(fresh);
    expect(cache.latestStorageKey(storage)).toBe(fresh);
    expect(cache.listSummaries(storage).map(s => s.documentName)).toEqual(['New']);
    expect(cache.readEntry(storage, stale)).toBeNull();
    expect(storage.getItem(fresh)).toBe(original);
    cache.purgeExpired(storage);
    expect(storage.has(stale)).toBe(false);
    expect(storage.has(cache.LEGACY_KEY)).toBe(false);
    expect(storage.has(cache.DISMISSED_KEY)).toBe(false);
    expect(storage.getItem(cache.LATEST_KEY)).toBe(fresh);
    const before = cache.readEntry(storage, fresh);
    const data = { pdfFixResult: before.pdfFixResult, runId: null };
    const copy = cache.saveEntry(storage, fresh, data);
    expect(cache.readEntry(storage, fresh).expiresAt).toBe(before.expiresAt);
    cache.remove(storage, fresh);
    expect(cache.saveEntry(storage, fresh, data, copy)).toBeNull();
    expect(storage.has(fresh)).toBe(false);
  });

  it('caps a forged future expiry and honours an earlier deadline', () => {
    const key = cache.ENTRY_PREFIX + 'deadline';
    const data = JSON.parse(remediationPayload({ name: 'Worksheet', savedAt: Date.now() - 1000 }));
    const storage = createStorage();
    for (const [createdAt, expiresAt] of [
      [Date.now() - 3 * cache.RETENTION_MS, Date.now() + cache.RETENTION_MS],
      [Date.now() - 2000, Date.now() - 100],
    ]) {
      storage.setItem(key, JSON.stringify({ ...data, createdAt, expiresAt }));
      expect(cache.readEntry(storage, key)).toBeNull();
    }
  });

  it('keeps a private tab private when another tab re-enables saving', () => {
    const storage = createStorage();
    const first = loadCacheManager(storage), second = loadCacheManager(storage);
    const key = cache.ENTRY_PREFIX + 'lesson';
    const data = { pdfFixResult: { sourceText: 'synthetic' } };
    expect(first.setSessionOnly(true)).toBe(true);
    expect(second.sessionOnly()).toBe(true);
    expect(first.setSessionOnly(false)).toBe(true);
    expect(second.saveEntry(storage, key, data)).toBeNull();
    expect(storage.has(key)).toBe(false);
    second.setSessionOnly(false);
    expect(second.saveEntry(storage, key, data)).toMatchObject({ storageKey: key });
    expect(storage.getItem(cache.LATEST_KEY)).toBe(key);
  });

  it('preserves the old pointer on quota failure and reports incomplete deletion', () => {
    const key = cache.ENTRY_PREFIX + 'lesson';
    const storage = createStorage({ [key]: remediationPayload({ name: 'One', savedAt: Date.now() }), [cache.LATEST_KEY]: key });
    storage.setItem = () => { throw new Error('quota'); };
    expect(() => cache.saveEntry(storage, key + '2', { pdfFixResult: { sourceText: 'next' } })).toThrow('quota');
    expect(storage.getItem(cache.LATEST_KEY)).toBe(key);
    const remove = storage.removeItem;
    storage.removeItem = k => { if (k === key) throw new Error('blocked'); remove(k); };
    expect(cache.clear(storage)).toEqual({ ok: false, failed: 1, removed: 0 });
    expect(cache.latestStorageKey(storage)).toBe(key);
  });

  it('will not follow a corrupted latest pointer into an unrelated AlloFlow key', () => {
    const storage = createStorage({
      [cache.LATEST_KEY]: 'allo_preferences',
      allo_preferences: '{"contrast":"high"}',
    });

    expect(cache.latestStorageKey(storage)).toBe('');
    expect(cache.dismissLatest(storage)).toBe(false);
    expect(storage.getItem(cache.DISMISSED_KEY)).toBeNull();
  });
});
