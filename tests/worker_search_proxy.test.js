import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

// GET /search on the catalog Worker replaces the retired Firebase search proxy
// as the Canvas web-search transport. It is deliberately unauthenticated
// (Canvas cannot mint Firebase Auth/App Check tokens) while spending a paid
// Serper budget, so the guards below are the whole security story: they are
// pinned here rather than left to review.

let worker;

beforeAll(async () => {
  // Load the real module from its location so local imports resolve without a build.
  worker = (await import('../catalog/cloudflare-worker/src/index.js')).default;
});

function kvStub() {
  const store = new Map();
  return {
    store,
    get: async (k) => (store.has(k) ? store.get(k) : null),
    put: async (k, v) => { store.set(k, v); },
  };
}

function cacheStub() {
  const store = new Map();
  return {
    default: {
      match: async (req) => {
        const hit = store.get(req.url);
        return hit ? new Response(hit, { headers: { 'Content-Type': 'application/json' } }) : undefined;
      },
      put: async (req, res) => { store.set(req.url, await res.text()); },
    },
  };
}

function get(url, headers = {}) {
  return new Request(url, { method: 'GET', headers });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('worker GET /search', () => {
  it('accepts any topic, with or without an intent', async () => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const topic = 'How clouds form over mountains';
    const url = 'https://w.dev/search?q=' + encodeURIComponent(topic);
    for (const suffix of ['', '&intent=automatic', '&intent=USER-TOPIC', '&intent=user-topic']) {
      const res = await worker.fetch(get(url + suffix), { SERPER_API_KEY: 'k' });
      expect(res.status, suffix || 'no intent').toBe(200);
    }
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ q: topic, num: 5 });
  });

  it('rejects malformed or oversized explicit topics before cache or provider access', async () => {
    const match = vi.fn(), fetchMock = vi.fn();
    vi.stubGlobal('caches', { default: { match } });
    vi.stubGlobal('fetch', fetchMock);
    for (const topic of ['', ' \t ', 'clouds\u0000private', 'x'.repeat(501)]) {
      const res = await worker.fetch(get('https://w.dev/search?intent=user-topic&q=' + encodeURIComponent(topic)), { SERPER_API_KEY: 'k' });
      expect(res.status).toBe(400);
      expect((await res.json()).error).toBe('query-refused');
    }
    expect(match).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(['R', '\u03c0', 'AI'])('searches short explicit topics such as %s', async topic => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const res = await worker.fetch(get('https://w.dev/search?intent=user-topic&q=' + encodeURIComponent(topic)), { SERPER_API_KEY: 'k' });
    expect(res.status).toBe(200);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).q).toBe(topic);
  });

  it('returns 503 rather than failing open when no Serper key is configured', async () => {
    vi.stubGlobal('caches', cacheStub());
    const res = await worker.fetch(get('https://w.dev/search?q=main+idea'), {});
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe('search-not-configured');
  });

  it('honours the kill switch without a redeploy', async () => {
    vi.stubGlobal('caches', cacheStub());
    const res = await worker.fetch(get('https://w.dev/search?q=main+idea'), {
      SERPER_API_KEY: 'k',
      DISABLE_SEARCH_PROXY: 'true',
    });
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe('search-disabled');
  });

  it('rejects an empty query before spending an API credit', async () => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const res = await worker.fetch(get('https://w.dev/search?q=%20'), { SERPER_API_KEY: 'k' });
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('normalizes results and never leaks the API key to the client', async () => {
    vi.stubGlobal('caches', cacheStub());
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
      organic: [
        { link: 'https://www.thecorestandards.org/RI/3/2/', title: 'RI.3.2', snippet: 'Main idea.' },
        { link: 'javascript:alert(1)', title: 'bad', snippet: 'nope' },
      ],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })));

    const res = await worker.fetch(get('https://w.dev/search?q=main+idea&num=5'), { SERPER_API_KEY: 'super-secret' });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    // Non-http(s) URLs are dropped, not passed through to the browser.
    expect(body.results).toHaveLength(1);
    expect(body.results[0].url).toBe('https://www.thecorestandards.org/RI/3/2/');
    expect(body.results[0].source).toBe('Serper');
    expect(JSON.stringify(body)).not.toContain('super-secret');
  });

  it('sends the key upstream as a header only', async () => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await worker.fetch(get('https://w.dev/search?q=main+idea'), { SERPER_API_KEY: 'super-secret' });

    const [upstreamUrl, options] = fetchMock.mock.calls[0];
    expect(String(upstreamUrl)).toBe('https://google.serper.dev/search');
    expect(String(upstreamUrl)).not.toContain('super-secret');
    expect(options.headers['X-API-KEY']).toBe('super-secret');
  });

  it('caps the result count no matter what the caller asks for', async () => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await worker.fetch(get('https://w.dev/search?q=main+idea&num=500'), { SERPER_API_KEY: 'k' });

    expect(JSON.parse(fetchMock.mock.calls[0][1].body).num).toBe(10);
  });

  it('serves a repeat query from cache without calling upstream again', async () => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({
      organic: [{ link: 'https://example.org/a', title: 'A', snippet: 'a' }],
    }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const env = { SERPER_API_KEY: 'k', SEARCH_RATE: kvStub() };

    await worker.fetch(get('https://w.dev/search?q=main+idea'), env);
    const second = await worker.fetch(get('https://w.dev/search?q=main+idea'), env);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((await second.json()).cached).toBe(true);
  });

  it('does not throttle a school-sized burst from one NAT address', async () => {
    // A building of teachers shares one CF-Connecting-IP. The per-IP cap must
    // be loose enough that ordinary classroom traffic never trips it — the
    // daily budget, not the rate limit, is what protects the credit balance.
    vi.stubGlobal('caches', cacheStub());
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 })));
    const env = { SERPER_API_KEY: 'k', SEARCH_RATE: kvStub() };
    const headers = { 'CF-Connecting-IP': '203.0.113.9' };

    const statuses = [];
    // 40 distinct queries in one minute from one school. Cache cannot absorb them.
    for (let i = 0; i < 40; i++) {
      const res = await worker.fetch(get(`https://w.dev/search?q=site:thecorestandards.org+RI.3.${i + 1}+official+standard`, headers), env);
      statuses.push(res.status);
    }

    expect(statuses.every((s) => s === 200)).toBe(true);
  });

  it('still stops a runaway loop from one IP', async () => {
    vi.stubGlobal('caches', cacheStub());
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 })));
    const env = { SERPER_API_KEY: 'k', SEARCH_RATE: kvStub(), SEARCH_RATE_PER_MINUTE: '5' };
    const headers = { 'CF-Connecting-IP': '203.0.113.9' };

    const statuses = [];
    for (let i = 0; i < 9; i++) {
      const res = await worker.fetch(get(`https://w.dev/search?q=site:thecorestandards.org+RI.3.${i + 1}+official+standard`, headers), env);
      statuses.push(res.status);
    }

    expect(statuses.slice(0, 5).every((s) => s === 200)).toBe(true);
    expect(statuses.filter((s) => s === 429).length).toBeGreaterThan(0);
  });

  it('enforces a daily budget across all users, with its own error code', async () => {
    // The guard that actually protects a one-time 2,500-search free credit.
    vi.stubGlobal('caches', cacheStub());
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 })));
    const env = { SERPER_API_KEY: 'k', SEARCH_RATE: kvStub(), SEARCH_DAILY_BUDGET: '3' };

    const bodies = [];
    for (let i = 0; i < 5; i++) {
      // Different IPs — the daily budget is global, not per-client.
      const res = await worker.fetch(get(`https://w.dev/search?q=site:thecorestandards.org+RI.3.${i + 1}+official+standard`, { 'CF-Connecting-IP': `198.51.100.${i}` }), env);
      bodies.push({ status: res.status, body: await res.json() });
    }

    expect(bodies.slice(0, 3).every((b) => b.status === 200)).toBe(true);
    expect(bodies[3].status).toBe(429);
    // Distinguishable from rate-limiting: retrying in a minute will not help.
    expect(bodies[3].body.error).toBe('daily-budget-exhausted');
    expect(bodies[3].body.retryAfterHint).toBe('tomorrow');
  });

  it('lets a cache hit through even when the daily budget is spent', async () => {
    // Cache hits cost no Serper credit, so refusing them would degrade the app
    // for no saving.
    vi.stubGlobal('caches', cacheStub());
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
      organic: [{ link: 'https://example.org/a', title: 'A', snippet: 'a' }],
    }), { status: 200 })));
    const env = { SERPER_API_KEY: 'k', SEARCH_RATE: kvStub(), SEARCH_DAILY_BUDGET: '1' };

    const first = await worker.fetch(get('https://w.dev/search?q=photosynthesis'), env);
    expect(first.status).toBe(200);

    // Budget is now spent, but this exact query is cached.
    const cached = await worker.fetch(get('https://w.dev/search?q=photosynthesis'), env);
    expect(cached.status).toBe(200);
    expect((await cached.json()).cached).toBe(true);

    // A different query is correctly refused.
    const fresh = await worker.fetch(get('https://w.dev/search?q=water+cycle'), env);
    expect(fresh.status).toBe(429);
  });

  it('fails open when the rate-limit namespace is not bound', async () => {
    // A missing KV binding must not take search offline.
    vi.stubGlobal('caches', cacheStub());
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 })));

    const res = await worker.fetch(get('https://w.dev/search?q=photosynthesis'), { SERPER_API_KEY: 'k' });

    expect(res.status).toBe(200);
  });

  it('does not forward the upstream error body', async () => {
    vi.stubGlobal('caches', cacheStub());
    vi.stubGlobal('fetch', vi.fn(async () => new Response('Serper says: bad key sk-live-123', { status: 403 })));

    const res = await worker.fetch(get('https://w.dev/search?q=main+idea'), { SERPER_API_KEY: 'k' });
    const body = await res.json();

    expect(res.status).toBe(502);
    expect(JSON.stringify(body)).not.toContain('sk-live-123');
    expect(body.error).toBe('search-provider-error');
  });

  it('uses workerd-compatible redirect:manual and rejects 3xx upstream redirects without following them', async () => {
    vi.stubGlobal('caches', cacheStub());
    const workerdGuard = (init) => {
      if (init && init.redirect === 'error') {
        throw new TypeError('Invalid redirect value, must be one of "follow" or "manual"');
      }
    };
    const okFetch = vi.fn(async (_url, init) => {
      workerdGuard(init);
      return new Response(JSON.stringify({
        organic: [{ link: 'https://example.org/photosynthesis', title: 'Photosynthesis', snippet: 'Plants make food.' }],
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    });
    vi.stubGlobal('fetch', okFetch);

    const okRes = await worker.fetch(get('https://w.dev/search?q=photosynthesis'), { SERPER_API_KEY: 'k' });
    expect(okRes.status).toBe(200);
    expect(okFetch.mock.calls[0][1].redirect).toBe('manual');

    const redirectFetch = vi.fn(async (_url, init) => {
      workerdGuard(init);
      return new Response('redirecting', { status: 302, headers: { Location: 'https://evil.example/steal-key' } });
    });
    vi.stubGlobal('fetch', redirectFetch);

    const redirRes = await worker.fetch(get('https://w.dev/search?q=water+cycle'), { SERPER_API_KEY: 'k' });
    const redirBody = await redirRes.json();
    expect(redirRes.status).toBe(502);
    expect(redirBody.error).toBe('search-provider-error');
    expect(redirBody.status).toBe(302);
    expect(JSON.stringify(redirBody)).not.toContain('evil.example');
    expect(redirectFetch).toHaveBeenCalledTimes(1);
  });

  it('uses workerd-compatible redirect:manual for Turnstile siteverify and rejects 3xx redirects', async () => {
    const fetchMock = vi.fn(async (_url, init) => {
      if (init && init.redirect === 'error') {
        throw new TypeError('Invalid redirect value, must be one of "follow" or "manual"');
      }
      return new Response('', { status: 302, headers: { Location: 'https://evil.example/turnstile' } });
    });
    vi.stubGlobal('fetch', fetchMock);
    const submitRate = kvStub();
    const res = await worker.fetch(new Request('https://w.dev/submitBug', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Turnstile-Token': 'tok-123' },
      body: JSON.stringify({ type: 'Bug Report', notes: 'test' }),
    }), { SUBMIT_RATE: submitRate, BUG_REPORTS: kvStub(), TURNSTILE_SECRET: 'ts-secret' });
    const body = await res.json();
    expect(res.status).toBe(403);
    expect(body.error).toBe('turnstile-failed');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].redirect).toBe('manual');
  });
describe('worker GET /source-metadata', () => {
  it('follows one safe redirect and parses structured metadata', async () => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 302, headers: { Location: 'https://example.org/final' } }))
      .mockResolvedValueOnce(new Response('<html><head><title>Ignored fallback</title><meta name="citation_doi" content="10.1234/example"><script type="application/ld+json">{"@type":"Book","name":"The Yellow Wallpaper","author":{"@type":"Person","name":"Charlotte Perkins Gilman"},"datePublished":"1892","identifier":"9781234567890"}</script></head></html>', { status: 200, headers: { 'Content-Type': 'text/html' } }));
    vi.stubGlobal('fetch', fetchMock);

    const res = await worker.fetch(get('https://w.dev/source-metadata?url=https%3A%2F%2Fexample.org%2Fstart'), { SEARCH_RATE: kvStub() });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.finalUrl).toBe('https://example.org/final');
    expect(body.metadata).toMatchObject({ title: 'The Yellow Wallpaper', creator: 'Charlotte Perkins Gilman', date: '1892', doi: '10.1234/example', isbn: '9781234567890' });
    expect(body.metadata.signals.jsonLd).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][1].redirect).toBe('manual');
  });

  it('rejects an unsafe redirect target', async () => {
    vi.stubGlobal('caches', cacheStub());
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 302, headers: { Location: 'http://127.0.0.1/private' } })));

    const res = await worker.fetch(get('https://w.dev/source-metadata?url=https%3A%2F%2Fexample.org%2Fstart'), { SEARCH_RATE: kvStub() });
    expect(res.status).toBe(502);
    expect((await res.json()).error).toBe('metadata-redirect-invalid');
  });

  it('fails closed on /source-metadata when SEARCH_RATE is unbound', async () => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const res = await worker.fetch(get('https://w.dev/source-metadata?url=https%3A%2F%2Fexample.org%2Fstart'), {});
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe('rate-limited');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('blocks .localdomain, .arpa, and metadata.goog SSRF targets, rotates search IP HMAC keys daily, and sets security headers on OPTIONS', async () => {
    vi.stubGlobal('caches', cacheStub());
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    for (const bad of ['http://localhost.localdomain/x', 'http://1.0.0.127.in-addr.arpa/', 'http://metadata.goog/computeMetadata/v1/']) {
      const res = await worker.fetch(get('https://w.dev/source-metadata?url=' + encodeURIComponent(bad)), {});
      expect(res.status, bad).toBe(400);
      expect((await res.json()).error).toBe('invalid-source-url');
    }
    expect(fetchMock).not.toHaveBeenCalled();

    // Public OPTIONS preflight carries strict security headers
    const preflight = await worker.fetch(new Request('https://w.dev/search', { method: 'OPTIONS' }), {});
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('x-content-type-options')).toBe('nosniff');
    expect(preflight.headers.get('x-frame-options')).toBe('DENY');
    expect(preflight.headers.get('referrer-policy')).toBe('no-referrer');
    expect(preflight.headers.get('strict-transport-security')).toContain('max-age=31536000');

    // Rate-limit key rotates across UTC days and depends on RATE_LIMIT_SALT (not unsalted static SHA-256)
    vi.useFakeTimers();
    try {
      const kv1 = kvStub();
      const kv2 = kvStub();
      vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ organic: [] }), { status: 200 })));
      vi.setSystemTime(new Date('2026-12-07T12:00:00Z'));
      await worker.fetch(get('https://w.dev/search?q=day1', { 'CF-Connecting-IP': '203.0.113.5' }), { SERPER_API_KEY: 'k', SEARCH_RATE: kv1, RATE_LIMIT_SALT: 'salt-a' });
      vi.setSystemTime(new Date('2026-12-08T12:00:00Z'));
      await worker.fetch(get('https://w.dev/search?q=day2', { 'CF-Connecting-IP': '203.0.113.5' }), { SERPER_API_KEY: 'k', SEARCH_RATE: kv2, RATE_LIMIT_SALT: 'salt-a' });
      const key1 = [...kv1.store.keys()].find((k) => k.startsWith('searchrate:')).split(':')[1];
      const key2 = [...kv2.store.keys()].find((k) => k.startsWith('searchrate:')).split(':')[1];
      expect(key1).toMatch(/^[a-f0-9]{32}$/);
      expect(key2).toMatch(/^[a-f0-9]{32}$/);
      expect(key1).not.toBe(key2);
    } finally {
      vi.useRealTimers();
    }
  });
});
});
