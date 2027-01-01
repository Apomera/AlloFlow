// Cloudflare Pages Functions middleware for the private PPS Pilot Preview
// (alloflow-pps-pilot.pages.dev). Deployed as functions/_middleware.js.
//
// Fail-closed: requires env.PILOT_PASSCODE (Cloudflare Pages secret_text).
// Uses Web Crypto APIs only (standard Workers runtime + Node 20+ WebCrypto).

const COOKIE_NAME = '__Host-alloflow_pps_pilot';
const MAX_AGE_SECONDS = 43200; // 12 hours
const AUTH_PATH = '/__pilot_auth';
const STRICT_CSP = "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";

const enc = new TextEncoder();

function securityHeaders(extra) {
  const h = new Headers({
    'Cache-Control': 'no-store',
    'Content-Security-Policy': STRICT_CSP,
    'Content-Type': 'text/html; charset=utf-8',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, nofollow',
  });
  if (extra) {
    for (const [k, v] of Object.entries(extra)) h.set(k, v);
  }
  return h;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeNextPath(raw) {
  if (typeof raw !== 'string') return '/';
  const s = raw.trim();
  if (!s.startsWith('/')) return '/';
  if (s.startsWith('//') || s.startsWith('/\\')) return '/';
  if (/[\r\n\0]/.test(s)) return '/';
  if (s === AUTH_PATH || s.startsWith(AUTH_PATH + '?') || s.startsWith(AUTH_PATH + '/')) return '/';
  try {
    const u = new URL(s, 'https://pilot.invalid');
    if (u.origin !== 'https://pilot.invalid') return '/';
    return u.pathname + u.search;
  } catch (_) {
    return '/';
  }
}

function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function hexToBytes(hex) {
  if (typeof hex !== 'string' || hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(str) {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(String(str)));
  return new Uint8Array(digest);
}

async function verifyPasscodeConstantTime(candidate, expected) {
  if (typeof candidate !== 'string' || typeof expected !== 'string' || !expected.length) {
    return false;
  }
  const [candHash, expHash] = await Promise.all([
    sha256Bytes('alloflow-pps-pilot-passcode-v1:' + candidate),
    sha256Bytes('alloflow-pps-pilot-passcode-v1:' + expected),
  ]);
  return timingSafeEqualBytes(candHash, expHash);
}

async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    enc.encode('alloflow-pps-pilot-cookie-v1:' + secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

export async function createSessionToken(secret, nowSec = Math.floor(Date.now() / 1000)) {
  const exp = nowSec + MAX_AGE_SECONDS;
  const payload = 'v1.' + String(exp);
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return payload + '.' + bytesToHex(new Uint8Array(sigBuf));
}

export async function verifySessionToken(token, secret, nowSec = Math.floor(Date.now() / 1000)) {
  if (typeof token !== 'string' || typeof secret !== 'string' || !secret.length) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return false;
  const exp = Number(parts[1]);
  if (!Number.isInteger(exp) || exp <= nowSec) return false;
  const providedSig = hexToBytes(parts[2]);
  if (!providedSig || providedSig.length !== 32) return false;
  const payload = parts[0] + '.' + parts[1];
  const key = await importHmacKey(secret);
  const expectedSig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(payload)));
  return timingSafeEqualBytes(providedSig, expectedSig);
}

function getCookie(cookieHeader, name) {
  if (!cookieHeader) return null;
  const pairs = String(cookieHeader).split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx < 0) continue;
    const k = pair.slice(0, idx).trim();
    if (k === name) return pair.slice(idx + 1).trim();
  }
  return null;
}

function renderGateHtml({ nextPath, errorMessage }) {
  const safeNext = escapeHtml(sanitizeNextPath(nextPath));
  const errorBlock = errorMessage
    ? `<p class="err" role="alert">${escapeHtml(errorMessage)}</p>`
    : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Portland's Learning Lab — PPS Pilot Private Preview</title>
<style>
  body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background:#f4f8f7; color:#172732; font:16px/1.5 "Segoe UI", system-ui, -apple-system, sans-serif; }
  main { width:100%; max-width:420px; background:#fff; border:1px solid #c9d8d5; border-radius:12px; padding:28px 26px; box-shadow:0 8px 28px rgba(19,83,79,.08); }
  .eyebrow { margin:0 0 6px; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:.1em; color:#15665e; }
  h1 { margin:0 0 8px; font:700 24px/1.2 Georgia, serif; color:#112a32; }
  p { margin:0 0 16px; color:#4a606c; font-size:14.5px; }
  .err { margin:0 0 14px; padding:10px 12px; border-radius:8px; border:1px solid #b91c1c; background:#fef2f2; color:#991b1b; font-size:14px; font-weight:600; }
  label { display:block; font-weight:600; font-size:14px; margin-bottom:6px; color:#172732; }
  input[type="password"] { width:100%; box-sizing:border-box; padding:11px 12px; font-size:16px; border:1.5px solid #9ab4b0; border-radius:8px; margin-bottom:14px; }
  input[type="password"]:focus { outline:2px solid #13534f; outline-offset:1px; border-color:#13534f; }
  button { width:100%; padding:11px 16px; font-size:15.5px; font-weight:700; border:0; border-radius:8px; background:#13534f; color:#fff; cursor:pointer; }
  button:hover { background:#0e413e; }
  button:focus-visible { outline:3px solid #13534f; outline-offset:2px; }
  .foot { margin:14px 0 0; font-size:12.5px; color:#4a606c; }
</style>
</head>
<body>
<main>
  <p class="eyebrow">Private Review Preview &middot; Portland High School</p>
  <h1>Portland's Learning Lab Pilot</h1>
  <p>Enter the review passcode shared with you to open the PPS Pilot Review Hub and live workspace.</p>
  ${errorBlock}
  <form method="POST" action="${AUTH_PATH}">
    <input type="hidden" name="next" value="${safeNext}">
    <label for="passcode">Review passcode</label>
    <input id="passcode" name="passcode" type="password" autocomplete="current-password" required autofocus>
    <button type="submit">Open Pilot Preview</button>
  </form>
  <p class="foot">Private planning preview. No student data or accounts are stored on this server.</p>
</main>
</body>
</html>
`;
}

function renderUnavailableHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Portland's Learning Lab — Preview Temporarily Unavailable</title>
<style>
  body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background:#f4f8f7; color:#172732; font:16px/1.5 "Segoe UI", system-ui, -apple-system, sans-serif; }
  main { width:100%; max-width:420px; background:#fff; border:1px solid #c9d8d5; border-radius:12px; padding:28px 26px; }
  h1 { margin:0 0 8px; font:700 22px/1.2 Georgia, serif; color:#112a32; }
  p { margin:0; color:#4a606c; font-size:14.5px; }
</style>
</head>
<body>
<main>
  <h1>Preview Gate Unavailable</h1>
  <p>This private preview is closed because the review passcode is not configured on the server.</p>
</main>
</body>
</html>
`;
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const secret = env && typeof env.PILOT_PASSCODE === 'string' ? env.PILOT_PASSCODE.trim() : '';

  // Fail closed when PILOT_PASSCODE is unset or blank.
  if (!secret) {
    return new Response(renderUnavailableHtml(), {
      status: 503,
      headers: securityHeaders(),
    });
  }

  const url = new URL(request.url);

  if (url.pathname === AUTH_PATH && request.method === 'POST') {
    let passcode = '';
    let nextRaw = '/';
    try {
      const ct = (request.headers.get('content-type') || '').toLowerCase();
      if (ct.includes('application/x-www-form-urlencoded') || ct.includes('multipart/form-data')) {
        const fd = await request.formData();
        passcode = String(fd.get('passcode') || '');
        nextRaw = String(fd.get('next') || '/');
      } else {
        const bodyText = await request.text();
        const params = new URLSearchParams(bodyText);
        passcode = String(params.get('passcode') || '');
        nextRaw = String(params.get('next') || '/');
      }
    } catch (_) {
      passcode = '';
      nextRaw = '/';
    }

    const safeNext = sanitizeNextPath(nextRaw);
    const matched = await verifyPasscodeConstantTime(passcode, secret);
    if (!matched) {
      return new Response(
        renderGateHtml({
          nextPath: safeNext,
          errorMessage: 'Incorrect review passcode. Please check the passcode shared with you and try again.',
        }),
        { status: 401, headers: securityHeaders() }
      );
    }

    const token = await createSessionToken(secret);
    const cookieValue = `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE_SECONDS}`;
    return new Response(null, {
      status: 303,
      headers: new Headers({
        'Cache-Control': 'no-store',
        'Location': safeNext,
        'Set-Cookie': cookieValue,
        'X-Robots-Tag': 'noindex, nofollow',
      }),
    });
  }

  const existingToken = getCookie(request.headers.get('cookie'), COOKIE_NAME);
  if (existingToken && (await verifySessionToken(existingToken, secret))) {
    return next();
  }

  const requestedNext = sanitizeNextPath(url.pathname + url.search);
  return new Response(renderGateHtml({ nextPath: requestedNext, errorMessage: '' }), {
    status: 401,
    headers: securityHeaders(),
  });
}
