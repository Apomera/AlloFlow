import { describe, it, expect, vi } from 'vitest';
import {
  onRequest,
  createSessionToken,
  verifySessionToken,
  sanitizeNextPath,
} from '../dev-tools/pps_pilot_middleware.js';

const SECRET = 'pps-pilot-test-passcode-2027';

function makeContext(url, { method = 'GET', headers = {}, body = undefined, env = { PILOT_PASSCODE: SECRET } } = {}) {
  const reqInit = { method, headers };
  if (body !== undefined) reqInit.body = body;
  const request = new Request(url, reqInit);
  const next = vi.fn(async () => new Response('<h1>PPS Pilot App</h1>', { status: 200 }));
  return { request, env, next };
}

describe('dev-tools/pps_pilot_middleware.js (Cloudflare Pages 401 passcode gate)', () => {
  it('fails closed with HTTP 503 when env.PILOT_PASSCODE is missing or blank', async () => {
    for (const env of [{}, { PILOT_PASSCODE: '' }, { PILOT_PASSCODE: '   ' }]) {
      const ctx = makeContext('https://alloflow-pps-pilot.pages.dev/', { env });
      const res = await onRequest(ctx);
      expect(res.status).toBe(503);
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      expect(ctx.next).not.toHaveBeenCalled();
    }
  });

  it('returns HTTP 401 with strict headers and WCAG 2.2 AA gate HTML when unauthenticated', async () => {
    const ctx = makeContext('https://alloflow-pps-pilot.pages.dev/packets-rti.html?grade=9');
    const res = await onRequest(ctx);
    expect(res.status).toBe(401);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(res.headers.get('content-security-policy')).toBe(
      "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
    );
    const html = await res.text();
    expect(html).toContain("<title>Portland's Learning Lab — PPS Pilot Private Preview</title>");
    expect(html).toContain('<form method="POST" action="/__pilot_auth">');
    expect(html).toContain('name="next" value="/packets-rti.html?grade=9"');
    expect(html).toContain('<label for="passcode">Review passcode</label>');
    expect(ctx.next).not.toHaveBeenCalled();
  });

  it('returns HTTP 401 with accessible alert and no cookie on wrong passcode', async () => {
    const body = new URLSearchParams({ passcode: 'wrong-passcode', next: '/pps-launch.html' }).toString();
    const ctx = makeContext('https://alloflow-pps-pilot.pages.dev/__pilot_auth', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
    });
    const res = await onRequest(ctx);
    expect(res.status).toBe(401);
    expect(res.headers.get('set-cookie')).toBeNull();
    expect(res.headers.get('cache-control')).toBe('no-store');
    const html = await res.text();
    expect(html).toContain('role="alert"');
    expect(html).toContain('Incorrect review passcode');
    expect(ctx.next).not.toHaveBeenCalled();
  });

  it('returns HTTP 303 + HttpOnly Secure SameSite=Lax cookie on valid passcode and passes through subsequent requests', async () => {
    const body = new URLSearchParams({ passcode: SECRET, next: '/packets-story-trail.html?world=1' }).toString();
    const loginCtx = makeContext('https://alloflow-pps-pilot.pages.dev/__pilot_auth', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
    });
    const loginRes = await onRequest(loginCtx);
    expect(loginRes.status).toBe(303);
    expect(loginRes.headers.get('location')).toBe('/packets-story-trail.html?world=1');
    const setCookie = loginRes.headers.get('set-cookie') || '';
    expect(setCookie).toContain('__Host-alloflow_pps_pilot=v1.');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Path=/');
    expect(setCookie).toContain('Max-Age=43200');
    expect(loginCtx.next).not.toHaveBeenCalled();

    const cookiePair = setCookie.split(';')[0];
    const authedCtx = makeContext('https://alloflow-pps-pilot.pages.dev/packets-story-trail.html?world=1', {
      headers: { cookie: cookiePair },
    });
    const authedRes = await onRequest(authedCtx);
    expect(authedRes.status).toBe(200);
    expect(authedCtx.next).toHaveBeenCalledTimes(1);
    expect(await authedRes.text()).toBe('<h1>PPS Pilot App</h1>');
  });

  it('rejects tampered, expired, and wrong-secret session cookies with HTTP 401', async () => {
    const valid = await createSessionToken(SECRET);
    const tamperedSig = valid.slice(0, -2) + (valid.endsWith('00') ? 'ff' : '00');
    const parts = valid.split('.');
    const tamperedExp = `${parts[0]}.${Number(parts[1]) + 1000}.${parts[2]}`;
    const expired = await createSessionToken(SECRET, Math.floor(Date.now() / 1000) - 50000);
    const wrongSecret = await createSessionToken('different-secret');

    expect(await verifySessionToken(valid, SECRET)).toBe(true);
    expect(await verifySessionToken(tamperedSig, SECRET)).toBe(false);
    expect(await verifySessionToken(tamperedExp, SECRET)).toBe(false);
    expect(await verifySessionToken(expired, SECRET)).toBe(false);
    expect(await verifySessionToken(wrongSecret, SECRET)).toBe(false);

    for (const badToken of [tamperedSig, tamperedExp, expired, wrongSecret, 'garbage']) {
      const ctx = makeContext('https://alloflow-pps-pilot.pages.dev/', {
        headers: { cookie: `__Host-alloflow_pps_pilot=${badToken}` },
      });
      const res = await onRequest(ctx);
      expect(res.status).toBe(401);
      expect(ctx.next).not.toHaveBeenCalled();
    }
  });

  it('blocks open redirects on login and falls back safely to /', async () => {
    const dangerous = [
      'https://evil.example/phish',
      'http://evil.example/',
      '//evil.example/steal',
      '/\\evil.example',
      'javascript:alert(1)',
      '/__pilot_auth',
      '/__pilot_auth?foo=1',
      '/ok\r\nSet-Cookie: bad=1',
    ];
    for (const raw of dangerous) {
      expect(sanitizeNextPath(raw)).toBe('/');
      const body = new URLSearchParams({ passcode: SECRET, next: raw }).toString();
      const ctx = makeContext('https://alloflow-pps-pilot.pages.dev/__pilot_auth', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body,
      });
      const res = await onRequest(ctx);
      expect(res.status).toBe(303);
      expect(res.headers.get('location')).toBe('/');
    }
  });
});
