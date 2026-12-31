import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
const source = readFileSync('utils_pure_source.jsx', 'utf8');
const start = source.indexOf('const _keyvalStores ='), end = source.indexOf('const PROVIDER_RETRY_AFTER_MAX_MS', start);
function storageHarness({ window = {}, bridgeWanted = false, bridge = async () => ({ get: async () => null }) } = {}) {
  return new Function('window', 'warnLog', '_dsBridgeWanted', '_dsBridge', '_dsMirrorSet',
    source.slice(start, end) + '\nreturn storageDB;')(window, vi.fn(), bridgeWanted, bridge, vi.fn());
}
const readHarness = options => storageHarness(options).get;
describe('device connection recovery', () => {
  const closed = () => new DOMException('The database connection is closing.', 'InvalidStateError');
  const strict = { throwOnError: true, localOnly: true };

  it('reopens once for concurrent refreshes and uses that same store for every later operation', async () => {
    const device = new Map([['work', '{"answer":"unchanged"}']]);
    const replacement = vi.fn();
    const bridge = vi.fn();
    const api = {
      createStore: vi.fn(() => replacement),
      get: vi.fn(async (k, store) => { if (store !== replacement) throw closed(); return device.get(k); }),
      set: vi.fn(async (k, v, store) => { expect(store).toBe(replacement); device.set(k, v); }),
      del: vi.fn(async (k, store) => { expect(store).toBe(replacement); device.delete(k); }),
      clear: vi.fn(async store => { expect(store).toBe(replacement); device.clear(); })
    };
    const db = storageHarness({ window: { idbKeyval: api }, bridge });
    const result = await Promise.all([db.get('work', strict), db.get('work', strict)]);
    expect(result).toEqual([{answer: 'unchanged'}, {answer: 'unchanged'}]);
    expect(api.createStore).toHaveBeenCalledTimes(1);
    expect(api.createStore).toHaveBeenCalledWith('keyval-store', 'keyval');
    await expect(db.set('work', {answer: 'new'}, strict)).resolves.toBe(true);
    await expect(db.get('work', strict)).resolves.toEqual({answer: 'new'});
    await db.del('work');
    expect(device.has('work')).toBe(false);
    await db.clear();
    expect(api.clear).toHaveBeenCalledWith(replacement);
    expect(api.get).toHaveBeenCalledTimes(5);
    expect(bridge).not.toHaveBeenCalled();
  });

  it('handles a write as the first operation after suspension and can reopen again later', async () => {
    const stores = [vi.fn(), vi.fn()];
    let generation = 0;
    const api = {
      createStore: vi.fn(() => stores[generation]),
      set: vi.fn(async (k, value, store) => { if (store !== stores[generation]) throw closed(); })
    };
    const db = storageHarness({ window: { idbKeyval: api } });
    await expect(db.set('work', {draft: 1}, strict)).resolves.toBe(true);
    generation++;
    await expect(db.set('work', {draft: 2}, strict)).resolves.toBe(true);
    expect(api.createStore).toHaveBeenCalledTimes(2);
    expect(api.set).toHaveBeenCalledTimes(4);
    expect(api.set).toHaveBeenLastCalledWith('work', '{"draft":2}', stores[1]);
  });

  it('preserves strict errors and never substitutes bridge data after a second failure', async () => {
    const bridge = vi.fn();
    const api = { get: vi.fn(async () => { throw closed(); }), createStore: vi.fn(() => vi.fn()) };
    const db = storageHarness({ window: { idbKeyval: api }, bridgeWanted: true, bridge });
    await expect(db.get('work', strict)).rejects.toMatchObject({ name: 'InvalidStateError' });
    expect(api.get).toHaveBeenCalledTimes(2);
    expect(api.createStore).toHaveBeenCalledTimes(1);
    expect(bridge).not.toHaveBeenCalled();
  });

  it.each(['QuotaExceededError', 'SecurityError', 'AbortError'])('does not retry %s', async name => {
    const error = new DOMException('unavailable', name);
    const api = { set: vi.fn(async () => { throw error; }), createStore: vi.fn() };
    const db = storageHarness({ window: { idbKeyval: api } });
    await expect(db.set('work', {}, strict)).rejects.toBe(error);
    expect(api.set).toHaveBeenCalledTimes(1);
    expect(api.createStore).not.toHaveBeenCalled();
  });
});
describe('optional strict storage reads for recovery', () => {
  it('distinguishes missing initialization from an empty saved record', async () => {
    const unavailable = readHarness();
    await expect(unavailable('batch')).resolves.toBeNull();
    await expect(unavailable('batch', { throwOnError: true })).rejects.toThrow('not ready');
    const empty = readHarness({ window: { idbKeyval: { get: async () => undefined } } });
    await expect(empty('batch', { throwOnError: true })).resolves.toBeNull();
  });
  it('lets recovery retry an IDB read error while preserving legacy fallback behavior', async () => {
    const get = readHarness({ window: { idbKeyval: { get: async () => { throw new Error('Storage read denied'); } } } });
    await expect(get('batch')).resolves.toBeNull();
    await expect(get('batch', { throwOnError: true })).rejects.toThrow('Storage read denied');
  });
  it('surfaces bridge failures when local storage is empty', async () => {
    const get = readHarness({ window: { idbKeyval: { get: async () => undefined } }, bridgeWanted: true,
      bridge: async () => { throw new Error('Bridge unavailable'); } });
    await expect(get('batch')).resolves.toBeNull();
    await expect(get('batch', { throwOnError: true })).rejects.toThrow('Bridge unavailable');
  });
  it('still decodes saved values and reports corrupt data to strict callers', async () => {
    const values = new Map([['valid', '{"saved":true}'], ['corrupt', 'invalid json']]);
    const get = readHarness({ window: { idbKeyval: { get: async key => values.get(key) } } });
    await expect(get('valid', { throwOnError: true })).resolves.toEqual({ saved: true });
    await expect(get('corrupt')).resolves.toBeNull();
    await expect(get('corrupt', { throwOnError: true })).rejects.toThrow();
  });
});
