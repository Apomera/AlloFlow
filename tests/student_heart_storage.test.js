import { expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

// Exercise the shipped loader, worker message relay and AlloCommands cache.
// Only the device storage, network and ONNX inference session are stand-ins.
const commands = readFileSync('allo_commands_module.js', 'utf8');
const loader = readFileSync('kokoro_fast_tts_loader.js', 'utf8');
const names = ['heart_v2g_noint8.onnx', 'us.plx2', 'tokenizer.json'];
const prefix = 'https://alloflow-cdn.pages.dev/runtime_assets/tts/';
const voice = 'af_heart_fast';

function student(files) {
  const fetch = vi.fn(async (url, init) => {
    const file = names.find(name => url === prefix + name);
    if (!file || init?.credentials !== 'omit' || init?.referrerPolicy !== 'no-referrer') throw new Error('Unexpected request');
    return new Response(readFileSync('runtime_assets/tts/' + file));
  });
  const device = {
    ready: async () => {},
    set: async (ns, key, value) => { if (ns === 'model_cache') files.set(key, value); },
    list: async () => Array.from(files.keys()),
    get: async (_, key) => files.get(key),
  };
  const env = {
    React: {}, alloDeviceStorage: device, __alloStudentAiDisabled: true, __alloLearnerRoleActive: true,
    location: new URL('https://student.example/reader'), navigator: { onLine: true },
    __alloCreateVerifiedWorker: async (graph, source) => {
      expect(graph).toBe('ort121');
      const listeners = [];
      const worker = {
        postMessage: data => {
          listeners.forEach(listener => listener({ data }));
          return self.onmessage({ data });
        },
        terminate() {},
      };
      const self = {
        location: { origin: env._isDesktopBundledApp ? env.location.origin : 'null' }, crypto: webcrypto,
        addEventListener: (_, listener) => listeners.push(listener),
        postMessage: data => worker.onmessage({ data }),
      };
      const runtime = async () => ({ InferenceSession: { create: async () => ({}) } });
      new Function('self', 'fetch', '__alloRuntimeImport', source)(self, fetch, runtime);
      return worker;
    },
  };
  new Function('window', commands)(env);
  new Function('window', loader)(env);
  return { env, fetch, engine: env._kokoroFastTTS, cache: env.AlloModules.AlloCommands.modelCache };
}

it('saves verified Heart Fast files through Device Storage and reopens them with no asset requests', async () => {
  const files = new Map();
  const first = student(files);
  expect(await first.engine.init(null, voice, { studentHeart: 'download' })).toBe(true);
  expect(first.fetch.mock.calls.map(([url]) => url).sort()).toEqual(names.map(name => prefix + name).sort());
  expect(first.env.__alloStudentAiDisabled).toBe(true);
  expect(Array.from(files.keys()).sort()).toEqual(names.flatMap(name => ['c:0:' + prefix + name, 'u:' + prefix + name]).sort());
  first.engine.dispose();

  const next = student(files);
  next.env.__alloOfflineOnly = true;
  expect(await next.cache.hasUrlLike(['runtime_assets/tts/', 'heart_v2g_noint8.onnx'])).toBe(true);
  expect(await next.engine.init(null, voice, { studentHeart: 'cached' })).toBe(true);
  expect(next.engine.isVoiceReady(voice)).toBe(true);
  expect(next.fetch).not.toHaveBeenCalled();
  next.engine.dispose();

  const torn = student(files);
  files.delete('c:0:' + prefix + names[0]);
  await expect(torn.engine.init(null, voice, { studentHeart: 'cached' })).rejects.toThrow(/Saved voice file unavailable/);
  expect(torn.fetch).not.toHaveBeenCalled();
  torn.engine.dispose();
});

it('does not extend the student download to a different voice or override offline mode', async () => {
  const { env, fetch, engine } = student(new Map());
  expect(await engine.init(null, 'am_miles_fast', { studentHeart: 'download' })).toBe(false);
  env.__alloOfflineOnly = true;
  expect(await engine.init(null, voice, { studentHeart: 'download' })).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
  engine.dispose();
});

it.each([true, false])('keeps desktop Heart Fast on the packaged origin when installed files are available=%s', async available => {
  const { env, fetch, engine } = student(new Map());
  const local = 'http://127.0.0.1:32173/app/';
  env._isDesktopBundledApp = true;
  env.location = new URL(local);
  fetch.mockImplementation(async url => {
    const file = names.find(name => url === local + 'runtime_assets/tts/' + name);
    return available && file ? new Response(readFileSync('runtime_assets/tts/' + file)) : new Response(null, { status: 404 });
  });
  try {
    const request = engine.init(null, voice, { studentHeart: 'download' });
    if (available) await expect(request).resolves.toBe(true);
    else await expect(request).rejects.toThrow(/404/);
    const requests = fetch.mock.calls.map(([url]) => url);
    expect(requests.length).toBeGreaterThan(0);
    expect(requests.every(url => url.startsWith(local + 'runtime_assets/tts/'))).toBe(true);
  } finally { engine.dispose(); }
});

it('can read for this visit when the learner declines persistent Device Storage', async () => {
  const files = new Map();
  const { env, engine, fetch } = student(files);
  env.alloDeviceStorage.ready = vi.fn(async () => { throw new Error('Storage declined'); });
  expect(await engine.init(null, voice, { studentHeart: 'download' })).toBe(true);
  expect(engine.isVoiceReady(voice)).toBe(true);
  expect(files.size).toBe(0);
  expect(fetch.mock.calls.map(([url]) => url).sort()).toEqual(names.map(name => prefix + name).sort());
  engine.dispose();
});

it('checks the current download policy again before the worker requests a voice', async () => {
  const { env, engine, fetch, cache } = student(new Map());
  const create = env.__alloCreateVerifiedWorker;
  env.__alloCreateVerifiedWorker = async (...args) => {
    const worker = await create(...args);
    cache.policy = () => 'off';
    return worker;
  };
  expect(await engine.init(null, voice, { studentHeart: 'download' })).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
  engine.dispose();
});
