import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

const aiBackendCode = readFileSync(resolve(process.cwd(), 'ai_backend_module.js'), 'utf8');
const antiCode = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');

function loadAIProvider() {
  const sandbox = {
    window: { AlloModules: {}, AlloFlowConfig: { timeouts: { aiImageMs: 5000 } } },
    console: { log() {}, warn() {}, error() {}, debug() {} },
    setTimeout,
    clearTimeout,
    URL,
    AbortSignal,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox.window;
  vm.runInNewContext(aiBackendCode, sandbox, { filename: 'ai_backend_module.js' });
  return sandbox.window.AIProvider;
}

const ONE_PIXEL_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

describe('AIProvider image routing, OpenAI normalization, Claude guard, and dual-key mix-and-match', () => {
  const AIProvider = loadAIProvider();

  it('throws a clear config-state error for Claude with imageProvider=auto instead of calling Anthropic images API', async () => {
    let calledUrl = null;
    const provider = new AIProvider({
      backend: 'claude',
      apiKey: 'sk-ant-test',
      imageProvider: 'auto',
      fetchWithRetry: async (url) => { calledUrl = url; return { ok: true, json: async () => ({}) }; },
    });
    await expect(provider.generateImage('A diagram of photosynthesis')).rejects.toMatchObject({
      isConfigState: true,
      message: expect.stringContaining('Claude does not include image generation'),
    });
    expect(calledUrl).toBeNull();
  });

  it('snaps OpenAI image size to 1024x1024, defaults Gemini model to gpt-image-1, and omits response_format', async () => {
    const calls = [];
    const provider = new AIProvider({
      backend: 'openai',
      apiKey: 'sk-openai-main',
      optimizeImage: async (dataUrl) => dataUrl,
      fetchWithRetry: async (url, opts) => {
        calls.push({ url, opts, body: JSON.parse(opts.body) });
        return { ok: true, json: async () => ({ data: [{ b64_json: ONE_PIXEL_PNG_B64 }] }) };
      },
    });
    const out = await provider.generateImage('A red apple', { width: 300 });
    expect(out).toContain('data:image/png;base64,');
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.openai.com/v1/images/generations');
    expect(calls[0].opts.headers.Authorization).toBe('Bearer sk-openai-main');
    expect(calls[0].body.model).toBe('gpt-image-1');
    expect(calls[0].body.size).toBe('1024x1024');
    expect(calls[0].body).not.toHaveProperty('response_format');
  });

  it('supports mix-and-match: Claude text + OpenAI separate image key', async () => {
    const calls = [];
    const provider = new AIProvider({
      backend: 'claude',
      apiKey: 'sk-ant-text-key',
      imageProvider: 'openai',
      imageApiKey: 'sk-openai-image-key',
      optimizeImage: async (dataUrl) => dataUrl,
      fetchWithRetry: async (url, opts) => {
        calls.push({ url, opts, body: JSON.parse(opts.body) });
        return { ok: true, json: async () => ({ data: [{ b64_json: ONE_PIXEL_PNG_B64 }] }) };
      },
    });
    const out = await provider.generateImage('Water cycle diagram', { width: 320 });
    expect(out).toContain('data:image/png;base64,');
    expect(calls[0].url).toBe('https://api.openai.com/v1/images/generations');
    expect(calls[0].opts.headers.Authorization).toBe('Bearer sk-openai-image-key');
    expect(calls[0].body.model).toBe('gpt-image-1');
    expect(calls[0].body.size).toBe('1024x1024');
  });

  it('supports mix-and-match: Claude text + Google Gemini separate image key', async () => {
    const calls = [];
    const provider = new AIProvider({
      backend: 'claude',
      apiKey: 'sk-ant-text-key',
      imageProvider: 'imagen',
      imageApiKey: 'AIza-gemini-image-key',
      optimizeImage: async (dataUrl) => dataUrl,
    });
    provider._requestFetch = async (url, opts) => {
      calls.push({ url, opts });
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: ONE_PIXEL_PNG_B64 } }] } }],
        }),
      };
    };
    const out = await provider.generateImage('Fraction bars', { width: 300 });
    expect(out).toContain('data:image/png;base64,');
    expect(calls[0].url).toContain('https://generativelanguage.googleapis.com/v1beta/models/');
    expect(calls[0].opts.headers['x-goog-api-key']).toBe('AIza-gemini-image-key');
  });
});

describe('Lazy module loading spinner pill in AlloFlowANTI.txt', () => {
  it('renders an accessible loading pill and progress cursor inside _alloAwaitModules', () => {
    expect(antiCode).toContain('const _alloSetModuleWaitIndicator = (label, active) =>');
    expect(antiCode).toContain("el.id = 'allo-module-loading-pill'");
    expect(antiCode).toContain("el.setAttribute('role', 'status')");
    expect(antiCode).toContain("el.setAttribute('aria-live', 'polite')");
    expect(antiCode).toContain('prefers-reduced-motion: reduce');
    expect(antiCode).toContain("document.body.style.cursor = 'progress'");
    expect(antiCode).toContain('_alloSetModuleWaitIndicator(label, true);');
    expect(antiCode).toContain('_alloSetModuleWaitIndicator(label, false);');
  });
});
