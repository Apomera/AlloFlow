import { beforeAll, describe, expect, it } from 'vitest';
import { loadAlloModule } from './setup.js';
import { afterEach, vi } from 'vitest';

let AIProvider;

beforeAll(() => {
  loadAlloModule('ai_backend_module.js');
  AIProvider = window.AIProvider;
  if (!AIProvider) throw new Error('AIProvider failed to register');
});

function createProvider(backend, fetchWithRetry, overrides = {}) {
  return new AIProvider({
    backend,
    apiKey: 'fixture-key',
    baseUrl: 'https://fixture.invalid',
    models: { default: 'fixture-primary', fallback: 'fixture-fallback' },
    fetchWithRetry,
    debugLog: () => {},
    warnLog: () => {},
    ...overrides,
  });
}

describe('AIProvider text cancellation', () => {
  it('rejects an already-aborted request before starting a transport', async () => {
    let calls = 0;
    const provider = createProvider('gemini', async () => {
      calls++;
      throw new Error('transport should not run');
    });
    const controller = new AbortController();
    controller.abort();

    await expect(provider.generateText('Plan a demo.', { signal: controller.signal }))
      .rejects.toMatchObject({ name: 'AbortError' });
    expect(calls).toBe(0);
  });

  it.each([
    ['gemini', { candidates: [{ content: { parts: [{ text: 'ok' }] }, finishReason: 'STOP' }] }],
    ['claude', { content: [{ text: 'ok' }] }],
    ['openai', { choices: [{ message: { content: 'ok' } }] }],
  ])('forwards the same signal to the %s transport', async (backend, body) => {
    const calls = [];
    const provider = createProvider(backend, async (_url, options) => {
      calls.push(options);
      return { json: async () => body };
    });
    const controller = new AbortController();

    await expect(provider.generateText('Plan a demo.', { signal: controller.signal })).resolves.toBe('ok');
    expect(calls).toHaveLength(1);
    expect(calls[0].signal).toBe(controller.signal);
  });

  it('does not retry or fall back when Gemini is aborted', async () => {
    let calls = 0;
    const provider = createProvider('gemini', async () => {
      calls++;
      const error = new Error('cancelled');
      error.name = 'AbortError';
      throw error;
    });
    const controller = new AbortController();

    await expect(provider.generateText('Plan a demo.', { signal: controller.signal }))
      .rejects.toMatchObject({ name: 'AbortError' });
    expect(calls).toBe(1);
  });

  it('does not convert a cancelled local stream into a non-stream retry', async () => {
    let calls = 0;
    const provider = createProvider('localai', async () => {
      calls++;
      const error = new Error('cancelled');
      error.name = 'AbortError';
      throw error;
    });
    const controller = new AbortController();

    await expect(provider._openaiGenerateText('Plan a demo.', {
      json: false,
      search: false,
      temperature: null,
      maxTokens: 128,
      onProgress: () => {},
      signal: controller.signal,
    })).rejects.toMatchObject({ name: 'AbortError' });
    expect(calls).toBe(1);
  });
});

describe('AIProvider image cancellation', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('rejects an already-aborted image request before starting transport', async () => {
    const calls = vi.fn();
    vi.stubGlobal('fetch', calls);
    const provider = createProvider('gemini', async () => { throw new Error('retry transport should not run'); });
    const controller = new AbortController();
    controller.abort();

    await expect(provider.generateImage('A classroom icon.', { signal: controller.signal }))
      .rejects.toMatchObject({ name: 'AbortError' });
    expect(calls).not.toHaveBeenCalled();
  });

  it('forwards the image signal and does not retry an aborted Gemini image request', async () => {
    const controller = new AbortController();
    const calls = [];
    vi.stubGlobal('fetch', vi.fn(async (_url, options) => {
      calls.push(options);
      const error = new Error('cancelled');
      error.name = 'AbortError';
      throw error;
    }));
    const provider = createProvider('gemini', async () => { throw new Error('fallback transport should not run'); });

    await expect(provider.generateImage('A classroom icon.', { signal: controller.signal }))
      .rejects.toMatchObject({ name: 'AbortError' });
    expect(calls).toHaveLength(1);
    expect(calls[0].signal).toBe(controller.signal);
  });

  it('forwards cancellation through Gemini image editing', async () => {
    const controller = new AbortController();
    let optionsSeen = null;
    vi.stubGlobal('fetch', vi.fn(async (_url, options) => {
      optionsSeen = options;
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ inlineData: { data: 'edited' } }] } }] }),
      };
    }));
    const provider = createProvider('gemini', async () => { throw new Error('fallback transport should not run'); });

    await expect(provider.editImage('Remove text.', 'source', { signal: controller.signal }))
      .resolves.toContain('data:image/png;base64');
    expect(optionsSeen.signal).toBe(controller.signal);
  });

  it('can be aborted while waiting for a transient image retry', async () => {
    const controller = new AbortController();
    const calls = vi.fn(async () => ({ status: 503, ok: false, text: async () => '' }));
    vi.stubGlobal('fetch', calls);
    const provider = createProvider('gemini', async () => { throw new Error('fallback transport should not run'); });

    const pending = provider.generateImage('A retrying classroom icon.', { signal: controller.signal });
    await vi.waitFor(() => expect(calls).toHaveBeenCalledTimes(1));
    controller.abort();

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    expect(calls).toHaveBeenCalledTimes(1);
  });
});

describe('AIProvider vision-analysis cancellation', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('rejects an already-aborted analysis before starting a transport', async () => {
    const calls = vi.fn();
    const provider = createProvider('openai', calls);
    const controller = new AbortController();
    controller.abort();

    await expect(provider.analyzeImage('Inspect this screen.', 'frame', {
      mimeType: 'image/jpeg',
      signal: controller.signal,
    })).rejects.toMatchObject({ name: 'AbortError' });
    expect(calls).not.toHaveBeenCalled();
  });

  it.each([
    ['openai', { choices: [{ message: { content: 'ok' } }] }],
    ['ollama', { message: { content: 'ok' } }],
  ])('forwards the same signal to the %s analysis transport', async (backend, body) => {
    const calls = [];
    const provider = createProvider(backend, async (_url, options) => {
      calls.push(options);
      return { json: async () => body };
    });
    const controller = new AbortController();

    await expect(provider.analyzeImage('Inspect this screen.', 'frame', {
      mimeType: 'image/jpeg',
      signal: controller.signal,
    })).resolves.toBe('ok');
    expect(calls).toHaveLength(1);
    expect(calls[0].signal).toBe(controller.signal);
  });

  it('rejects if cancellation arrives while an analysis response is being parsed', async () => {
    let releaseJson;
    const provider = createProvider('openai', async () => ({
      json: () => new Promise((resolve) => { releaseJson = resolve; }),
    }));
    const controller = new AbortController();
    const pending = provider.analyzeImage('Inspect this screen.', 'frame', {
      mimeType: 'image/jpeg',
      signal: controller.signal,
    });

    await vi.waitFor(() => expect(releaseJson).toBeTypeOf('function'));
    controller.abort();
    releaseJson({ choices: [{ message: { content: 'stale' } }] });

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('forwards the signal to Gemini analysis fetch', async () => {
    const controller = new AbortController();
    let optionsSeen = null;
    vi.stubGlobal('fetch', vi.fn(async (_url, options) => {
      optionsSeen = options;
      return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }) };
    }));
    const provider = createProvider('gemini', async () => { throw new Error('retry wrapper should not run'); });

    await expect(provider.analyzeImage('Inspect this screen.', 'frame', {
      mimeType: 'image/jpeg',
      signal: controller.signal,
    })).resolves.toBe('ok');
    expect(optionsSeen.signal).toBe(controller.signal);
  });
});
