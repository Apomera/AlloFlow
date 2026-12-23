import { renderBugInbox } from './bug_inbox.js';
import { BUG_RECEIPT_PATTERN, handleBugReview, readBugReview } from './bug_review.js';

const safeJsonReviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;

/**
 * AlloFlow Catalog Submission Worker
 *
 * Accepts POSTs of a lesson submission (lesson_payload + metadata +
 * affirmations) from the in-canvas submit form, validates them, runs a
 * defense-in-depth PII rescan, and stages the result in PRIVATE
 * COMMUNITY_SUBMISSIONS KV for at most 30 days. Publication is a separate
 * maintainer action; this Worker never writes submissions to GitHub.
 *
 * Endpoints:
 *   POST /v2/submit          private lesson intake (legacy /submit also private)
 *   POST /v2/submitTranslation private translation intake
 *   POST /v2/submitItemCorrection private practice-item correction intake
 *   POST /submitBug          accept a bug report (-> PRIVATE BUG_REPORTS KV)
 *   POST /packetsFeedback    Packets teacher feedback; refuses PII (-> BUG_REPORTS, pfb: keys)
 *   GET  /packetsFeedback    token-gated Packets feedback reader
 *   GET  /packets-feedback-inbox  reader page for it (data requires a bearer token)
 *   POST /submitPd          accept a PD module (-> PRIVATE PD_SUBMISSIONS KV)
 *   POST /submitPlugin      accept a Tool Forge plugin (-> PRIVATE PLUGIN_SUBMISSIONS KV)
 *   GET  /bugs              token-gated bug-report reader
 *   GET  /bug-inbox         developer inbox shell (report data requires a bearer token)
 *   GET, POST /bug-review  private append-only report status and notes
 *   GET  /pdSubmissions     token-gated PD-submission reader
 *   GET  /pluginSubmissions token-gated plugin-submission reader (?source=1 to include code)
 *   POST /issuePd           issue an Ed25519-signed PD completion attestation (opt-in)
 *   GET  /pdIssuerKey       the issuer's Ed25519 public key (for client-side verify)
 *   POST /verifyPd          verify a PD credential against the issuer key
 *   OPTIONS *               CORS preflight
 *   GET  /healthz           liveness probe
 */

const MAX_BODY_BYTES = 1_048_576; // 1 MB
// Guard on actual UTF-8 byte length (String.length is UTF-16 code units, so a
// multibyte body could otherwise slip past the size cap). byteLen >= str.length,
// so the cheap length check is a sound early-reject.
function bodyTooLarge(rawBody) {
  if (rawBody.length > MAX_BODY_BYTES) return true;
  return new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES;
}

// Same PII patterns the in-canvas form uses. Defense in depth, not a substitute
// for the manual review at approval time.
const PII_PATTERNS = [
  { type: 'email',                   re: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi },
  { type: 'phone (US)',              re: /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g },
  { type: 'SSN',                     re: /\d{3}-\d{2}-\d{4}/g },
  { type: 'social URL',              re: /(?:facebook\.com|instagram\.com|tiktok\.com|linkedin\.com)\/[A-Za-z0-9._-]+/gi },
  { type: 'street address',          re: /\d{1,5}\s+[A-Z][A-Za-z]+\s+(?:Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|Way|Court|Ct\.?)/gi },
  { type: 'titled name',             re: /(?:Mr|Mrs|Ms|Dr|Mx)\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/g },
  { type: 'diagnostic acronym',      re: /\b(?:ADHD|ASD|ODD|OCD|PTSD|TBI|SLD|EBD|OHI|IEP|504\sPlan)\b/g },
];

const ALLOWED_LICENSES = new Set(['CC-BY-SA-4.0', 'CC-BY-4.0', 'CC-BY-NC-SA-4.0', 'CC-BY-NC-4.0', 'CC0']);
const ALLOWED_SUBJECTS = new Set([
  'Math', 'Science', 'ELA / Literacy', 'Social Studies',
  'SEL / Character', 'Art / Music', 'World Languages',
  'STEM (cross-disciplinary)', 'Other',
]);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Turnstile-Token',
  'Access-Control-Max-Age': '86400',
};

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, private',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      ...corsHeaders,
      ...extraHeaders,
    },
  });
}

function adminJsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, private',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Cross-Origin-Resource-Policy': 'same-origin',
      ...extraHeaders,
    },
  });
}

async function readBoundedResponseText(resp, maxBytes) {
  const declared = Number(resp && resp.headers && typeof resp.headers.get === 'function' ? resp.headers.get('content-length') : NaN);
  if (Number.isFinite(declared) && declared > maxBytes) {
    try { await resp.body?.cancel?.(); } catch (_) {}
    throw new Error('response-too-large');
  }
  if (!resp || !resp.body || typeof resp.body.getReader !== 'function') {
    const text = await resp.text();
    if (new TextEncoder().encode(text).byteLength > maxBytes) throw new Error('response-too-large');
    return text;
  }
  const reader = resp.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
      total += chunk.byteLength;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch (_) {}
        throw new Error('response-too-large');
      }
      chunks.push(chunk);
    }
  } finally {
    try { reader.releaseLock(); } catch (_) {}
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8').decode(combined);
}

function slugify(s) {
  return String(s || 'untitled')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'untitled';
}

// Hash both values before comparing issuer authorization tokens. This keeps the
// comparison loop fixed-width and avoids exposing a useful length/prefix oracle.
// (The Worker runtime does not expose Node's crypto.timingSafeEqual.)
async function timingSafeTokenEq(a, b) {
  const enc = new TextEncoder();
  const [ah, bh] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(a || ''))),
    crypto.subtle.digest('SHA-256', enc.encode(String(b || ''))),
  ]);
  const av = new Uint8Array(ah); const bv = new Uint8Array(bh);
  let diff = 0;
  for (let i = 0; i < av.length; i++) diff |= av[i] ^ bv[i];
  return diff === 0;
}

function scanForPii(text) {
  const findings = [];
  for (const p of PII_PATTERNS) {
    const matches = text.match(p.re);
    if (matches && matches.length > 0) {
      // Type and count only. Storing the matched text kept a second copy of the
      // very PII the scan exists to flag (in private KV for bug reports, and in
      // public Git history for lesson and translation submissions).
      findings.push({
        type: p.type,
        count: matches.length,
      });
    }
  }
  return findings;
}

function validateSubmission(payload) {
  if (!payload || typeof payload !== 'object') return 'Body must be a JSON object.';
  if (!payload.lesson_payload || typeof payload.lesson_payload !== 'object') return 'lesson_payload missing or not an object.';
  if (!payload.metadata || typeof payload.metadata !== 'object') return 'metadata missing or not an object.';
  if (!payload.affirmations || typeof payload.affirmations !== 'object') return 'affirmations missing or not an object.';

  const m = payload.metadata;
  if (!m.title || typeof m.title !== 'string' || m.title.trim().length === 0) return 'metadata.title required.';
  if (m.title.length > 200) return 'metadata.title too long (max 200 chars).';
  if (!m.subject || !ALLOWED_SUBJECTS.has(m.subject)) return 'metadata.subject required and must be a known subject.';
  if (!m.grade_level || typeof m.grade_level !== 'string' || m.grade_level.trim().length === 0) return 'metadata.grade_level required.';
  if (m.grade_level.length > 20) return 'metadata.grade_level too long (max 20 chars).';
  if (m.credit && (typeof m.credit !== 'string' || m.credit.length > 80)) return 'metadata.credit must be a string up to 80 chars.';
  if (m.license && !ALLOWED_LICENSES.has(m.license)) return 'metadata.license must be CC-BY-SA-4.0, CC-BY-4.0, CC-BY-NC-SA-4.0, CC-BY-NC-4.0, or CC0.';
  if (m.tags && (!Array.isArray(m.tags) || m.tags.length > 20)) return 'metadata.tags must be an array of up to 20 strings.';
  if (m.standards != null && (typeof m.standards !== 'string' || m.standards.length > 2000)) return 'metadata.standards must be text up to 2000 chars.';

  const a = payload.affirmations;
  for (const key of ['author_or_authorized', 'no_pii', 'license_agreed', 'age_eligible']) {
    if (a[key] !== true) return `affirmation "${key}" must be true.`;
  }

  return null;
}

// ── /submit abuse controls ───────────────────────────────────────────────────
// Every public intake route requires SUBMIT_RATE. KV windows are approximate
// across edges, not an atomic global quota. Storage failures refuse intake.
// Configured Turnstile is enforced on every public write route; tokens never
// enter staged records. Dedupe is recorded only after a successful write.
const SUBMIT_DEFAULTS = { ratePerMinute: 3, ratePerDay: 20, dedupeTtlSeconds: 86400 };

function submitLimit(env, name, fallback) {
  const n = Number.parseInt(env && env[`SUBMIT_${name}`], 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function submitClientIp(request) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  return String(ip).split(',')[0].trim();
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// 2026-11-27 (Item 3.4): daily-rotated HMAC-SHA256 IP key so rate-limit keys cannot be correlated across days
// or reversed via rainbow tables.
async function hmacDailyIp(request, env) {
  const ip = submitClientIp(request);
  const day = new Date().toISOString().slice(0, 10);
  const secret = String((env && (env.RATE_LIMIT_SALT || env.BUG_REPORTS_ADMIN_TOKEN || env.ADMIN_TOKEN)) || 'alloflow-daily-rate-salt');
  const enc = new TextEncoder();
  try {
    const key = await crypto.subtle.importKey('raw', enc.encode(`${secret}:${day}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(ip));
    return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (_) {
    return sha256Hex(`${day}:${ip}`);
  }
}

// Returns { refusal: null | { status, error, retryAfterHint }, hash }. Counts the
// request against the per-IP windows when it is allowed through.
async function submitAbuseRefusal(request, env, rawBody) {
  const route = new URL(request.url).pathname.replace(/^\/v2\//, '/');
  const hash = await sha256Hex(route + '\0' + rawBody);
  const unavailable = { refusal: { status: 503, error: 'Submission protection is unavailable. Your draft has not been submitted.' }, hash };
  if (!env.SUBMIT_RATE || typeof env.SUBMIT_RATE.get !== 'function' || typeof env.SUBMIT_RATE.put !== 'function') return unavailable;
  const ip = await hmacDailyIp(request, env);
  const minuteKey = `submitrate:${ip}:${Math.floor(Date.now() / 60000)}`;
  const dayKey = `submitday:${ip}:${new Date().toISOString().slice(0, 10)}`;
  const dupeKey = `submitdupe:${hash}`;
  let minuteCount = 0, dayCount = 0, dupe = null;
  try {
    const [m, d, u] = await Promise.all([env.SUBMIT_RATE.get(minuteKey), env.SUBMIT_RATE.get(dayKey), env.SUBMIT_RATE.get(dupeKey)]);
    minuteCount = Number(m) || 0;
    dayCount = Number(d) || 0;
    dupe = u;
  } catch (_) { return unavailable; }
  if (dupe) return { refusal: { status: 409, error: 'duplicate-submission', retryAfterHint: 'this exact submission was already received' }, hash };
  if (dayCount >= submitLimit(env, 'RATE_PER_DAY', SUBMIT_DEFAULTS.ratePerDay)) return { refusal: { status: 429, error: 'daily-limit-reached', retryAfterHint: 'tomorrow' }, hash };
  if (minuteCount >= submitLimit(env, 'RATE_PER_MINUTE', SUBMIT_DEFAULTS.ratePerMinute)) return { refusal: { status: 429, error: 'rate-limited', retryAfterHint: '1 minute' }, hash };
  try {
    await Promise.all([
      env.SUBMIT_RATE.put(minuteKey, String(minuteCount + 1), { expirationTtl: 120 }),
      env.SUBMIT_RATE.put(dayKey, String(dayCount + 1), { expirationTtl: 172800 }),
    ]);
  } catch (_) { return unavailable; }
  return { refusal: null, hash };
}

async function recordSubmitHash(env, hash) {
  if (!env.SUBMIT_RATE || !hash) return;
  try {
    await env.SUBMIT_RATE.put(`submitdupe:${hash}`, '1', { expirationTtl: submitLimit(env, 'DEDUPE_TTL_SECONDS', SUBMIT_DEFAULTS.dedupeTtlSeconds) });
  } catch (_) { /* best-effort */ }
}

async function turnstileRefusal(request, env, payload) {
  if (!env.TURNSTILE_SECRET) return null;
  const token = request.headers.get('X-Turnstile-Token') || (payload && typeof payload.turnstile_token === 'string' ? payload.turnstile_token : '');
  if (token.length > 2048) return { status: 403, error: 'turnstile-failed' };
  if (!token) return { status: 403, error: 'turnstile-required' };
  try {
    const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: submitClientIp(request) });
    // Cloudflare Workers (workerd) only supports 'follow' and 'manual' for
    // fetch() redirect; 'error' throws TypeError at runtime. Use 'manual' and
    // reject any non-2xx (including 3xx redirect) below without following it.
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form, redirect: 'manual', signal: AbortSignal.timeout(8000) });
    if (resp.status >= 300 && resp.status < 400 || !resp.ok) {
      try { await resp.body?.cancel?.(); } catch (_) {}
      return { status: 403, error: 'turnstile-failed' };
    }
    const rawVerify = await readBoundedResponseText(resp, 64 * 1024);
    const data = parseJsonSafe(rawVerify);
    if (!data || data.success !== true) return { status: 403, error: 'turnstile-failed' };
  } catch (_) {
    return { status: 403, error: 'turnstile-unavailable' };
  }
  return null;
}

const COMMUNITY_RETENTION_SECONDS = 30 * 24 * 60 * 60;

async function preparePublicIntake(request, env, maxBytes = MAX_BODY_BYTES, options = {}) {
  if (!env.SUBMIT_RATE || typeof env.SUBMIT_RATE.get !== 'function' || typeof env.SUBMIT_RATE.put !== 'function') {
    return jsonResponse({ ok: false, error: 'Submission protection is unavailable. Your draft has not been submitted.' }, 503);
  }
  const contentType = request.headers.get('Content-Type') || '';
  if (!/^\s*application\/json(?:\s*;\s*charset\s*=\s*(?:utf-?8|"utf-?8"))?\s*$/i.test(contentType)) return jsonResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  const body = await readBugBody(request, maxBytes);
  if (body.status) return jsonResponse({ ok: false, error: body.error }, body.status);
  let payload;
  try {
    payload = JSON.parse(body.text, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
  } catch (_) { return jsonResponse({ ok: false, error: 'Invalid JSON.' }, 400); }
  return protectPublicPayload(request, env, payload, options);
}

async function protectPublicPayload(request, env, payload, options = {}) {
  if (!options.skipTurnstile) {
    const turnstile = await turnstileRefusal(request, env, payload);
    if (turnstile) return jsonResponse({ ok: false, error: turnstile.error }, turnstile.status);
  }
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) delete payload.turnstile_token;
  const rawBody = JSON.stringify(payload);
  const abuse = await submitAbuseRefusal(request, env, rawBody);
  if (abuse.refusal) return jsonResponse({ ok: false, error: abuse.refusal.error, retryAfterHint: abuse.refusal.retryAfterHint }, abuse.refusal.status);
  return { payload, rawBody, hash: abuse.hash };
}

async function stageCommunitySubmission(env, record, responseFields = {}) {
  if (!env.COMMUNITY_SUBMISSIONS || typeof env.COMMUNITY_SUBMISSIONS.put !== 'function') {
    return jsonResponse({ ok: false, error: 'Private submission storage is not configured. Your draft has not been submitted.' }, 503);
  }
  const now = Date.now();
  const id = `community:${record.kind}:${now}:${crypto.randomUUID()}`;
  const stored = { ...record, submitted_at: new Date(now).toISOString(), expires_at: new Date(now + COMMUNITY_RETENTION_SECONDS * 1000).toISOString(), review_status: 'pending_review' };
  try {
    await env.COMMUNITY_SUBMISSIONS.put(id, JSON.stringify(stored), {
      expirationTtl: COMMUNITY_RETENTION_SECONDS,
      metadata: { kind: record.kind, submitted_at: stored.submitted_at, expires_at: stored.expires_at, pii: record.pii_scan.findings.length > 0 },
    });
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Private submission storage is unavailable. Please retry later.' }, 503);
  }
  return jsonResponse({ ok: true, ...responseFields, id, storage: 'private', review_status: 'pending_review', expires_at: stored.expires_at, pii_findings_count: record.pii_scan.findings.length }, 201);
}

// Community corrections remain private until a maintainer reviews and publishes them.

function validateTranslation(p) {
  if (!p || typeof p !== 'object') return 'Body must be a JSON object.';
  if (!p.language || typeof p.language !== 'string' || p.language.trim().length === 0) return 'language required.';
  if (p.language.length > 60) return 'language too long (max 60 chars).';
  if (!p.suggested || typeof p.suggested !== 'string' || p.suggested.trim().length === 0) return 'suggested translation required.';
  if (p.suggested.length > 4000) return 'suggested too long (max 4000 chars).';
  for (const f of ['key', 'current', 'english', 'note']) {
    if (p[f] != null && (typeof p[f] !== 'string' || p[f].length > 4000)) return `${f} must be a string up to 4000 chars.`;
  }
  return null;
}

async function handleTranslationSubmit(request, env, intake) {
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) return jsonResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  const rawBody = intake.rawBody;
  if (bodyTooLarge(rawBody)) return jsonResponse({ ok: false, error: `Body exceeds ${MAX_BODY_BYTES} bytes.` }, 413);
  let p;
  try { p = JSON.parse(rawBody, safeJsonReviver); } catch (err) { return jsonResponse({ ok: false, error: 'Invalid JSON: ' + err.message }, 400); }
  const err = validateTranslation(p);
  if (err) return jsonResponse({ ok: false, error: err }, 400);

  const piiFindings = scanForPii(JSON.stringify(p));
  const record = {
    schema_version: '1.0',
    kind: 'translation_correction',
    submitted_at: new Date().toISOString(),
    language: p.language.trim(),
    key: (p.key || '').trim(),
    current: (p.current || '').trim(),
    suggested: p.suggested.trim(),
    english: (p.english || '').trim(),
    note: (p.note || '').trim(),
    pii_scan: { ran_server_side: true, findings: piiFindings },
    submitter: {
      ip_country: request.cf?.country || null,
      user_agent: (request.headers.get('User-Agent') || '').slice(0, 200),
    },
  };
  return stageCommunitySubmission(env, record, { language: record.language, key: record.key });
}

// Practice-item corrections are staged privately for maintainer review. Accepted,
// reviewed copies can enter the existing item-correction publication workflow.
// This is the community-review channel for the Test Prep packs, whose
// independent expert validation is deliberately still in progress.

const ITEM_CORRECTION_KINDS = ['wrong-answer', 'ambiguous', 'weak-distractor', 'outdated', 'not-exam-item', 'typo', 'other'];

function validateItemCorrection(p) {
  if (!p || typeof p !== 'object') return 'Body must be a JSON object.';
  if (!p.packId || typeof p.packId !== 'string' || p.packId.trim().length === 0) return 'packId required.';
  if (p.packId.length > 120) return 'packId too long (max 120 chars).';
  if (!p.suggested || typeof p.suggested !== 'string' || p.suggested.trim().length === 0) return 'suggested fix required.';
  if (p.suggested.length > 4000) return 'suggested too long (max 4000 chars).';
  if (!p.kind || typeof p.kind !== 'string') return 'kind required.';
  // kind arrives as "id (Human label)"; validate the leading id against the allowlist.
  const kindId = p.kind.trim().split(' ')[0];
  if (!ITEM_CORRECTION_KINDS.includes(kindId)) return 'kind must be one of: ' + ITEM_CORRECTION_KINDS.join(', ');
  for (const f of ['packTitle', 'itemId', 'domain', 'reviewTier', 'prompt', 'currentAnswer', 'note']) {
    if (p[f] != null && (typeof p[f] !== 'string' || p[f].length > 4000)) return `${f} must be a string up to 4000 chars.`;
  }
  return null;
}

async function handleItemCorrectionSubmit(request, env, intake) {
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) return jsonResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  const rawBody = intake.rawBody;
  if (bodyTooLarge(rawBody)) return jsonResponse({ ok: false, error: `Body exceeds ${MAX_BODY_BYTES} bytes.` }, 413);
  let p;
  try { p = JSON.parse(rawBody, safeJsonReviver); } catch (err) { return jsonResponse({ ok: false, error: 'Invalid JSON: ' + err.message }, 400); }
  const err = validateItemCorrection(p);
  if (err) return jsonResponse({ ok: false, error: err }, 400);

  const piiFindings = scanForPii(JSON.stringify(p));
  const record = {
    schema_version: '1.0',
    kind: 'item_correction',
    submitted_at: new Date().toISOString(),
    pack_id: p.packId.trim(),
    pack_title: (p.packTitle || '').trim(),
    item_id: (p.itemId || '').trim(),
    domain: (p.domain || '').trim(),
    review_tier: (p.reviewTier || '').trim(),
    problem_kind: p.kind.trim(),
    prompt: (p.prompt || '').trim(),
    current_answer: (p.currentAnswer || '').trim(),
    suggested: p.suggested.trim(),
    note: (p.note || '').trim(),
    pii_scan: { ran_server_side: true, findings: piiFindings },
    submitter: {
      ip_country: request.cf?.country || null,
      user_agent: (request.headers.get('User-Agent') || '').slice(0, 200),
    },
  };
  return stageCommunitySubmission(env, record, { pack_id: record.pack_id, item_id: record.item_id });
}

// ── Bug reports → Cloudflare KV (PRIVATE, not GitHub) ──
// Bug reports carry error logs + free text that can include
// student-identifiable data (FERPA). The AlloFlow repo is PUBLIC, so these must NOT go to GitHub.
// They're stored in the private BUG_REPORTS KV namespace instead. Defense-in-depth PII scan still
// runs so findings are flagged. Read them via GET /bugs (token-gated) or `wrangler kv key list`.
// Requires a KV binding `BUG_REPORTS` in wrangler.toml. The inbox reader uses
// BUG_REPORTS_ADMIN_TOKEN, with ADMIN_TOKEN retained as a legacy fallback.

// 2026-11-27 (Item 3.4): choices-only / zero-free-text bug report allowlist.
const BUG_V2_KEYS = ['schema', 'category', 'area', 'build', 'browser_family', 'device_kind', 'url_path', 'error_count', 'error_codes'];
const BUG_V2_CATEGORIES = new Set(['click', 'blank', 'audio', 'looks', 'other']);
const BUG_V2_AREAS = new Set(['reading', 'word_sounds', 'math_stem', 'aac_symbols', 'clinical', 'settings_audio', 'other']);
const BUG_V2_BROWSERS = new Set(['chrome', 'edge', 'safari', 'firefox', 'other']);
const BUG_V2_DEVICES = new Set(['phone', 'tablet', 'computer', 'unknown']);
const BUG_V2_CODE_RE = /^[a-z0-9_.:-]{1,48}$/i;
const BUG_V2_BUILD_RE = /^[a-z0-9._-]{1,32}$/i;
const BUG_V2_PATH_RE = /^\/[a-z0-9_./-]{0,120}$/i;

function validateBug(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return { status: 400, error: 'Body must be a JSON object.' };
  const keys = Object.keys(p);
  if (!keys.length) return { status: 400, error: 'Empty report.' };
  // Refuse legacy free-text fields (what/steps) or any unknown field with 422.
  if (keys.some((k) => !BUG_V2_KEYS.includes(k))) {
    return { status: 422, error: 'choices_only_required', message: 'Free-text fields are not accepted on /submitBug. Use allowlisted choices only.' };
  }
  if (p.schema !== 'bug_report_v2') return { status: 422, error: 'choices_only_required', message: 'schema must be bug_report_v2.' };
  if (typeof p.category !== 'string' || !BUG_V2_CATEGORIES.has(p.category)) return { status: 422, error: 'Invalid category.' };
  if (typeof p.area !== 'string' || !BUG_V2_AREAS.has(p.area)) return { status: 422, error: 'Invalid area.' };
  if (typeof p.build !== 'string' || !BUG_V2_BUILD_RE.test(p.build)) return { status: 422, error: 'Invalid build.' };
  if (typeof p.browser_family !== 'string' || !BUG_V2_BROWSERS.has(p.browser_family)) return { status: 422, error: 'Invalid browser_family.' };
  if (typeof p.device_kind !== 'string' || !BUG_V2_DEVICES.has(p.device_kind)) return { status: 422, error: 'Invalid device_kind.' };
  if (typeof p.url_path !== 'string' || !BUG_V2_PATH_RE.test(p.url_path)) return { status: 422, error: 'Invalid url_path.' };
  if (!Number.isInteger(p.error_count) || p.error_count < 0 || p.error_count > 500) return { status: 422, error: 'Invalid error_count.' };
  if (!Array.isArray(p.error_codes) || p.error_codes.length > 10 || p.error_codes.some((c) => typeof c !== 'string' || !BUG_V2_CODE_RE.test(c))) {
    return { status: 422, error: 'Invalid error_codes.' };
  }
  return null;
}

// ── PD module submissions → Cloudflare KV (PRIVATE, not GitHub) ──
// PD modules are educator-authored and may reference student/classroom detail, so
// like bug reports they are staged in PRIVATE KV (PD_SUBMISSIONS), NOT committed to
// the public repo. The server is a trust boundary: it performs its own complete
// pd-1.0 validation and never relies on the browser's PdCore validator.
const PD_SCHEMA_VERSION = 'pd-1.0';
const PD_ACTIVITY_TYPES = new Set(['read', 'quiz', 'reflect', 'video', 'checklist', 'sim', 'resource', 'persona', 'branching']);
const PD_MODULE_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PD_ACTIVITY_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PD_AUTHORING_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const PD_SUBMISSION_KEYS = ['pd_module', 'credit', 'affirmations'];
const PD_MODULE_KEYS = ['schema_version', 'kind', 'metadata', 'assessmentPolicy', 'sections'];
const PD_METADATA_KEYS = ['id', 'version', 'language', 'title', 'topic', 'summary', 'estMinutes', 'audience', 'license', 'credit', 'ai_generated'];
const PD_SECTION_KEYS = ['title', 'activities'];
const PD_ACTIVITY_KEYS = ['id', 'type', 'title', 'content', 'gate', 'assessmentPolicy'];
const PD_POLICY_KEYS = ['paste'];
const PD_PASTE_KEYS = ['mode', 'accessibleAlternative', 'accommodationContact'];
const PD_GATE_KEYS = ['kind', 'threshold'];
const PD_CONTENT_KEYS = {
  read: ['body', 'keyPoints', 'links'], quiz: ['questions'], reflect: ['prompt'],
  video: ['url', 'body', 'captions', 'captionsUrl', 'transcript', 'transcriptUrl', 'accessibleAlternative'],
  checklist: ['items'], sim: ['scenario', 'rubric'],
  resource: ['resourceType', 'data', 'instructions'],
  persona: ['personaName', 'personaRole', 'scenario', 'rubric', 'minTurns', 'maxTurns'],
  branching: ['start', 'nodes', 'intro'],
};
const PD_BRANCHING_NODE_KEYS = ['text', 'ending', 'choices'];
const PD_BRANCHING_CHOICE_KEYS = ['label', 'to', 'feedback'];
const PD_RESOURCE_TYPES = new Set(['concept-sort', 'timeline', 'glossary']);
const PD_RESOURCE_CATEGORY_KEYS = ['id', 'label', 'color'];
const PD_RESOURCE_SORT_ITEM_KEYS = ['id', 'content', 'categoryId', 'image', 'imageAlt'];
const PD_RESOURCE_TIMELINE_ITEM_KEYS = ['date', 'event', 'image', 'imageAlt'];
const PD_RESOURCE_GLOSSARY_ITEM_KEYS = ['term', 'def', 'tier'];
const PD_QUESTION_KEYS = ['prompt', 'options', 'correctIndex', 'explanation'];
const PD_LINK_KEYS = ['label', 'url'];
const PD_AFFIRMATION_KEYS = ['author_or_authorized', 'no_pii', 'license_agreed', 'age_eligible'];
const PD_VERSION_RE = /^[0-9A-Za-z][0-9A-Za-z._+-]{0,63}$/;
const PD_LANGUAGE_RE = /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/;

function hasOnlyPdKeys(value, allowed) {
  return isObject(value) && Object.keys(value).every((key) => allowed.includes(key));
}
function pdUnknownFields(value, allowed, code, path) {
  return hasOnlyPdKeys(value, allowed) ? null : pdValidationError(422, code, path, 'Object contains fields outside the pd-1.0 contract.');
}

function pdValidationError(status, code, path, message) {
  return { status, code, path, message };
}
function isObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
function isNonBlank(v, max) { return typeof v === 'string' && !!v.trim() && v.length <= max; }
function validPdUrl(v) {
  if (!isNonBlank(v, 2048) || v !== v.trim() || /[\u0000-\u001F\u007F\\\s]/.test(v)) return false;
  if (/^https?:\/\/[^/?#]+(?:[/?#].*)?$/i.test(v)) return true;
  if (/^(?:\/(?!\/)|\.\.?\/|[?#])/.test(v)) return true;
  return /^[A-Za-z0-9][A-Za-z0-9._~!$&'()*+,;=@%/?#-]*$/.test(v);
}
function validatePdAssessmentPolicy(policy, path) {
  const bad = (code, suffix, message) => pdValidationError(422, code, path + suffix, message);
  if (policy === undefined) return null;
  if (!isObject(policy)) return bad('invalid_assessment_policy', '', 'assessmentPolicy must be an object.');
  const policyFields = pdUnknownFields(policy, PD_POLICY_KEYS, 'unknown_assessment_policy_fields', path);
  if (policyFields) return policyFields;
  if (policy.paste === undefined) return null;
  if (!isObject(policy.paste)) return bad('invalid_paste_policy', '.paste', 'assessmentPolicy.paste must be an object.');
  const pasteFields = pdUnknownFields(policy.paste, PD_PASTE_KEYS, 'unknown_paste_policy_fields', path + '.paste');
  if (pasteFields) return pasteFields;
  if (!['allowed', 'monitored', 'restricted'].includes(policy.paste.mode)) return bad('invalid_paste_mode', '.paste.mode', 'Paste mode must be allowed, monitored, or restricted.');
  if (policy.paste.mode === 'restricted' &&
      !isNonBlank(policy.paste.accessibleAlternative, 4000) &&
      !isNonBlank(policy.paste.accommodationContact, 1000)) {
    return bad('paste_alternative_required', '.paste', 'Restricted paste mode requires an accessibleAlternative or accommodationContact.');
  }
  return null;
}

function validatePdModuleServer(m) {
  const bad = (code, path, message) => pdValidationError(422, code, path, message);
  if (!isObject(m)) return bad('pd_module_required', 'pd_module', 'pd_module must be an object.');
  const moduleFields = pdUnknownFields(m, PD_MODULE_KEYS, 'unknown_module_fields', 'pd_module');
  if (moduleFields) return moduleFields;
  if (m.schema_version !== PD_SCHEMA_VERSION) return bad('unsupported_schema_version', 'pd_module.schema_version', `Only schema_version "${PD_SCHEMA_VERSION}" is supported.`);
  if (m.kind !== 'pd_module') return bad('invalid_module_kind', 'pd_module.kind', 'pd_module.kind must be "pd_module".');
  if (!isObject(m.metadata)) return bad('metadata_required', 'pd_module.metadata', 'pd_module.metadata must be an object.');
  const metadataFields = pdUnknownFields(m.metadata, PD_METADATA_KEYS, 'unknown_metadata_fields', 'pd_module.metadata');
  if (metadataFields) return metadataFields;
  if (!isNonBlank(m.metadata.version, 64)) return bad('metadata_version_required', 'pd_module.metadata.version', 'A stable module version is required.');
  if (!PD_VERSION_RE.test(m.metadata.version)) return bad('invalid_metadata_version', 'pd_module.metadata.version', 'Module version does not satisfy the pd-1.0 contract.');
  if (!isNonBlank(m.metadata.language, 35)) return bad('metadata_language_required', 'pd_module.metadata.language', 'A primary module language is required.');
  if (!PD_LANGUAGE_RE.test(m.metadata.language)) return bad('invalid_metadata_language', 'pd_module.metadata.language', 'Module language does not satisfy the pd-1.0 contract.');
  if (m.metadata.ai_generated !== undefined && typeof m.metadata.ai_generated !== 'boolean') return bad('invalid_metadata_ai_flag', 'pd_module.metadata.ai_generated', 'AI-assistance metadata must be boolean.');
  if (!isNonBlank(m.metadata.id, 128) || !PD_AUTHORING_ID_RE.test(m.metadata.id)) {
    return bad('invalid_module_id', 'pd_module.metadata.id', 'metadata.id must be a stable identifier up to 128 chars.');
  }
  if (!isNonBlank(m.metadata.title, 200)) return bad('invalid_module_title', 'pd_module.metadata.title', 'metadata.title must be a non-empty string up to 200 chars.');
  const modulePolicyError = validatePdAssessmentPolicy(m.assessmentPolicy, 'pd_module.assessmentPolicy');
  if (modulePolicyError) return modulePolicyError;
  for (const [field, max] of [['topic', 80], ['summary', 4000], ['credit', 80], ['license', 80], ['audience', 80]]) {
    if (m.metadata[field] != null && typeof m.metadata[field] !== 'string') return bad('invalid_metadata_field', `pd_module.metadata.${field}`, `metadata.${field} must be a string.`);
    if (typeof m.metadata[field] === 'string' && m.metadata[field].length > max) return bad('metadata_field_too_long', `pd_module.metadata.${field}`, `metadata.${field} exceeds ${max} chars.`);
  }
  if (m.metadata.estMinutes != null && (!Number.isFinite(m.metadata.estMinutes) || m.metadata.estMinutes <= 0 || m.metadata.estMinutes > 10080)) {
    return bad('invalid_estimated_minutes', 'pd_module.metadata.estMinutes', 'metadata.estMinutes must be a number in (0, 10080].');
  }
  if (!Array.isArray(m.sections) || m.sections.length === 0) return bad('sections_required', 'pd_module.sections', 'A PD module needs at least one section.');
  if (m.sections.length > 100) return bad('too_many_sections', 'pd_module.sections', 'A PD module may contain at most 100 sections.');

  const ids = new Set();
  let activityCount = 0;
  for (let si = 0; si < m.sections.length; si++) {
    const sec = m.sections[si]; const sp = `pd_module.sections[${si}]`;
    if (!isObject(sec)) return bad('invalid_section', sp, `Section ${si + 1} must be an object.`);
    const sectionFields = pdUnknownFields(sec, PD_SECTION_KEYS, 'unknown_section_fields', sp);
    if (sectionFields) return sectionFields;
    if (!isNonBlank(sec.title, 200)) return bad('invalid_section_title', `${sp}.title`, `Section ${si + 1} needs a non-empty title up to 200 chars.`);
    if (!Array.isArray(sec.activities) || sec.activities.length === 0) return bad('activities_required', `${sp}.activities`, `Section ${si + 1} needs at least one activity.`);
    if (sec.activities.length > 100) return bad('too_many_activities', `${sp}.activities`, `Section ${si + 1} may contain at most 100 activities.`);

    for (let ai = 0; ai < sec.activities.length; ai++) {
      activityCount++;
      if (activityCount > 500) return bad('too_many_activities', 'pd_module.sections', 'A PD module may contain at most 500 activities.');
      const act = sec.activities[ai]; const ap = `${sp}.activities[${ai}]`;
      if (!isObject(act)) return bad('invalid_activity', ap, 'Every activity must be an object.');
      const activityFields = pdUnknownFields(act, PD_ACTIVITY_KEYS, 'unknown_activity_fields', ap);
      if (activityFields) return activityFields;
      if (!isNonBlank(act.id, 128) || !PD_AUTHORING_ID_RE.test(act.id)) return bad('invalid_activity_id', `${ap}.id`, 'Activity id must be a stable identifier up to 128 chars.');
      if (ids.has(act.id)) return bad('duplicate_activity_id', `${ap}.id`, `Duplicate activity id "${act.id}".`);
      ids.add(act.id);
      if (!PD_ACTIVITY_TYPES.has(act.type)) return bad('unsupported_activity_type', `${ap}.type`, `Unsupported activity type "${String(act.type)}".`);
      if (!isNonBlank(act.title, 200)) return bad('invalid_activity_title', `${ap}.title`, `Activity ${act.id} needs a non-empty title up to 200 chars.`);
      if (!isObject(act.content)) return bad('activity_content_required', `${ap}.content`, `Activity ${act.id} needs a content object.`);
      const activityPolicyError = validatePdAssessmentPolicy(act.assessmentPolicy, `${ap}.assessmentPolicy`);
      if (activityPolicyError) return activityPolicyError;

      const c = act.content;
      const contentFields = pdUnknownFields(c, PD_CONTENT_KEYS[act.type] || [], 'unknown_content_fields', `${ap}.content`);
      if (contentFields) return contentFields;
      if (act.type === 'read') {
        if (!isNonBlank(c.body, 100000)) return bad('read_body_required', `${ap}.content.body`, `Read activity ${act.id} needs a non-empty body.`);
        if (c.keyPoints !== undefined) {
          if (!Array.isArray(c.keyPoints) || c.keyPoints.length > 100 || c.keyPoints.some((item) => !isNonBlank(item, 4000))) {
            return bad('invalid_read_key_points', `${ap}.content.keyPoints`, 'Read keyPoints must be an array of non-empty strings.');
          }
        }
        if (c.links !== undefined) {
          if (!Array.isArray(c.links) || c.links.length > 100) return bad('invalid_read_links', `${ap}.content.links`, 'Read links must be an array.');
          for (let li = 0; li < c.links.length; li++) {
            const link = c.links[li];
            if (!isObject(link)) return bad('invalid_read_link', `${ap}.content.links[${li}]`, 'Every read link must be an object.');
            const linkFields = pdUnknownFields(link, PD_LINK_KEYS, 'unknown_link_fields', `${ap}.content.links[${li}]`);
            if (linkFields) return linkFields;
            if (!isNonBlank(link.label, 4000) || !validPdUrl(link.url)) return bad('invalid_read_link', `${ap}.content.links[${li}]`, 'Every read link needs a label and safe URL.');
          }
        }
      }
      if (act.type === 'reflect' && !isNonBlank(c.prompt, 10000)) return bad('reflect_prompt_required', `${ap}.content.prompt`, `Reflect activity ${act.id} needs a non-empty prompt.`);
      if (act.type === 'video') {
        if (!validPdUrl(c.url)) return bad('invalid_video_url', `${ap}.content.url`, `Video activity ${act.id} needs a safe content.url.`);
        if (c.transcriptUrl !== undefined && !validPdUrl(c.transcriptUrl)) return bad('invalid_transcript_url', `${ap}.content.transcriptUrl`, 'Video transcriptUrl must be safe.');
        if (c.captionsUrl !== undefined && !validPdUrl(c.captionsUrl)) return bad('invalid_captions_url', `${ap}.content.captionsUrl`, 'Video captionsUrl must be safe.');
      }
      if (act.type === 'sim') {
        if (!isNonBlank(c.scenario, 20000)) return bad('sim_scenario_required', `${ap}.content.scenario`, `Sim activity ${act.id} needs a non-empty scenario.`);
        if (!isNonBlank(c.rubric, 20000)) return bad('invalid_sim_rubric', `${ap}.content.rubric`, `Sim activity ${act.id} needs a non-empty rubric up to 20000 chars.`);
      }
      if (act.type === 'resource') {
        if (!PD_RESOURCE_TYPES.has(c.resourceType)) return bad('invalid_resource_type', `${ap}.content.resourceType`, `Resource activity ${act.id} needs resourceType concept-sort, timeline, or glossary.`);
        if (c.instructions !== undefined && !isNonBlank(c.instructions, 4000)) return bad('invalid_resource_instructions', `${ap}.content.instructions`, 'Resource instructions must be non-empty up to 4000 chars when supplied.');
        if (!isObject(c.data)) return bad('resource_data_required', `${ap}.content.data`, `Resource activity ${act.id} needs a content.data object.`);
        if (c.resourceType === 'concept-sort') {
          const dataFields = pdUnknownFields(c.data, ['categories', 'items'], 'unknown_resource_data_fields', `${ap}.content.data`);
          if (dataFields) return dataFields;
          const cats = c.data.categories;
          if (!Array.isArray(cats) || cats.length === 0 || cats.length > 26) return bad('invalid_resource_categories', `${ap}.content.data.categories`, `Resource ${act.id} needs 1-26 categories.`);
          const catIds = new Set();
          for (let ci = 0; ci < cats.length; ci++) {
            const cat = cats[ci]; const cp = `${ap}.content.data.categories[${ci}]`;
            if (!isObject(cat)) return bad('invalid_resource_category', cp, 'Every category must be an object.');
            const catFields = pdUnknownFields(cat, PD_RESOURCE_CATEGORY_KEYS, 'unknown_resource_category_fields', cp);
            if (catFields) return catFields;
            if (!isNonBlank(cat.id, 128) || !isNonBlank(cat.label, 2000)) return bad('invalid_resource_category', cp, 'Every category needs an id and a label.');
            if (catIds.has(cat.id)) return bad('duplicate_resource_category', cp, `Duplicate category id "${cat.id}".`);
            catIds.add(cat.id);
            if (cat.color !== undefined && !isNonBlank(cat.color, 64)) return bad('invalid_resource_category', cp, 'Category color must be non-empty when supplied.');
          }
          const items = c.data.items;
          if (!Array.isArray(items) || items.length === 0 || items.length > 200) return bad('invalid_resource_items', `${ap}.content.data.items`, `Resource ${act.id} needs 1-200 items.`);
          const itemIds = new Set();
          for (let ii = 0; ii < items.length; ii++) {
            const item = items[ii]; const ip = `${ap}.content.data.items[${ii}]`;
            if (!isObject(item)) return bad('invalid_resource_item', ip, 'Every item must be an object.');
            const itemFields = pdUnknownFields(item, PD_RESOURCE_SORT_ITEM_KEYS, 'unknown_resource_item_fields', ip);
            if (itemFields) return itemFields;
            if (!isNonBlank(item.id, 128) || !isNonBlank(item.content, 4000)) return bad('invalid_resource_item', ip, 'Every sort item needs an id and content.');
            if (itemIds.has(item.id)) return bad('duplicate_resource_item', ip, `Duplicate item id "${item.id}".`);
            itemIds.add(item.id);
            if (!catIds.has(item.categoryId)) return bad('invalid_resource_item_category', `${ip}.categoryId`, 'Every sort item categoryId must match a category.');
            if (item.image !== undefined && !validPdUrl(item.image)) return bad('invalid_resource_item_image', `${ip}.image`, 'Item image must be a safe URL.');
            if (item.image !== undefined && !isNonBlank(item.imageAlt, 4000)) return bad('resource_image_alt_required', `${ip}.imageAlt`, 'An item image needs imageAlt text.');
          }
        } else {
          const dataFields = pdUnknownFields(c.data, ['items'], 'unknown_resource_data_fields', `${ap}.content.data`);
          if (dataFields) return dataFields;
          const rows = c.data.items;
          if (!Array.isArray(rows) || rows.length === 0 || rows.length > 500) return bad('invalid_resource_items', `${ap}.content.data.items`, `Resource ${act.id} needs 1-500 items.`);
          const rowKeys = c.resourceType === 'timeline' ? PD_RESOURCE_TIMELINE_ITEM_KEYS : PD_RESOURCE_GLOSSARY_ITEM_KEYS;
          for (let ri = 0; ri < rows.length; ri++) {
            const row = rows[ri]; const rp = `${ap}.content.data.items[${ri}]`;
            if (!isObject(row)) return bad('invalid_resource_item', rp, 'Every item must be an object.');
            const rowFields = pdUnknownFields(row, rowKeys, 'unknown_resource_item_fields', rp);
            if (rowFields) return rowFields;
            if (c.resourceType === 'timeline') {
              if (!isNonBlank(row.date, 200) || !isNonBlank(row.event, 4000)) return bad('invalid_resource_item', rp, 'Every timeline item needs date and event.');
              if (row.image !== undefined && !validPdUrl(row.image)) return bad('invalid_resource_item_image', `${rp}.image`, 'Item image must be a safe URL.');
              if (row.image !== undefined && !isNonBlank(row.imageAlt, 4000)) return bad('resource_image_alt_required', `${rp}.imageAlt`, 'An item image needs imageAlt text.');
            } else {
              if (!isNonBlank(row.term, 2000) || !isNonBlank(row.def, 10000)) return bad('invalid_resource_item', rp, 'Every glossary item needs term and def.');
              if (row.tier !== undefined && !isNonBlank(String(row.tier), 40)) return bad('invalid_resource_item', rp, 'Glossary tier must be non-empty when supplied.');
            }
          }
        }
      }
      if (act.type === 'checklist') {
        if (!Array.isArray(c.items) || c.items.length === 0 || c.items.length > 100) return bad('invalid_checklist_items', `${ap}.content.items`, `Checklist activity ${act.id} needs 1-100 items.`);
        for (let ii = 0; ii < c.items.length; ii++) if (!isNonBlank(c.items[ii], 2000)) return bad('invalid_checklist_item', `${ap}.content.items[${ii}]`, 'Every checklist item must be a non-empty string up to 2000 chars.');
      }
      if (act.type === 'quiz') {
        if (!Array.isArray(c.questions) || c.questions.length === 0 || c.questions.length > 100) return bad('invalid_quiz_questions', `${ap}.content.questions`, `Quiz ${act.id} needs 1-100 questions.`);
        for (let qi = 0; qi < c.questions.length; qi++) {
          const q = c.questions[qi]; const qp = `${ap}.content.questions[${qi}]`;
          if (!isObject(q)) return bad('invalid_quiz_question', qp, `Quiz ${act.id} question ${qi + 1} must be an object.`);
          const questionFields = pdUnknownFields(q, PD_QUESTION_KEYS, 'unknown_question_fields', qp);
          if (questionFields) return questionFields;
          if (!isNonBlank(q.prompt, 10000)) return bad('quiz_prompt_required', `${qp}.prompt`, `Quiz ${act.id} question ${qi + 1} needs a prompt.`);
          if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 20) return bad('invalid_quiz_options', `${qp}.options`, `Quiz ${act.id} question ${qi + 1} needs 2-20 options.`);
          for (let oi = 0; oi < q.options.length; oi++) if (!isNonBlank(q.options[oi], 4000)) return bad('invalid_quiz_option', `${qp}.options[${oi}]`, 'Every quiz option must be a non-empty string up to 4000 chars.');
          if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) return bad('invalid_answer_key', `${qp}.correctIndex`, `Quiz ${act.id} question ${qi + 1} needs a valid integer correctIndex.`);
          if (q.explanation != null && !isNonBlank(q.explanation, 10000)) return bad('invalid_quiz_explanation', `${qp}.explanation`, 'Quiz explanations must be non-empty strings when supplied.');
        }
      }

      if (act.type === 'branching') {
        if (c.intro !== undefined && !isNonBlank(c.intro, 4000)) return bad('invalid_branching_intro', `${ap}.content.intro`, 'Branching intro must be non-empty up to 4000 chars when supplied.');
        if (!isObject(c.nodes)) return bad('branching_nodes_required', `${ap}.content.nodes`, `Branching activity ${act.id} needs a content.nodes object.`);
        const nodeIds = Object.keys(c.nodes);
        if (nodeIds.length === 0 || nodeIds.length > 100) return bad('invalid_branching_nodes', `${ap}.content.nodes`, `Branching activity ${act.id} needs 1-100 nodes.`);
        if (!isNonBlank(c.start, 128) || !Object.prototype.hasOwnProperty.call(c.nodes, c.start)) return bad('invalid_branching_start', `${ap}.content.start`, `Branching activity ${act.id} needs start naming an existing node.`);
        let endings = 0;
        for (const nodeId of nodeIds) {
          const np = `${ap}.content.nodes.${nodeId}`;
          if (!PD_AUTHORING_ID_RE.test(nodeId)) return bad('invalid_branching_node_id', np, 'Branching node ids must be stable identifiers.');
          const node = c.nodes[nodeId];
          if (!isObject(node)) return bad('invalid_branching_node', np, 'Every branching node must be an object.');
          const nodeFields = pdUnknownFields(node, PD_BRANCHING_NODE_KEYS, 'unknown_branching_node_fields', np);
          if (nodeFields) return nodeFields;
          if (!isNonBlank(node.text, 10000)) return bad('invalid_branching_node', np, 'Every branching node needs text up to 10000 chars.');
          if (node.ending === true) {
            endings++;
            if (node.choices !== undefined && (!Array.isArray(node.choices) || node.choices.length > 0)) return bad('invalid_branching_node', np, 'An ending node must not have choices.');
          } else {
            if (node.ending !== undefined && node.ending !== false) return bad('invalid_branching_node', np, 'Branching node ending must be a boolean.');
            if (!Array.isArray(node.choices) || node.choices.length === 0 || node.choices.length > 6) return bad('invalid_branching_node', np, 'A non-ending node needs 1-6 choices.');
            for (let ci = 0; ci < node.choices.length; ci++) {
              const choice = node.choices[ci]; const cp = `${np}.choices[${ci}]`;
              if (!isObject(choice)) return bad('invalid_branching_choice', cp, 'Every choice must be an object.');
              const choiceFields = pdUnknownFields(choice, PD_BRANCHING_CHOICE_KEYS, 'unknown_branching_choice_fields', cp);
              if (choiceFields) return choiceFields;
              if (!isNonBlank(choice.label, 2000)) return bad('invalid_branching_choice', cp, 'Every choice needs a label up to 2000 chars.');
              if (!isNonBlank(choice.to, 128) || !Object.prototype.hasOwnProperty.call(c.nodes, choice.to)) return bad('invalid_branching_choice', cp, 'Every choice must point to an existing node.');
              if (choice.feedback !== undefined && !isNonBlank(choice.feedback, 4000)) return bad('invalid_branching_choice', cp, 'Choice feedback must be non-empty up to 4000 chars when supplied.');
            }
          }
        }
        if (!endings) return bad('invalid_branching_nodes', `${ap}.content.nodes`, `Branching activity ${act.id} needs at least one ending node.`);
        const seen = new Set(); const queue = [c.start]; let endingReachable = false;
        while (queue.length) {
          const cur = queue.pop();
          if (seen.has(cur) || !Object.prototype.hasOwnProperty.call(c.nodes, cur)) continue;
          seen.add(cur);
          const node = c.nodes[cur];
          if (node.ending === true) { endingReachable = true; continue; }
          for (const choice of node.choices || []) if (!seen.has(choice.to)) queue.push(choice.to);
        }
        if (!endingReachable) return bad('invalid_branching_nodes', `${ap}.content.nodes`, `Branching activity ${act.id} has no reachable ending.`);
        for (const nodeId of nodeIds) if (!seen.has(nodeId)) return bad('unreachable_branching_node', `${ap}.content.nodes.${nodeId}`, `Branching node "${nodeId}" is unreachable from start.`);
      }
      if (act.type === 'persona') {
        if (!isNonBlank(c.personaName, 200)) return bad('persona_name_required', `${ap}.content.personaName`, `Persona activity ${act.id} needs a non-empty personaName up to 200 chars.`);
        if (!isNonBlank(c.personaRole, 2000)) return bad('persona_role_required', `${ap}.content.personaRole`, `Persona activity ${act.id} needs a non-empty personaRole up to 2000 chars.`);
        if (!isNonBlank(c.scenario, 20000)) return bad('persona_scenario_required', `${ap}.content.scenario`, `Persona activity ${act.id} needs a non-empty scenario.`);
        if (!isNonBlank(c.rubric, 20000)) return bad('persona_rubric_required', `${ap}.content.rubric`, `Persona activity ${act.id} needs a non-empty rubric.`);
        if (c.minTurns !== undefined && !(Number.isInteger(c.minTurns) && c.minTurns >= 1 && c.minTurns <= 20)) return bad('invalid_persona_min_turns', `${ap}.content.minTurns`, 'Persona minTurns must be an integer 1-20.');
        if (c.maxTurns !== undefined) {
          const minEff = c.minTurns === undefined ? 3 : c.minTurns;
          if (!(Number.isInteger(c.maxTurns) && c.maxTurns >= minEff && c.maxTurns <= 50)) return bad('invalid_persona_max_turns', `${ap}.content.maxTurns`, 'Persona maxTurns must be an integer between minTurns and 50.');
        }
      }
      const gate = act.gate == null ? { kind: 'none' } : act.gate;
      if (!isObject(gate)) return bad('invalid_gate_kind', `${ap}.gate`, 'Activity gate must be an object.');
      const gateFields = pdUnknownFields(gate, PD_GATE_KEYS, 'unknown_gate_fields', `${ap}.gate`);
      if (gateFields) return gateFields;
      if (gate.kind !== 'none' && gate.kind !== 'score') return bad('invalid_gate_kind', `${ap}.gate.kind`, `Activity ${act.id} gate.kind must be "none" or "score".`);
      if (gate.kind === 'score') {
        if (act.type !== 'quiz') return bad('invalid_score_gate_type', `${ap}.gate`, `Activity ${act.id} may use a score gate only when its type is quiz.`);
        if (!Number.isFinite(gate.threshold) || gate.threshold <= 0 || gate.threshold > 1) return bad('invalid_score_threshold', `${ap}.gate.threshold`, `Activity ${act.id} score threshold must be in (0,1].`);
      }
    }
  }
  return null;
}

function validatePdAccessibilityReadinessServer(m) {
  const bad = (code, path, message) => pdValidationError(422, code, path, message);
  const metadata = (m && m.metadata) || {};
  if (!isNonBlank(metadata.language, 35)) return bad('metadata_language_required', 'pd_module.metadata.language', 'Declare the primary module language.');
  for (let si = 0; si < m.sections.length; si++) {
    const activities = m.sections[si].activities || [];
    for (let ai = 0; ai < activities.length; ai++) {
      const act = activities[ai];
      if (!act || act.type !== 'video') continue;
      const c = act.content || {};
      const path = `pd_module.sections[${si}].activities[${ai}].content`;
      const captions = c.captions === true || (isNonBlank(c.captionsUrl, 2048) && validPdUrl(c.captionsUrl));
      const transcript = isNonBlank(c.transcript, 100000) || (isNonBlank(c.transcriptUrl, 2048) && validPdUrl(c.transcriptUrl));
      const alternative = isNonBlank(c.accessibleAlternative, 100000);
      if (!captions) return bad('video_captions_required', path, 'Provide captions for prerecorded video.');
      if (!transcript && !alternative) return bad('video_alternative_required', path, 'Provide a transcript or documented accessible alternative.');
    }
  }
  return null;
}

function validatePd(p) {
  if (!isObject(p)) return pdValidationError(400, 'invalid_body', '', 'Body must be a JSON object.');
  const submissionFields = pdUnknownFields(p, PD_SUBMISSION_KEYS, 'unknown_submission_fields', '');
  if (submissionFields) return submissionFields;
  const moduleError = validatePdModuleServer(p.pd_module);
  if (moduleError) return moduleError;
  const accessibilityError = validatePdAccessibilityReadinessServer(p.pd_module);
  if (accessibilityError) return accessibilityError;
  if (p.credit != null && (typeof p.credit !== 'string' || p.credit.length > 80)) return pdValidationError(422, 'invalid_credit', 'credit', 'credit must be a string up to 80 chars.');
  if (!isObject(p.affirmations)) return pdValidationError(422, 'affirmations_required', 'affirmations', 'affirmations must be an object.');
  const affirmationFields = pdUnknownFields(p.affirmations, PD_AFFIRMATION_KEYS, 'unknown_affirmation_fields', 'affirmations');
  if (affirmationFields) return affirmationFields;
  for (const key of PD_AFFIRMATION_KEYS) {
    if (p.affirmations[key] !== true) return pdValidationError(422, 'affirmation_required', `affirmations.${key}`, `affirmation "${key}" must be true.`);
  }
  return null;
}
async function handlePdSubmit(request, env, intake) {
  if (!env.PD_SUBMISSIONS) return jsonResponse({ ok: false, error: 'Server misconfigured: missing PD_SUBMISSIONS KV binding.' }, 500);
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) return jsonResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  const rawBody = intake.rawBody;
  if (bodyTooLarge(rawBody)) return jsonResponse({ ok: false, error: `Body exceeds ${MAX_BODY_BYTES} bytes.` }, 413);
  let p;
  try { p = JSON.parse(rawBody, safeJsonReviver); } catch (err) { return jsonResponse({ ok: false, error: 'Invalid JSON: ' + err.message }, 400); }
  const err = validatePd(p);
  if (err) return jsonResponse({ ok: false, error: err.message, code: err.code, path: err.path }, err.status);

  const moduleContentDigest = 'sha256:' + await pdSha256Hex(pdCanonicalize(p.pd_module));
  const piiFindings = scanForPii(JSON.stringify(p.pd_module));
  const submittedAt = new Date().toISOString();
  const title = p.pd_module.metadata.title.trim();
  const slug = slugify(title);
  const record = {
    schema_version: '1.0',
    kind: 'pd_submission',
    submitted_at: submittedAt,
    title: title,
    topic: (p.pd_module.metadata.topic || '').slice(0, 80),
    credit: (p.credit || p.pd_module.metadata.credit || '').slice(0, 80),
    license: (p.pd_module.metadata.license || 'CC-BY-SA-4.0'),
    module_content_digest: moduleContentDigest,
    affirmations: p.affirmations,
    pii_scan: { ran_server_side: true, findings: piiFindings },
    structure_check: { ok: true, issues: [], validator: 'worker-pd-1.0' },
    submitter: {
      ip_country: request.cf?.country || null,
      user_agent: (request.headers.get('User-Agent') || '').slice(0, 200),
    },
    pd_module: p.pd_module,
  };
  // Time-sortable key (13-digit epoch) + slug, mirroring the bug key scheme (30-day staging TTL).
  const id = `pd:${Date.now()}:${slug}:${crypto.randomUUID().slice(0, 8)}`;
  try {
    await env.PD_SUBMISSIONS.put(id, JSON.stringify(record), {
      expirationTtl: 30 * 24 * 60 * 60,
      metadata: { submitted_at: submittedAt, title: title, module_content_digest: moduleContentDigest, pii: piiFindings.length > 0, country: record.submitter.ip_country },
    });
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Could not store submission. Please try again.' }, 502);
  }
  return jsonResponse({ ok: true, id, slug, module_content_digest: moduleContentDigest, pii_findings_count: piiFindings.length }, 201);
}

const BUG_RESPONSE_HEADERS = {
  'Cache-Control': 'no-store, private',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};
const BUG_KEY_PATTERN = BUG_RECEIPT_PATTERN;
// 2026-11-27 (Item 3.4): shortened retention from 30 days to 14 days for bug reports and feedback.
const BUG_REPORT_RETENTION_SECONDS = 14 * 24 * 60 * 60;

// Count network bytes before decoding/parsing. Content-Length is only an early
// refusal: absent, understated, and chunked bodies still use the actual cap.
async function readBugBody(request, maxBytes = MAX_BODY_BYTES) {
  const declared = request.headers.get('Content-Length');
  if (declared != null && (!/^\d+$/.test(declared.trim()) || Number(declared) > maxBytes)) {
    try { await request.body?.cancel(); } catch (_) { /* never echo stream details */ }
    return /^\d+$/.test(declared.trim())
      ? { status: 413, error: `Body exceeds ${maxBytes} bytes.` }
      : { status: 400, error: 'Invalid Content-Length.' };
  }
  if (!request.body) return { text: '' };
  let reader;
  try {
    reader = request.body.getReader();
    const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });
    const parts = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch (_) { /* size refusal takes precedence */ }
        return { status: 413, error: `Body exceeds ${maxBytes} bytes.` };
      }
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    return { text: parts.join('') };
  } catch (_) {
    try { await reader?.cancel(); } catch (_) { /* never echo body or stream errors */ }
    return { status: 400, error: 'Could not read report.' };
  } finally {
    reader?.releaseLock();
  }
}

function bugResponse(body, status = 200) {
  return jsonResponse(body, status, BUG_RESPONSE_HEADERS);
}

function adminBugResponse(body, status = 200) {
  return adminJsonResponse(body, status, BUG_RESPONSE_HEADERS);
}

function handleBugInbox() {
  const nonce = crypto.randomUUID().replace(/-/g, '');
  return new Response(renderBugInbox(nonce), {
    headers: {
      ...BUG_RESPONSE_HEADERS,
      'Content-Type': 'text/html; charset=utf-8',
      'X-Frame-Options': 'DENY',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`,
    },
  });
}

function sanitizeBugUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return `${parsed.origin}${parsed.pathname}`.slice(0, 500);
    }
  } catch (_) {}
  return trimmed.split(/[?#]/)[0].slice(0, 500);
}

async function handleBugSubmit(request, env, intake) {
  if (!env.BUG_REPORTS) return bugResponse({ ok: false, error: 'Report storage is unavailable. Please try again later.' }, 503);
  const contentType = request.headers.get('Content-Type') || '';
  if (!/^\s*application\/json(?:\s*;\s*charset\s*=\s*(?:utf-?8|"utf-?8"))?\s*$/i.test(contentType)) return bugResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  const body = { text: intake.rawBody };
  if (body.status) return bugResponse({ ok: false, error: body.error }, body.status);
  let p;
  try { p = JSON.parse(body.text, safeJsonReviver); } catch (_) { return bugResponse({ ok: false, error: 'Invalid JSON.' }, 400); }
  const err = validateBug(p);
  if (err) return bugResponse({ ok: false, error: err.error || err, ...(err.message ? { message: err.message } : {}) }, err.status || 400);

  const now = Date.now();
  // 2026-11-27 (Item 3.4): round submitted_at to the hour to avoid fine-grained timing correlation.
  const submittedAt = new Date(Math.floor(now / 3600000) * 3600000).toISOString();
  // 2026-11-27 (Item 3.4): strictly allowlisted choices-only record — zero free text, zero country, zero raw UA.
  const record = {
    schema_version: '2.0',
    kind: 'bug_report',
    submitted_at: submittedAt,
    expires_at: new Date(now + BUG_REPORT_RETENTION_SECONDS * 1000).toISOString(),
    category: p.category,
    area: p.area,
    build: p.build,
    browser_family: p.browser_family,
    device_kind: p.device_kind,
    url_path: p.url_path,
    error_count: p.error_count,
    error_codes: p.error_codes.slice(0, 10),
  };
  // Only new records receive 14-day expiration; no legacy migration or deletion.
  const id = `bug:${now}:${crypto.randomUUID().slice(0, 8)}`;
  try {
    await env.BUG_REPORTS.put(id, JSON.stringify(record), {
      expirationTtl: BUG_REPORT_RETENTION_SECONDS,
      metadata: { submitted_at: submittedAt, category: record.category, area: record.area },
    });
  } catch (_) {
    return bugResponse({ ok: false, error: 'Could not store report. Please try again.' }, 502);
  }
  return bugResponse({ ok: true, id, pii_findings_count: 0 }, 201);
}

const ADMIN_AUTH_MAX_FAILS = 15;
const ADMIN_AUTH_WINDOW_SECONDS = 600;

async function adminAuthRateKey(request, scope, env) {
  const ipHash = await hmacDailyIp(request, env);
  return `adminfail:${scope}:${ipHash}`;
}

function adminRateKv(env) {
  if (env.SUBMIT_RATE && typeof env.SUBMIT_RATE.get === 'function' && typeof env.SUBMIT_RATE.put === 'function') return env.SUBMIT_RATE;
  if (env.SEARCH_RATE && typeof env.SEARCH_RATE.get === 'function' && typeof env.SEARCH_RATE.put === 'function') return env.SEARCH_RATE;
  return null;
}

async function checkAdminAuthRateLimit(request, env, scope) {
  const kv = adminRateKv(env);
  if (!kv) return false;
  try {
    const key = await adminAuthRateKey(request, scope, env);
    const raw = await kv.get(key);
    return (Number(raw) || 0) >= ADMIN_AUTH_MAX_FAILS;
  } catch (_) {
    return true;
  }
}

async function recordAdminAuthFailure(request, env, scope) {
  const kv = adminRateKv(env);
  if (!kv) return;
  try {
    const key = await adminAuthRateKey(request, scope, env);
    const count = (Number(await kv.get(key)) || 0) + 1;
    await kv.put(key, String(count), { expirationTtl: ADMIN_AUTH_WINDOW_SECONDS });
  } catch (_) { /* best-effort throttle */ }
}

async function authorizeBugAdmin(request, env) {
  // A dedicated bug token never enables the unrelated PD/plugin readers.
  const expectedToken = env.BUG_REPORTS_ADMIN_TOKEN || env.ADMIN_TOKEN;
  if (!expectedToken) return adminBugResponse({ ok: false, error: 'Developer inbox access is not configured.' }, 501);
  if (await checkAdminAuthRateLimit(request, env, 'bug')) {
    return adminBugResponse({ ok: false, error: 'Too many authentication attempts.' }, 429);
  }
  const authHeader = request.headers.get('Authorization') || '';
  const authorization = authHeader.length <= 1024 ? authHeader.match(/^Bearer\s+(\S+)$/i) : null;
  if (!authorization || !(await timingSafeTokenEq(authorization[1], expectedToken))) {
    await recordAdminAuthFailure(request, env, 'bug');
    return adminBugResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }
  if (!env.BUG_REPORTS) return adminBugResponse({ ok: false, error: 'Report storage is unavailable. Please try again later.' }, 503);
  return null;
}

const MAX_BUG_SCAN_PAGES = 40;

async function handleBugList(request, env, url) {
  const refusal = await authorizeBugAdmin(request, env);
  if (refusal) return refusal;

  const before = url.searchParams.get('cursor') || '';
  if (before && !BUG_KEY_PATTERN.test(before)) return adminBugResponse({ ok: false, error: 'Invalid report cursor.' }, 400);
  const requestedLimit = Number(url.searchParams.get('limit') || 50);
  const limit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(Math.floor(requestedLimit), 200)) : 50;

  try {
    // KV lists oldest keys first. Scan every page (bounded), retaining only the newest
    // limit + 1 matching keys; the extra key tells the inbox whether more exist.
    const selected = [];
    const seenCursors = new Set();
    let storageCursor;
    let scanComplete = false;
    for (let pageNumber = 0; pageNumber < MAX_BUG_SCAN_PAGES; pageNumber++) {
      const listed = await env.BUG_REPORTS.list({ prefix: 'bug:', limit: 1000, ...(storageCursor ? { cursor: storageCursor } : {}) });
      if (!listed || !Array.isArray(listed.keys) || typeof listed.list_complete !== 'boolean') throw new Error('Invalid storage page');
      for (const key of listed.keys) {
        const name = key && key.name;
        if (typeof name !== 'string' || !BUG_KEY_PATTERN.test(name) || (before && name >= before) || selected.includes(name)) continue;
        selected.push(name);
        selected.sort();
        if (selected.length > limit + 1) selected.shift();
      }
      if (listed.list_complete) { scanComplete = true; break; }
      if (typeof listed.cursor !== 'string' || !listed.cursor || seenCursors.has(listed.cursor)) throw new Error('Invalid storage cursor');
      seenCursors.add(listed.cursor);
      storageCursor = listed.cursor;
    }
    if (!scanComplete) throw new Error('Storage scan bound exceeded');
    selected.reverse();
    const reports = [];
    for (const key of selected.slice(0, limit)) {
      const raw = await env.BUG_REPORTS.get(key);
      const record = raw && JSON.parse(raw, safeJsonReviver);
      // A stale or unreadable record must not make the inbox silently omit data.
      if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error('Unavailable report');
      reports.push({ ...record, id: key, review: await readBugReview(env.BUG_REPORTS, key, false) });
    }
    return adminBugResponse({ ok: true, count: reports.length, reports, cursor: selected.length > limit ? reports[reports.length - 1].id : null });
  } catch (_) {
    return adminBugResponse({ ok: false, error: 'Could not load reports. Please try again.' }, 502);
  }
}

function parseAdminListLimit(url) {
  const raw = url.searchParams.get('limit');
  if (raw == null || raw === '') return 50;
  const requested = Number(raw);
  return Number.isFinite(requested) ? Math.max(1, Math.min(Math.floor(requested), 200)) : 50;
}

// KV returns keys oldest-first. Paginate up to MAX_BUG_SCAN_PAGES to collect
// the newest `limit` keys so submissions beyond the first 50 are never hidden.
async function listNewestKvKeys(kv, prefix, limit) {
  const selected = [];
  const seen = new Set();
  const seenCursors = new Set();
  let storageCursor;
  let scanComplete = false;
  for (let pageNumber = 0; pageNumber < MAX_BUG_SCAN_PAGES; pageNumber++) {
    const listed = await kv.list({ prefix, limit: 1000, ...(storageCursor ? { cursor: storageCursor } : {}) });
    if (!listed || !Array.isArray(listed.keys)) throw new Error('Invalid storage page');
    for (const key of listed.keys) {
      const name = key && key.name;
      if (typeof name !== 'string' || !name || seen.has(name)) continue;
      seen.add(name);
      selected.push(name);
      selected.sort();
      if (selected.length > limit) selected.shift();
    }
    if (listed.list_complete !== false || !listed.cursor) {
      scanComplete = true;
      break;
    }
    if (typeof listed.cursor !== 'string' || seenCursors.has(listed.cursor)) throw new Error('Invalid storage cursor');
    seenCursors.add(listed.cursor);
    storageCursor = listed.cursor;
  }
  if (!scanComplete) throw new Error('Storage scan bound exceeded');
  return selected.reverse();
}

// ── /packetsFeedback: short teacher feedback from the static Packets pages ──
// The page scrubs in the browser; this route is the second line. Unlike
// /submitBug it REFUSES (422) anything that still looks personal, and it
// stores only the six contract fields: no user agent, IP, country or headers.
const PACKETS_FEEDBACK_MAX_BYTES = 4096;
const PACKETS_FEEDBACK_MAX_MESSAGE = 600;
const PACKETS_FEEDBACK_KEY_PATTERN = /^pfb:\d{13}:[a-f0-9]{8}$/;
const PACKETS_FEEDBACK_FIELDS = ['v', 'page', 'kind', 'message', 'browser', 'device'];
const PACKETS_FEEDBACK_ENUMS = {
  page: new Set(['packets', 'packets-make', 'packets-vocab', 'packets-math-practice', 'packets-check', 'packets-symbol-runner',
    'packets-read-along', 'packets-voice', 'packets-choice', 'packets-maze', 'packets-manipulatives', 'packets-stem-lab',
    'packets-life-skills', 'packets-aac', 'packets-sel', 'packets-playlist', 'packets-packs', 'packets-compile',
    'packets-pictures', 'packets-present-export', 'packets-qr', 'packets-open', 'packets-try',
    'packets-results', 'packets-verify', 'packets-vocab-lookup', 'packets-sound-check', 'packets-sound-skills-guide',
    'packets-cat', 'packets-literacy-cbm', 'packets-rti', 'packets-class', 'packets-lesson',
    'packets-about', 'packets-it', 'packets-feedback', 'app', 'other']),
  kind: new Set(['broken', 'confusing', 'idea', 'worked']),
  browser: new Set(['chrome', 'edge', 'safari', 'firefox', 'other']),
  device: new Set(['phone', 'tablet', 'computer', 'unknown']),
};
// Shared patterns, except street address gets an end-of-word guard here: the
// shared one matches "3 students st(ruggled)", which would refuse plain wording.
const PACKETS_FEEDBACK_PII_PATTERNS = PII_PATTERNS.map(p => (p.type !== 'street address' ? p : {
  type: p.type,
  re: /\d{1,5}\s+[A-Z][A-Za-z]+\s+(?:Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|Way|Court|Ct\.?)(?![A-Za-z])/gi,
})).concat([
  { type: 'link with query or fragment', re: /(?:\bhttps?:\/\/|\bwww\.|\b[a-z0-9-]+(?:\.[a-z0-9-]+)+\/)[^\s?#]*[?#][^\s?#.,;:!)\]'"]/gi },
  { type: 'long number', re: /\d{7,}/g },
  { type: 'date', re: /\b(?:\d{1,2}([/.-])\d{1,2}\1(?:\d{4}|\d{2})|\d{4}([/.-])\d{1,2}\2\d{1,2})\b/g },
  { type: 'ID number', re: /\b(?:student\s*id|id\s*(?:number|no\.?|#)|case\s*(?:number|no\.?|#))\s*(?:is|was|=|:|#)?\s*#?[A-Za-z0-9-]*\d/gi },
  { type: '@handle', re: /(?<![A-Za-z0-9._%+-])@[A-Za-z0-9_][A-Za-z0-9_.]*/g },
]);

function validatePacketsFeedback(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return 'Body must be a JSON object.';
  const keys = Object.keys(p);
  if (keys.some(key => !PACKETS_FEEDBACK_FIELDS.includes(key))) return 'Unknown field.';
  if (keys.length !== PACKETS_FEEDBACK_FIELDS.length) return 'Missing field.';
  if (p.v !== 1) return 'Unsupported version.';
  for (const [field, allowed] of Object.entries(PACKETS_FEEDBACK_ENUMS)) {
    if (typeof p[field] !== 'string' || !allowed.has(p[field])) return `Invalid ${field}.`;
  }
  if (typeof p.message !== 'string') return 'Invalid message.';
  const message = p.message.trim();
  if (!message || message.length > PACKETS_FEEDBACK_MAX_MESSAGE) return `Message must be 1 to ${PACKETS_FEEDBACK_MAX_MESSAGE} characters.`;
  return null;
}

function packetsFeedbackPiiKinds(text) {
  return PACKETS_FEEDBACK_PII_PATTERNS.filter(p => { p.re.lastIndex = 0; return p.re.test(text); }).map(p => p.type);
}

async function handlePacketsFeedbackSubmit(request, env, intake) {
  if (!env.BUG_REPORTS) return bugResponse({ ok: false, error: 'Feedback storage is unavailable. Please try again later.' }, 503);
  const p = intake.payload;
  const err = validatePacketsFeedback(p);
  if (err) return bugResponse({ ok: false, error: err }, 400);
  const message = p.message.trim();
  const kinds = packetsFeedbackPiiKinds(message);
  if (kinds.length) return bugResponse({ ok: false, error: 'personal_info', kinds }, 422);
  const now = Date.now();
  const submittedAt = new Date(now).toISOString();
  const record = {
    schema_version: '1.0',
    kind: 'packets_feedback',
    submitted_at: submittedAt,
    expires_at: new Date(now + BUG_REPORT_RETENTION_SECONDS * 1000).toISOString(),
    page: p.page,
    feedback_kind: p.kind,
    message,
    browser: p.browser,
    device: p.device,
  };
  const id = `pfb:${now}:${crypto.randomUUID().slice(0, 8)}`;
  try {
    await env.BUG_REPORTS.put(id, JSON.stringify(record), {
      expirationTtl: BUG_REPORT_RETENTION_SECONDS,
      metadata: { submitted_at: submittedAt, page: record.page, feedback_kind: record.feedback_kind },
    });
  } catch (_) {
    return bugResponse({ ok: false, error: 'Could not store feedback. Please try again.' }, 502);
  }
  return bugResponse({ ok: true, id }, 201);
}

// Packets feedback reader page: same token, CSP and textContent-only rendering as
// /bug-inbox, kept separate so pfb: records never mix into the bug list.
function renderPacketsFeedbackInbox(nonce) {
  const n = String(nonce).replace(/[^a-f0-9]/gi, '');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive"><meta name="referrer" content="no-referrer">
<title>Packets feedback · AlloFlow</title>
<style nonce="${n}">
:root { color-scheme: light; font-family: system-ui, sans-serif; color: #17243b; background: #f1f5f9; }
* { box-sizing: border-box; } body { margin: 0; } [hidden] { display: none !important; }
main { max-width: 900px; margin: auto; padding: 24px 16px; } p { line-height: 1.55; } .muted { color: #475569; }
.card { background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 20px; margin-top: 16px; }
label { display: block; font-weight: 650; margin-bottom: 7px; }
input, button { font: inherit; min-height: 44px; border: 1px solid #64748b; border-radius: 7px; padding: 9px 14px; }
input { width: 100%; } button { background: #fff; color: #17243b; cursor: pointer; margin-top: 12px; }
:focus-visible { outline: 3px solid #a34400; outline-offset: 3px; }
#list { list-style: none; padding: 0; display: grid; gap: 10px; }
#list li { background: #fff; border: 1px solid #cbd5e1; border-radius: 9px; padding: 12px; overflow-wrap: anywhere; }
.meta { color: #475569; font-size: .85rem; } .msg { white-space: pre-wrap; margin: 6px 0; }
#status[data-error="true"] { color: #a21b25; }
</style></head><body><main>
<h1>Packets feedback</h1>
<p class="muted">Short notes from the Packets feedback page, newest first. Kept 30 days. Bug reports are in <a href="/bug-inbox">the bug inbox</a>.</p>
<p id="status" role="status" aria-live="polite" aria-atomic="true"></p>
<form id="login" class="card" autocomplete="off">
<label for="token">Inbox access token</label>
<input id="token" type="password" required autocomplete="off" autocapitalize="none" spellcheck="false">
<button type="submit">Open Packets feedback</button>
</form>
<section id="inbox" hidden><button id="refresh" type="button">Refresh</button> <button id="signout" type="button">Sign out</button>
<ul id="list" aria-label="Packets feedback, newest first"></ul></section>
</main>
<script nonce="${n}">
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  let token = '';
  function status(text, error) { byId('status').textContent = text; byId('status').dataset.error = String(Boolean(error)); }
  function signOut(text) { token = ''; byId('list').replaceChildren(); byId('inbox').hidden = true; byId('login').hidden = false; status(text || 'Signed out.'); }
  async function load() {
    if (!token) return;
    status('Loading…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('/packetsFeedback?limit=50', { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }, cache: 'no-store', credentials: 'omit', redirect: 'error', signal: controller.signal });
      if (response.status === 401 || response.status === 403) { signOut('Access denied. Enter a valid inbox token.'); return; }
      const payload = await response.json();
      if (!response.ok || !payload || payload.ok !== true || !Array.isArray(payload.feedback)) throw new Error('failed');
      const list = byId('list');
      list.replaceChildren();
      payload.feedback.forEach(item => {
        if (!item || typeof item.id !== 'string') return;
        const text = field => (typeof item[field] === 'string' && item[field]) || 'unknown';
        const row = document.createElement('li');
        const meta = document.createElement('div');
        meta.className = 'meta';
        const when = new Date(item.submitted_at);
        meta.textContent = [text('feedback_kind'), text('page'), text('browser'), text('device'), Number.isFinite(when.getTime()) ? when.toLocaleString() : 'unknown time'].join(' · ');
        const msg = document.createElement('p');
        msg.className = 'msg';
        msg.textContent = typeof item.message === 'string' ? item.message : '';
        const receipt = document.createElement('div');
        receipt.className = 'meta';
        receipt.textContent = 'Receipt: ' + item.id;
        row.append(meta, msg, receipt);
        list.append(row);
      });
      byId('login').hidden = true;
      byId('inbox').hidden = false;
      status(payload.feedback.length ? payload.feedback.length + ' loaded.' : 'No Packets feedback yet.');
    } catch (_) {
      status('Could not load Packets feedback. Try again.', true);
    } finally {
      clearTimeout(timer);
    }
  }
  byId('login').addEventListener('submit', event => { event.preventDefault(); token = byId('token').value.trim(); byId('token').value = ''; void load(); });
  byId('refresh').addEventListener('click', () => { void load(); });
  byId('signout').addEventListener('click', () => signOut());
  window.addEventListener('pagehide', () => signOut(''));
})();
</script></body></html>`;
}

function handlePacketsFeedbackInbox() {
  const nonce = crypto.randomUUID().replace(/-/g, '');
  return new Response(renderPacketsFeedbackInbox(nonce), {
    headers: {
      ...BUG_RESPONSE_HEADERS,
      'Content-Type': 'text/html; charset=utf-8',
      'X-Frame-Options': 'DENY',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`,
    },
  });
}

async function handlePacketsFeedbackList(request, env, url) {
  const refusal = await authorizeBugAdmin(request, env);
  if (refusal) return refusal;
  try {
    const keys = await listNewestKvKeys(env.BUG_REPORTS, 'pfb:', parseAdminListLimit(url));
    const feedback = [];
    for (const key of keys) {
      if (!PACKETS_FEEDBACK_KEY_PATTERN.test(key)) continue;
      const raw = await env.BUG_REPORTS.get(key);
      if (raw == null) continue; // expired between list and read
      const r = JSON.parse(raw, safeJsonReviver);
      if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Error('Unavailable feedback');
      const row = { id: key };
      for (const field of ['submitted_at', 'expires_at', 'page', 'feedback_kind', 'message', 'browser', 'device']) row[field] = typeof r[field] === 'string' ? r[field] : '';
      feedback.push(row);
    }
    return adminBugResponse({ ok: true, count: feedback.length, feedback });
  } catch (_) {
    return adminBugResponse({ ok: false, error: 'Could not load Packets feedback. Please try again.' }, 502);
  }
}

async function handlePdList(request, env, url) {
  if (!env.ADMIN_TOKEN) return adminBugResponse({ ok: false, error: 'Admin read disabled: set the ADMIN_TOKEN secret to enable GET /pdSubmissions (or use `wrangler kv key list`).' }, 501);
  if (await checkAdminAuthRateLimit(request, env, 'admin')) return adminBugResponse({ ok: false, error: 'Too many authentication attempts.' }, 429);
  const pdAuthHeader = request.headers.get('Authorization') || '';
  const authorization = pdAuthHeader.length <= 1024 ? pdAuthHeader.match(/^Bearer\s+(\S+)$/i) : null;
  const token = authorization ? authorization[1] : '';
  if (!token || !(await timingSafeTokenEq(token, env.ADMIN_TOKEN))) {
    await recordAdminAuthFailure(request, env, 'admin');
    return adminBugResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }
  if (!env.PD_SUBMISSIONS) return adminBugResponse({ ok: false, error: 'Missing PD_SUBMISSIONS KV binding.' }, 500);
  const limit = parseAdminListLimit(url);
  try {
    const keys = await listNewestKvKeys(env.PD_SUBMISSIONS, 'pd:', limit);
    const submissions = [];
    for (const k of keys) { const v = await env.PD_SUBMISSIONS.get(k); if (v) { try { submissions.push({ ...JSON.parse(v, safeJsonReviver), id: k }); } catch (_) {} } }
    return adminBugResponse({ ok: true, count: submissions.length, submissions }, 200);
  } catch (_) {
    return adminBugResponse({ ok: false, error: 'Could not load submissions. Please try again.' }, 502);
  }
}

// ── Tool Forge plugin submissions → Cloudflare KV (PRIVATE, not GitHub) ──
// A plugin submission is one self-registering stem_tool_<id>.js / sel_tool_<id>.js
// file plus metadata + the client's validator report. Like PD modules and bug
// reports, it is staged in PRIVATE KV (PLUGIN_SUBMISSIONS), NEVER auto-committed to
// the public repo and NEVER run server-side — the maintainer reviews the source +
// the validator report + a sandboxed preview, then manually drops the file into
// PLUGIN_FILES and deploys (the human gate). Executable submissions especially must
// never bypass that gate. Shallow validation + a light structural sanity check +
// defense-in-depth PII scan only; the gate of record is Tier-2 CI (check_stem_render,
// check_tool_contract, check_free_vars, golden) re-run on the submitted file.
// Executable .js plugins are software (not worksheets/OER text), so only OSI
// software licenses compatible with AlloFlow's AGPL-3.0-or-later are accepted.
const PLUGIN_LICENSES = new Set(['AGPL-3.0-or-later', 'GPL-3.0-or-later', 'MIT', 'Apache-2.0', 'BSD-3-Clause']);

function validatePlugin(p) {
  if (!p || typeof p !== 'object') return 'Body must be a JSON object.';
  const pl = p.plugin;
  if (!pl || typeof pl !== 'object') return 'plugin missing or not an object.';
  if (!pl.id || typeof pl.id !== 'string' || !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(pl.id)) return 'plugin.id required (letters/digits/underscore, starts with a letter).';
  if (pl.id.length > 40) return 'plugin.id too long (max 40 chars).';
  if (!pl.label || typeof pl.label !== 'string' || !pl.label.trim()) return 'plugin.label required.';
  if (pl.label.length > 80) return 'plugin.label too long (max 80 chars).';
  if (pl.desc != null && (typeof pl.desc !== 'string' || pl.desc.length > 1000)) return 'plugin.desc must be a string up to 1000 chars.';
  if (pl.target !== 'stem' && pl.target !== 'sel') return 'plugin.target must be "stem" or "sel".';
  if (!pl.source || typeof pl.source !== 'string' || !pl.source.trim()) return 'plugin.source (the .js file text) required.';
  if (pl.source.length > 500000) return 'plugin.source too long (max 500000 chars).';
  for (const f of ['category', 'color', 'icon']) {
    if (pl[f] != null && (typeof pl[f] !== 'string' || pl[f].length > 60)) return `plugin.${f} must be a string up to 60 chars.`;
  }
  if (p.metadata != null && !isObject(p.metadata)) return 'metadata must be an object.';
  const m = p.metadata || {};
  if (m.author != null && (typeof m.author !== 'string' || m.author.length > 80)) return 'metadata.author must be a string up to 80 chars.';
  if (m.license != null && !PLUGIN_LICENSES.has(m.license)) return 'metadata.license must be one of: ' + [...PLUGIN_LICENSES].join(', ') + '.';
  if (m.subject != null && (typeof m.subject !== 'string' || m.subject.length > 60)) return 'metadata.subject must be a string up to 60 chars.';
  if (m.grade_band != null && (typeof m.grade_band !== 'string' || m.grade_band.length > 20)) return 'metadata.grade_band must be a string up to 20 chars.';
  if (!p.affirmations || typeof p.affirmations !== 'object') return 'affirmations missing or not an object.';
  for (const key of ['author_or_authorized', 'no_pii', 'license_agreed', 'age_eligible', 'passes_validation', 'accuracy_attested']) {
    if (p.affirmations[key] !== true) return `affirmation "${key}" must be true.`;
  }
  return null;
}

// Light, non-blocking server-side sanity check on the source (the real gate is Tier-2
// CI). Confirms the file actually looks like a conforming plugin and flags obvious
// red flags for the reviewer; it does NOT execute the code.
function pluginStructureIssues(pl) {
  const issues = [];
  const src = typeof pl.source === 'string' ? pl.source : '';
  if (!/registerTool\s*\(/.test(src)) issues.push('source does not call registerTool()');
  if (pl.id && src.indexOf(pl.id) === -1) issues.push('declared id "' + pl.id + '" not found in source');
  if (pl.target === 'sel') { if (!/window\.SelHub/.test(src)) issues.push('target is "sel" but source does not reference window.SelHub'); }
  else if (!/window\.StemLab/.test(src)) issues.push('target is "stem" but source does not reference window.StemLab');
  if (/\beval\s*\(/.test(src)) issues.push('source uses eval()');
  if (/(^|[^.\w])Function\s*\(/.test(src)) issues.push('source uses the Function constructor'); // catches `new Function(` AND bare `Function(`
  if (/document\.write\s*\(/.test(src)) issues.push('source uses document.write()');
  return issues;
}

async function handlePluginSubmit(request, env, intake) {
  if (!env.PLUGIN_SUBMISSIONS) return jsonResponse({ ok: false, error: 'Server misconfigured: missing PLUGIN_SUBMISSIONS KV binding.' }, 500);
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) return jsonResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  const rawBody = intake.rawBody;
  if (bodyTooLarge(rawBody)) return jsonResponse({ ok: false, error: `Body exceeds ${MAX_BODY_BYTES} bytes.` }, 413);
  let p;
  try { p = JSON.parse(rawBody, safeJsonReviver); } catch (err) { return jsonResponse({ ok: false, error: 'Invalid JSON: ' + err.message }, 400); }
  const err = validatePlugin(p);
  if (err) return jsonResponse({ ok: false, error: err }, 400);

  const pl = p.plugin;
  const m = p.metadata || {};
  // Defense-in-depth PII scan over metadata + source. Source is code, so expect few
  // (and possibly false) hits — these are flagged for the reviewer, never auto-reject.
  const piiFindings = scanForPii([m.author || '', JSON.stringify(m), pl.source].join('\n'));
  const structIssues = pluginStructureIssues(pl);
  const submittedAt = new Date().toISOString();
  const slug = slugify(pl.id);
  const record = {
    schema_version: 'plugin-1.0',
    kind: 'plugin_submission',
    submitted_at: submittedAt,
    metadata: {
      id: pl.id,
      label: pl.label.trim(),
      desc: (pl.desc || '').slice(0, 1000),
      category: (pl.category || '').slice(0, 60),
      color: (pl.color || '').slice(0, 60),
      icon: (pl.icon || '').slice(0, 60),
      target: pl.target,
      author: (m.author || '').slice(0, 80),
      license: m.license || 'AGPL-3.0-or-later',
      subject: (m.subject || '').slice(0, 60),
      grade_band: (m.grade_band || '').slice(0, 20),
    },
    affirmations: p.affirmations,
    validator_report: (p.validator_report && typeof p.validator_report === 'object') ? p.validator_report : null,
    pii_scan: { ran_server_side: true, findings: piiFindings },
    structure_check: { ok: structIssues.length === 0, issues: structIssues.slice(0, 50), validator: 'worker-plugin-1.0' },
    submitter: {
      ip_country: request.cf?.country || null,
      user_agent: (request.headers.get('User-Agent') || '').slice(0, 200),
    },
    source: pl.source,
  };
  const id = `plugin:${Date.now()}:${slug}:${crypto.randomUUID().slice(0, 8)}`;
  try {
    await env.PLUGIN_SUBMISSIONS.put(id, JSON.stringify(record), {
      expirationTtl: BUG_REPORT_RETENTION_SECONDS,
      metadata: { submitted_at: submittedAt, id: pl.id, label: record.metadata.label, target: pl.target, pii: piiFindings.length > 0, country: record.submitter.ip_country },
    });
  } catch (_) {
    return jsonResponse({ ok: false, error: 'Could not store submission. Please try again.' }, 502);
  }
  return jsonResponse({ ok: true, id, slug, pii_findings_count: piiFindings.length, structure_ok: structIssues.length === 0 }, 201);
}

async function handlePluginList(request, env, url) {
  if (!env.ADMIN_TOKEN) return adminBugResponse({ ok: false, error: 'Admin read disabled: set the ADMIN_TOKEN secret to enable GET /pluginSubmissions (or use `wrangler kv key list`).' }, 501);
  if (await checkAdminAuthRateLimit(request, env, 'admin')) return adminBugResponse({ ok: false, error: 'Too many authentication attempts.' }, 429);
  const pdAuthHeader = request.headers.get('Authorization') || '';
  const authorization = pdAuthHeader.length <= 1024 ? pdAuthHeader.match(/^Bearer\s+(\S+)$/i) : null;
  const token = authorization ? authorization[1] : '';
  if (!token || !(await timingSafeTokenEq(token, env.ADMIN_TOKEN))) {
    await recordAdminAuthFailure(request, env, 'admin');
    return adminBugResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }
  if (!env.PLUGIN_SUBMISSIONS) return adminBugResponse({ ok: false, error: 'Missing PLUGIN_SUBMISSIONS KV binding.' }, 500);
  const limit = parseAdminListLimit(url);
  const includeSource = url.searchParams.get('source') === '1'; // omit the (large) source unless explicitly requested
  try {
    const keys = await listNewestKvKeys(env.PLUGIN_SUBMISSIONS, 'plugin:', limit);
    const submissions = [];
    for (const k of keys) {
      const v = await env.PLUGIN_SUBMISSIONS.get(k);
      if (v) { try { const rec = JSON.parse(v, safeJsonReviver); if (!includeSource) delete rec.source; submissions.push({ ...rec, id: k }); } catch (_) {} }
    }
    return adminBugResponse({ ok: true, count: submissions.length, submissions }, 200);
  } catch (_) {
    return adminBugResponse({ ok: false, error: 'Could not load submissions. Please try again.' }, 502);
  }
}

// PD completion credentials. Secure-by-default reviewed issuance requires BOTH
// PD_ISSUER_PRIVATE_KEY and the PD_ISSUER_AUTH_TOKEN secret. The caller holding
// that token is the trusted review service; the endpoint validates and signs a
// complete, version-bound decision/evidence contract. Legacy learner-controlled
// self-paced attestations are disabled unless PD_ALLOW_SELF_PACED_ISSUANCE=true.
const PD_REVIEWED_DECISION_SCHEMA = 'pd-reviewed-decision-1.0';
const PD_EVIDENCE_SCHEMA = 'pd-evidence-1.0';
const PD_ACCESSIBILITY_SCHEMA = 'pd-accessibility-verification-1.0';
const PD_REVIEWED_CREDENTIAL_SCHEMA = 'pd-reviewed-credential-1.0';
const PD_ISSUANCE_LEDGER_SCHEMA = 'pd-issuance-ledger-1.0';
const PD_DIGEST_RE = /^sha256:[a-f0-9]{64}$/i;
const PD_CONTRACT_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const PD_MAX_ACCESSIBILITY_VALIDITY_MS = 366 * 24 * 60 * 60 * 1000;
const PD_LOCALE_RE = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;
const PD_GOVERNANCE_SCOPES = new Set(['credential-review', 'learner-response', 'ai-analysis', 'integrity-monitoring']);
const PD_FUTURE_SKEW_MS = 5 * 60 * 1000;

function pdCanonicalize(v) {
  if (v === null) return 'null';
  const t = typeof v;
  if (t === 'number') { if (!isFinite(v)) throw new Error('non-finite number'); return JSON.stringify(v); }
  if (t === 'boolean') return v ? 'true' : 'false';
  if (t === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map((x) => pdCanonicalize(x === undefined ? null : x)).join(',') + ']';
  if (t === 'object') {
    const keys = Object.keys(v).filter((k) => v[k] !== undefined && typeof v[k] !== 'function').sort();
    return '{' + keys.map((k) => JSON.stringify(k) + ':' + pdCanonicalize(v[k])).join(',') + '}';
  }
  throw new Error('cannot canonicalize ' + t);
}
function b64ToBuf(b64) { const bin = atob(String(b64 || '').replace(/\s+/g, '')); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
function bufToB64(buf) { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
async function pdSha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(value)));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
function isContractId(v) { return typeof v === 'string' && PD_CONTRACT_ID_RE.test(v); }
function isIsoDate(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(v) && !Number.isNaN(Date.parse(v)); }
function hasExactKeys(value, keys) {
  if (!isObject(value)) return false;
  const actual = Object.keys(value).sort(); const expected = keys.slice().sort();
  return actual.length === expected.length && actual.every((key, i) => key === expected[i]);
}
function isHttpsUrl(value) {
  if (!isNonBlank(value, 2000)) return false;
  try { return new URL(value).protocol === 'https:'; }
  catch (_) { return false; }
}
function uniqueContractIds(values, max = 20) {
  return Array.isArray(values) && values.length > 0 && values.length <= max && values.every(isContractId) && new Set(values).size === values.length;
}
function issueContractError(code, path, message, status = 422) { return { code, path, message, status }; }
function sameStringSet(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const aa = [...a].sort(); const bb = [...b].sort();
  return aa.every((v, i) => v === bb[i]);
}

function validateReviewedDecisionBase(d, nowMs = Date.now()) {
  const bad = (code, path, message) => issueContractError(code, path, message);
  if (!isObject(d)) return bad('reviewed_decision_required', 'decision', 'decision must be an object.');
  if (d.schema_version !== PD_REVIEWED_DECISION_SCHEMA) return bad('unsupported_decision_schema', 'decision.schema_version', `Only ${PD_REVIEWED_DECISION_SCHEMA} is supported.`);
  if (!isContractId(d.decision_id)) return bad('invalid_decision_id', 'decision.decision_id', 'decision_id must be a stable identifier up to 128 chars.');
  if (d.status !== 'approved') return bad('decision_not_approved', 'decision.status', 'Only an approved reviewed decision is credential-eligible.');
  if (!isIsoDate(d.decided_at)) return bad('invalid_decision_date', 'decision.decided_at', 'decided_at must be an RFC 3339 timestamp.');

  const decidedAt = Date.parse(d.decided_at);
  if (decidedAt > nowMs + PD_FUTURE_SKEW_MS) return bad('decision_date_in_future', 'decision.decided_at', 'decided_at cannot be more than five minutes in the future.');
  if (!isObject(d.reviewer)) return bad('reviewer_required', 'decision.reviewer', 'reviewer provenance is required.');
  if (!isContractId(d.reviewer.id)) return bad('invalid_reviewer_id', 'decision.reviewer.id', 'reviewer.id must be a stable identifier.');
  if (!isNonBlank(d.reviewer.name, 200)) return bad('invalid_reviewer_name', 'decision.reviewer.name', 'reviewer.name is required.');
  if (!isNonBlank(d.reviewer.authority, 200)) return bad('reviewer_authority_required', 'decision.reviewer.authority', 'reviewer.authority is required.');
  if (!isObject(d.provenance) || !isNonBlank(d.provenance.system, 200) || !isContractId(d.provenance.review_record_id)) return bad('decision_provenance_required', 'decision.provenance', 'provenance.system and provenance.review_record_id are required.');
  if (!isObject(d.learner) || !isContractId(d.learner.id)) return bad('learner_required', 'decision.learner.id', 'A stable learner.id is required.');

  const m = d.module;
  if (!isObject(m)) return bad('module_binding_required', 'decision.module', 'An immutable module binding is required.');
  if (!isNonBlank(m.id, 128) || !PD_AUTHORING_ID_RE.test(m.id)) return bad('invalid_module_id', 'decision.module.id', 'module.id must use the main PD authoring identifier contract.');
  if (!isContractId(m.version)) return bad('invalid_module_version', 'decision.module.version', 'module.version must be a stable identifier.');
  if (!PD_DIGEST_RE.test(String(m.content_digest || ''))) return bad('invalid_content_digest', 'decision.module.content_digest', 'module.content_digest must be sha256:<64 hex chars>.');
  if (!isNonBlank(m.title, 200)) return bad('invalid_module_title', 'decision.module.title', 'module.title is required.');
  if (!Array.isArray(m.required_activity_ids) || m.required_activity_ids.length === 0 || m.required_activity_ids.length > 500) return bad('activity_requirements_required', 'decision.module.required_activity_ids', 'module.required_activity_ids must contain 1-500 activity IDs.');
  const requiredIds = new Set();
  for (let i = 0; i < m.required_activity_ids.length; i++) {
    const id = m.required_activity_ids[i];
    if (!isNonBlank(id, 128) || !PD_AUTHORING_ID_RE.test(id)) return bad('invalid_required_activity_id', `decision.module.required_activity_ids[${i}]`, 'Every required activity ID must use the main PD authoring identifier contract.');
    if (requiredIds.has(id)) return bad('duplicate_required_activity_id', `decision.module.required_activity_ids[${i}]`, `Duplicate required activity id "${id}".`);
    requiredIds.add(id);
  }

  const e = d.evidence;
  if (!isObject(e) || e.schema_version !== PD_EVIDENCE_SCHEMA) return bad('unsupported_evidence_schema', 'decision.evidence.schema_version', `Evidence must use ${PD_EVIDENCE_SCHEMA}.`);
  if (!isContractId(e.evidence_id)) return bad('invalid_evidence_id', 'decision.evidence.evidence_id', 'evidence_id must be a stable identifier.');
  if (!PD_DIGEST_RE.test(String(e.evidence_digest || ''))) return bad('invalid_evidence_digest', 'decision.evidence.evidence_digest', 'evidence_digest must be sha256:<64 hex chars>.');
  if (!isIsoDate(e.collected_at)) return bad('invalid_evidence_date', 'decision.evidence.collected_at', 'evidence.collected_at must be an RFC 3339 timestamp.');
  if (e.module_id !== m.id || e.module_version !== m.version || e.content_digest !== m.content_digest) return bad('evidence_module_mismatch', 'decision.evidence', 'Evidence must bind to the same module id, version, and content digest.');
  if (Date.parse(e.collected_at) > decidedAt) return bad('evidence_after_decision', 'decision.evidence.collected_at', 'Evidence must be collected on or before the approval decision.');
  if (!Array.isArray(e.activity_results) || e.activity_results.length !== m.required_activity_ids.length) return bad('incomplete_activity_evidence', 'decision.evidence.activity_results', 'Evidence must include exactly one result for every required activity.');
  const resultIds = [];
  for (let i = 0; i < e.activity_results.length; i++) {
    const ar = e.activity_results[i]; const path = `decision.evidence.activity_results[${i}]`;
    if (!isObject(ar) || !isNonBlank(ar.activity_id, 128) || !PD_AUTHORING_ID_RE.test(ar.activity_id)) return bad('invalid_activity_result', path, 'Every activity result needs a stable authoring-compatible activity_id.');
    if (ar.satisfied !== true) return bad('activity_requirement_not_satisfied', `${path}.satisfied`, `Activity requirement "${ar.activity_id}" is not satisfied.`);
    if (!Array.isArray(ar.evidence_refs) || ar.evidence_refs.length === 0 || ar.evidence_refs.length > 20 || ar.evidence_refs.some((ref) => !isContractId(ref)) || new Set(ar.evidence_refs).size !== ar.evidence_refs.length) return bad('activity_evidence_refs_required', `${path}.evidence_refs`, 'Every activity result needs 1-20 unique stable evidence_refs.');
    resultIds.push(ar.activity_id);
  }
  if (new Set(resultIds).size !== resultIds.length || !sameStringSet(resultIds, m.required_activity_ids)) return bad('activity_evidence_mismatch', 'decision.evidence.activity_results', 'Activity evidence IDs must exactly match module.required_activity_ids.');

  const a = d.accessibility_verification;
  if (!isObject(a) || a.schema_version !== PD_ACCESSIBILITY_SCHEMA) return bad('accessibility_verification_required', 'decision.accessibility_verification.schema_version', `Accessibility verification must use ${PD_ACCESSIBILITY_SCHEMA}.`);
  if (a.module_id !== m.id || a.module_version !== m.version || a.content_digest !== m.content_digest) return bad('accessibility_module_mismatch', 'decision.accessibility_verification', 'Accessibility verification must bind to the same module id, version, and content digest.');
  if (a.standard !== 'WCAG 2.2' || a.level !== 'AA') return bad('unsupported_accessibility_target', 'decision.accessibility_verification', 'Credential issuance requires a WCAG 2.2 AA verification target.');
  if (a.status !== 'verified') return bad('accessibility_not_credential_eligible', 'decision.accessibility_verification.status', 'Only accessibility status "verified" is credential-eligible.');
  if (!isIsoDate(a.verified_at)) return bad('invalid_accessibility_date', 'decision.accessibility_verification.verified_at', 'verified_at must be an RFC 3339 timestamp.');
  if (!isObject(a.automated) || a.automated.completed !== true || a.automated.blocking_issues !== 0 || !Array.isArray(a.automated.tools) || a.automated.tools.length === 0) return bad('automated_accessibility_checks_incomplete', 'decision.accessibility_verification.automated', 'Automated checks must be complete, name a tool, and report zero blocking issues.');
  if (!isObject(a.manual_review) || a.manual_review.completed !== true || a.manual_review.result !== 'pass' || !isContractId(a.manual_review.reviewer_id) || !isContractId(a.manual_review.checklist_version) || !isIsoDate(a.manual_review.reviewed_at)) return bad('manual_accessibility_review_incomplete', 'decision.accessibility_verification.manual_review', 'A passing, dated manual accessibility review with reviewer/checklist provenance is required; automated-only results cannot establish conformance.');
  const verifiedAt = Date.parse(a.verified_at); const manuallyReviewedAt = Date.parse(a.manual_review.reviewed_at);
  if (manuallyReviewedAt > verifiedAt) return bad('manual_review_after_verification', 'decision.accessibility_verification.manual_review.reviewed_at', 'The manual review must occur on or before accessibility verification.');
  if (verifiedAt > decidedAt) return bad('accessibility_after_decision', 'decision.accessibility_verification.verified_at', 'Accessibility verification must occur on or before the approval decision.');
  return null;
}

function validateReviewedDecision(d, nowMs = Date.now()) {
  const bad = (code, path, message) => issueContractError(code, path, message);
  const base = validateReviewedDecisionBase(d, nowMs);
  if (base) return base;
  if (Date.parse(d.decided_at) > nowMs) return bad('decision_date_in_future', 'decision.decided_at', 'A credential cannot be issued before the approval decision occurs.');

  if (!hasExactKeys(d, ['schema_version', 'decision_id', 'status', 'decided_at', 'reviewer', 'provenance', 'learner', 'module', 'evidence', 'accessibility_verification'])) return bad('invalid_decision_shape', 'decision', 'Reviewed decision keys must exactly match pd-reviewed-decision-1.0.');
  if (!hasExactKeys(d.reviewer, ['id', 'name', 'authority'])) return bad('invalid_reviewer_shape', 'decision.reviewer', 'reviewer keys must be exact.');
  if (!hasExactKeys(d.provenance, ['system', 'review_record_id'])) return bad('invalid_provenance_shape', 'decision.provenance', 'provenance keys must be exact.');
  if (!hasExactKeys(d.learner, ['id'])) return bad('invalid_learner_shape', 'decision.learner', 'Reviewed decisions carry only the stable learner ID; learner names are not accepted.');
  if (!hasExactKeys(d.module, ['id', 'version', 'content_digest', 'title', 'topic', 'required_activity_ids'])) return bad('invalid_module_shape', 'decision.module', 'module keys must be exact.');
  if (d.module.topic !== null && !isNonBlank(d.module.topic, 200)) return bad('invalid_module_topic', 'decision.module.topic', 'topic must be a non-empty string or null.');

  const e = d.evidence;
  if (!hasExactKeys(e, ['schema_version', 'evidence_id', 'evidence_digest', 'collected_at', 'learner_id', 'module_id', 'module_version', 'content_digest', 'evidence_store', 'governance', 'activity_results'])) return bad('invalid_evidence_shape', 'decision.evidence', 'evidence keys must exactly match pd-evidence-1.0.');
  if (e.learner_id !== d.learner.id) return bad('evidence_learner_mismatch', 'decision.evidence.learner_id', 'Evidence must bind to the same learner ID.');
  if (!hasExactKeys(e.evidence_store, ['system', 'record_id', 'record_digest'])
    || !isNonBlank(e.evidence_store.system, 200) || !isContractId(e.evidence_store.record_id)
    || !PD_DIGEST_RE.test(String(e.evidence_store.record_digest || ''))
    || String(e.evidence_store.record_digest).toLowerCase() === String(e.evidence_digest).toLowerCase()) {
    return bad('invalid_evidence_store', 'decision.evidence.evidence_store', 'Evidence-store system, stable record ID, and record digest are required.');
  }

  const g = e.governance;
  if (!hasExactKeys(g, ['record_id', 'notice_version', 'notice_digest', 'notice_locale', 'granted_at', 'scopes', 'retention_policy_id', 'legal_basis_record_id'])) return bad('invalid_governance_shape', 'decision.evidence.governance', 'Governance keys must be exact.');
  if (!isContractId(g.record_id)) return bad('invalid_governance_record_id', 'decision.evidence.governance.record_id', 'A stable governance record ID is required.');
  if (!isContractId(g.notice_version) || !PD_DIGEST_RE.test(String(g.notice_digest || '')) || !PD_LOCALE_RE.test(String(g.notice_locale || ''))) return bad('invalid_governance_notice', 'decision.evidence.governance', 'Notice version, digest, and locale are required.');
  if (!isIsoDate(g.granted_at)) return bad('invalid_governance_date', 'decision.evidence.governance.granted_at', 'granted_at must be an RFC 3339 timestamp.');
  if (Date.parse(g.granted_at) > Date.parse(e.collected_at)) return bad('governance_after_evidence', 'decision.evidence.governance.granted_at', 'Governance must be granted before evidence collection.');
  if (!uniqueContractIds(g.scopes, 20) || !g.scopes.includes('credential-review') || g.scopes.some((scope) => !PD_GOVERNANCE_SCOPES.has(scope))) return bad('invalid_governance_scopes', 'decision.evidence.governance.scopes', 'Governance scopes must be unique, allowed, and include credential-review.');
  if (!isContractId(g.retention_policy_id) || !isContractId(g.legal_basis_record_id)) return bad('invalid_governance_policy', 'decision.evidence.governance', 'Retention-policy and legal-basis record IDs are required.');
  for (let i = 0; i < e.activity_results.length; i++) {
    if (!hasExactKeys(e.activity_results[i], ['activity_id', 'satisfied', 'evidence_refs'])) return bad('invalid_activity_result_shape', `decision.evidence.activity_results[${i}]`, 'Activity result keys must be exact.');
  }

  const a = d.accessibility_verification;
  if (!hasExactKeys(a, ['schema_version', 'module_id', 'module_version', 'content_digest', 'rendered_surface', 'environments', 'standard', 'level', 'status', 'verified_at', 'valid_through', 'reverify_on_change', 'status_url', 'automated', 'manual_review'])) return bad('invalid_accessibility_shape', 'decision.accessibility_verification', 'Accessibility verification keys must be exact.');
  const surface = a.rendered_surface;
  if (!hasExactKeys(surface, ['runtime_build_digest', 'renderer_digest', 'styles_digest', 'state_inventory_digest', 'component_library_version', 'process_scope', 'state_scope'])
    || !PD_DIGEST_RE.test(String(surface.runtime_build_digest || ''))
    || !PD_DIGEST_RE.test(String(surface.renderer_digest || ''))
    || !PD_DIGEST_RE.test(String(surface.styles_digest || ''))
    || !PD_DIGEST_RE.test(String(surface.state_inventory_digest || ''))
    || !isContractId(surface.component_library_version)
    || surface.process_scope !== 'full-process' || surface.state_scope !== 'all-states') {
    return bad('invalid_rendered_surface_binding', 'decision.accessibility_verification.rendered_surface', 'Rendered runtime, renderer, styles, state inventory, component library, and full-scope bindings are required.');
  }
  if (!Array.isArray(a.environments) || a.environments.length === 0 || a.environments.length > 20) return bad('accessibility_environments_required', 'decision.accessibility_verification.environments', '1-20 browser/assistive-technology environments are required.');
  const environmentKeys = [];
  for (let i = 0; i < a.environments.length; i++) {
    const environment = a.environments[i];
    if (!hasExactKeys(environment, ['browser', 'browser_version', 'platform', 'platform_version', 'assistive_technology', 'assistive_technology_version'])
      || Object.values(environment).some((value) => !isNonBlank(value, 100))) return bad('invalid_accessibility_environment', `decision.accessibility_verification.environments[${i}]`, 'Every environment must name browser, platform, and assistive-technology versions.');
    environmentKeys.push(pdCanonicalize(environment));
  }
  if (new Set(environmentKeys).size !== environmentKeys.length) return bad('duplicate_accessibility_environment', 'decision.accessibility_verification.environments', 'Accessibility environments must be unique.');

  if (!hasExactKeys(a.automated, ['completed', 'tools', 'blocking_issues', 'report_digest'])
    || !PD_DIGEST_RE.test(String(a.automated.report_digest || '')) || !Array.isArray(a.automated.tools)
    || a.automated.tools.length === 0 || a.automated.tools.length > 20) return bad('invalid_automated_accessibility_report', 'decision.accessibility_verification.automated', 'A versioned automated report digest and tools are required.');
  const toolKeys = [];
  for (let i = 0; i < a.automated.tools.length; i++) {
    const tool = a.automated.tools[i];
    if (!hasExactKeys(tool, ['name', 'version']) || !isNonBlank(tool.name, 100) || !isNonBlank(tool.version, 100)) return bad('invalid_automated_tool', `decision.accessibility_verification.automated.tools[${i}]`, 'Every automated tool needs a name and version.');
    toolKeys.push(tool.name + '\n' + tool.version);
  }
  if (new Set(toolKeys).size !== toolKeys.length) return bad('duplicate_automated_tool', 'decision.accessibility_verification.automated.tools', 'Automated tool/version pairs must be unique.');

  if (!hasExactKeys(a.manual_review, ['completed', 'result', 'reviewer_id', 'checklist_version', 'checklist_digest', 'report_digest', 'reviewed_at'])
    || !PD_DIGEST_RE.test(String(a.manual_review.checklist_digest || ''))
    || !PD_DIGEST_RE.test(String(a.manual_review.report_digest || ''))) return bad('invalid_manual_accessibility_report', 'decision.accessibility_verification.manual_review', 'Manual checklist and report digests are required.');
  if (!hasExactKeys(a.reverify_on_change, ['runtime_build', 'module_content'])
    || a.reverify_on_change.runtime_build !== true || a.reverify_on_change.module_content !== true) return bad('accessibility_reverification_required', 'decision.accessibility_verification.reverify_on_change', 'Runtime-build and module-content changes must require reverification.');
  if (!isHttpsUrl(a.status_url)) return bad('invalid_accessibility_status_url', 'decision.accessibility_verification.status_url', 'An authoritative HTTPS verification-status reference is required and may enforce access control.');
  if (!isIsoDate(a.valid_through)) return bad('invalid_accessibility_valid_through', 'decision.accessibility_verification.valid_through', 'valid_through must be an RFC 3339 timestamp.');
  const verifiedAt = Date.parse(a.verified_at); const validThrough = Date.parse(a.valid_through);
  if (validThrough <= verifiedAt || validThrough - verifiedAt > PD_MAX_ACCESSIBILITY_VALIDITY_MS) return bad('invalid_accessibility_validity_window', 'decision.accessibility_verification.valid_through', 'Accessibility validity must end after verification and within 366 days.');
  if (validThrough < nowMs) return bad('accessibility_verification_expired', 'decision.accessibility_verification.valid_through', 'Accessibility verification must be current at issuance.');
  return null;
}

function pdBuildReviewedCredentialPayload(d, issuerName, issuerId, issuerKeyId, credentialId, decisionDigest, nowISO) {
  const a = d.accessibility_verification; const surface = a.rendered_surface;
  return {
    schema_version: PD_REVIEWED_CREDENTIAL_SCHEMA,
    type: 'PdReviewedCompletionCredential', credential_profile: 'reviewed-evidence',
    issuer: { id: issuerId, name: issuerName || 'AlloFlow PD', keyId: issuerKeyId }, issuanceDate: nowISO,
    id: credentialId,
    credentialSubject: {
      id: d.learner.id,
      moduleId: d.module.id, moduleVersion: d.module.version, contentDigest: d.module.content_digest,
      moduleTitle: d.module.title, topic: d.module.topic, complete: true, completedAt: d.decided_at,
      achievement: { name: d.module.title, activitiesPassed: d.module.required_activity_ids.length, activitiesTotal: d.module.required_activity_ids.length },
    },
    review: {
      decisionId: d.decision_id, decisionDigest, status: d.status, decidedAt: d.decided_at,
      reviewer: { id: d.reviewer.id, name: d.reviewer.name, authority: d.reviewer.authority },
      provenance: { system: d.provenance.system, reviewRecordId: d.provenance.review_record_id },
    },
    evidence: {
      id: d.evidence.evidence_id, digest: d.evidence.evidence_digest, collectedAt: d.evidence.collected_at,
      learnerId: d.evidence.learner_id,
      store: {
        system: d.evidence.evidence_store.system,
        recordId: d.evidence.evidence_store.record_id,
        recordDigest: d.evidence.evidence_store.record_digest,
      },
      requirementsSatisfied: d.evidence.activity_results.length, requirementsTotal: d.module.required_activity_ids.length,
      activityIds: d.module.required_activity_ids.slice(),
    },
    governance: {
      recordId: d.evidence.governance.record_id,
      noticeVersion: d.evidence.governance.notice_version,
      noticeDigest: d.evidence.governance.notice_digest,
      noticeLocale: d.evidence.governance.notice_locale,
      grantedAt: d.evidence.governance.granted_at,
      scopes: d.evidence.governance.scopes.slice(),
      retentionPolicyId: d.evidence.governance.retention_policy_id,
      legalBasisRecordId: d.evidence.governance.legal_basis_record_id,
    },
    accessibilityVerification: {
      moduleId: a.module_id, moduleVersion: a.module_version, contentDigest: a.content_digest,
      standard: a.standard, level: a.level, status: a.status, verifiedAt: a.verified_at,
      validThrough: a.valid_through, statusUrl: a.status_url,
      renderedSurface: {
        runtimeBuildDigest: surface.runtime_build_digest,
        rendererDigest: surface.renderer_digest,
        stylesDigest: surface.styles_digest,
        stateInventoryDigest: surface.state_inventory_digest,
        componentLibraryVersion: surface.component_library_version,
        processScope: surface.process_scope, stateScope: surface.state_scope,
      },
      environments: a.environments.map((environment) => ({
        browser: environment.browser, browserVersion: environment.browser_version,
        platform: environment.platform, platformVersion: environment.platform_version,
        assistiveTechnology: environment.assistive_technology,
        assistiveTechnologyVersion: environment.assistive_technology_version,
      })),
      automated: {
        completed: true, blockingIssues: 0, reportDigest: a.automated.report_digest,
        tools: a.automated.tools.map((tool) => ({ name: tool.name, version: tool.version })),
      },
      manualReview: {
        completed: true, result: 'pass', reviewerId: a.manual_review.reviewer_id,
        checklistVersion: a.manual_review.checklist_version,
        checklistDigest: a.manual_review.checklist_digest,
        reportDigest: a.manual_review.report_digest, reviewedAt: a.manual_review.reviewed_at,
      },
      reverifyOnChange: { runtimeBuild: true, moduleContent: true },
      note: 'Verification is bound to the exact rendered runtime, module, states, reports, environments, and validity window. It is not a perpetual guarantee of WCAG conformance.',
    },
    attestation_note: 'Issuer-signed reviewed completion binding the approved decision, governed evidence, exact rendered accessibility scope, and immutable module version/content digest.',
  };
}
function aValue(d, field) { return d.accessibility_verification[field]; }

function validateLegacySelfPacedRecord(record) {
  if (!isObject(record)) return issueContractError('record_required', 'record', 'record (a self-paced completion record) is required.', 400);
  if (record.complete !== true) return issueContractError('record_incomplete', 'record.complete', 'Only a completed record can be issued.', 422);
  if (!isNonBlank(record.moduleId, 100) || !PD_MODULE_ID_RE.test(record.moduleId)) return issueContractError('invalid_module_id', 'record.moduleId', 'record.moduleId must be a stable lowercase slug.', 422);
  if (!isContractId(record.moduleVersion)) return issueContractError('invalid_module_version', 'record.moduleVersion', 'Self-paced attestation requires a stable moduleVersion.', 422);
  if (!PD_DIGEST_RE.test(String(record.contentDigest || ''))) return issueContractError('invalid_content_digest', 'record.contentDigest', 'Self-paced attestation requires an exact sha256 contentDigest.', 422);
  if (!Array.isArray(record.perActivity) || record.perActivity.length === 0 || record.perActivity.some((activity) => !isObject(activity) || activity.passed !== true)) return issueContractError('activity_requirements_not_satisfied', 'record.perActivity', 'Every self-paced activity must be present and passed.', 422);
  return null;
}
function pdBuildSelfPacedCredentialPayload(record, issuerName, issuerId, issuerKeyId, nowISO) {
  const per = record.perActivity;
  return {
    schema_version: 'pd-credential-1.0', type: 'PdSelfPacedCompletionAttestation', credential_profile: 'self-paced-non-institutional',
    issuer: { id: issuerId || 'urn:alloflow:pd:self-paced', name: issuerName || 'AlloFlow PD Self-Paced', keyId: issuerKeyId }, issuanceDate: nowISO,
    credentialSubject: {
      name: (record.learner && record.learner.name) || null, moduleId: record.moduleId,
      moduleVersion: record.moduleVersion, contentDigest: record.contentDigest,
      moduleTitle: record.moduleTitle || null, topic: record.topic || null, complete: true, completedAt: record.completedAt || null,
      achievement: { name: record.moduleTitle || record.moduleId, moduleVersion: record.moduleVersion, contentDigest: record.contentDigest, activitiesPassed: per.filter((activity) => activity.passed).length, activitiesTotal: per.length },
    },
    assurance: { reviewed: false, institutional: false, level: 'self-paced' },
    attestation_note: 'Issuer-signed self-paced record only. It is learner-controlled, NOT institutionally reviewed, proctored, accredited, or contact-hour-bearing, and must not be represented as an institutional credential.',
  };
}
const PD_SIG_ALG_ED25519 = 'Ed25519';
const PD_SIG_ALG_MLDSA65 = 'ML-DSA-65';
const PD_SIG_ALG_HYBRID = 'Ed25519+ML-DSA-65';
const PD_PQ_SIG_MAX_CHARS = 8000;

async function signPdPayload(payload, privateKeyB64, alg = PD_SIG_ALG_ED25519) {
  const key = await crypto.subtle.importKey('pkcs8', b64ToBuf(privateKeyB64), { name: alg }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: alg }, key, new TextEncoder().encode(pdCanonicalize(payload)));
  return bufToB64(sig);
}
async function verifyPdPayloadSignature(payload, signature, publicKeyB64, alg = PD_SIG_ALG_ED25519) {
  const key = await crypto.subtle.importKey('spki', b64ToBuf(publicKeyB64), { name: alg }, false, ['verify']);
  return crypto.subtle.verify({ name: alg }, key, b64ToBuf(signature), new TextEncoder().encode(pdCanonicalize(payload)));
}
async function verifyPdCredentialSignatures(cred, publicKey, pqPublicKey) {
  const classicalOk = await verifyPdPayloadSignature(cred.payload, cred.signature, publicKey, PD_SIG_ALG_ED25519);
  if (!classicalOk) return false;
  if (cred.alg === PD_SIG_ALG_HYBRID) {
    if (!pqPublicKey || !isNonBlank(cred.pq_signature, PD_PQ_SIG_MAX_CHARS)) return false;
    return verifyPdPayloadSignature(cred.payload, cred.pq_signature, pqPublicKey, PD_SIG_ALG_MLDSA65);
  }
  return !pqPublicKey;
}
function pdReviewedKeyConfig(env) {
  const currentKeyId = env.PD_ISSUER_KEY_ID || 'alloflow-pd-1';
  if (!isContractId(currentKeyId) || !isNonBlank(env.PD_ISSUER_PUBLIC_KEY, 10000)) return { ok: false, error: 'Reviewed public-key configuration is incomplete.' };
  const keys = new Map([[currentKeyId, env.PD_ISSUER_PUBLIC_KEY]]);
  const pqKeys = new Map();
  if (env.PD_ISSUER_PQ_PUBLIC_KEY != null && String(env.PD_ISSUER_PQ_PUBLIC_KEY).trim() !== '') {
    if (!isNonBlank(env.PD_ISSUER_PQ_PUBLIC_KEY, 10000)) return { ok: false, error: 'Reviewed PQ public-key configuration is invalid.' };
    pqKeys.set(currentKeyId, env.PD_ISSUER_PQ_PUBLIC_KEY);
  }
  if (env.PD_ISSUER_PUBLIC_KEYS_JSON != null && String(env.PD_ISSUER_PUBLIC_KEYS_JSON).trim() !== '') {
    let historical;
    try { historical = parseJsonSafe(String(env.PD_ISSUER_PUBLIC_KEYS_JSON)); }
    catch (_) { return { ok: false, error: 'PD_ISSUER_PUBLIC_KEYS_JSON is invalid JSON.' }; }
    if (!Array.isArray(historical) || historical.length > 9) return { ok: false, error: 'PD_ISSUER_PUBLIC_KEYS_JSON must contain at most nine historical keys.' };
    for (let i = 0; i < historical.length; i++) {
      const entry = historical[i];
      const hasPq = isObject(entry) && Object.prototype.hasOwnProperty.call(entry, 'pq_public_key_spki_b64');
      const expectedKeys = hasPq ? ['key_id', 'public_key_spki_b64', 'pq_public_key_spki_b64'] : ['key_id', 'public_key_spki_b64'];
      if (!hasExactKeys(entry, expectedKeys) || !isContractId(entry.key_id) || !isNonBlank(entry.public_key_spki_b64, 10000) || (hasPq && !isNonBlank(entry.pq_public_key_spki_b64, 10000)) || keys.has(entry.key_id)) {
        return { ok: false, error: 'Reviewed public-key IDs must be unique, stable, and bounded.' };
      }
      keys.set(entry.key_id, entry.public_key_spki_b64);
      if (hasPq) pqKeys.set(entry.key_id, entry.pq_public_key_spki_b64);
    }
  }
  return { ok: true, currentKeyId, keys, pqKeys };
}

async function validateReviewedCredential(cred, env, nowMs = Date.now(), suppliedKeyConfig) {
  const invalid = (error) => ({ ok: false, error });
  const isHybrid = isObject(cred) && cred.alg === PD_SIG_ALG_HYBRID;
  const expectedWrapperKeys = isHybrid
    ? ['schema_version', 'payload', 'signature', 'alg', 'key_id', 'public_key_spki_b64', 'pq_alg', 'pq_signature', 'pq_public_key_spki_b64']
    : ['schema_version', 'payload', 'signature', 'alg', 'key_id', 'public_key_spki_b64'];
  if (!hasExactKeys(cred, expectedWrapperKeys)) return invalid('Credential wrapper keys are invalid.');
  if (cred.schema_version !== PD_REVIEWED_CREDENTIAL_SCHEMA || (cred.alg !== PD_SIG_ALG_ED25519 && cred.alg !== PD_SIG_ALG_HYBRID)) return invalid('Credential wrapper schema or algorithm is invalid.');
  if (!isNonBlank(cred.signature, 1000)) return invalid('Credential signature is invalid.');
  if (isHybrid && (cred.pq_alg !== PD_SIG_ALG_MLDSA65 || !isNonBlank(cred.pq_signature, PD_PQ_SIG_MAX_CHARS) || !isNonBlank(cred.pq_public_key_spki_b64, 10000))) {
    return invalid('Credential PQ signature metadata is invalid.');
  }
  const p = cred.payload;
  if (!hasExactKeys(p, ['schema_version', 'type', 'credential_profile', 'issuer', 'issuanceDate', 'id', 'credentialSubject', 'review', 'evidence', 'governance', 'accessibilityVerification', 'attestation_note'])) return invalid('Reviewed credential payload keys are invalid.');
  if (p.schema_version !== PD_REVIEWED_CREDENTIAL_SCHEMA || p.type !== 'PdReviewedCompletionCredential' || p.credential_profile !== 'reviewed-evidence') return invalid('Reviewed credential schema, type, or profile is invalid.');

  const keyConfig = suppliedKeyConfig || pdReviewedKeyConfig(env);
  if (!keyConfig.ok) return invalid(keyConfig.error);
  if (!hasExactKeys(p.issuer, ['id', 'name', 'keyId']) || p.issuer.id !== env.PD_ISSUER_ID || !isNonBlank(p.issuer.name, 200)
    || p.issuer.keyId !== cred.key_id || !keyConfig.keys.has(cred.key_id)) return invalid('Issuer identity or key binding is invalid.');
  const publicKey = keyConfig.keys.get(cred.key_id);
  if (cred.public_key_spki_b64 !== publicKey) return invalid('Credential public-key metadata does not match the trusted key.');
  const pqPublicKey = keyConfig.pqKeys ? keyConfig.pqKeys.get(cred.key_id) || null : null;
  if (pqPublicKey) {
    // Reject classical downgrade when the trusted key ID carries a PQ public key.
    if (!isHybrid || cred.pq_public_key_spki_b64 !== pqPublicKey) {
      return invalid('Credential PQ public-key metadata does not match the trusted key.');
    }
  } else if (isHybrid) {
    return invalid('Credential carries an untrusted PQ signature for a classical-only key.');
  }

  if (!hasExactKeys(p.review, ['decisionId', 'decisionDigest', 'status', 'decidedAt', 'reviewer', 'provenance'])
    || !isContractId(p.review.decisionId) || !PD_DIGEST_RE.test(String(p.review.decisionDigest || ''))
    || p.review.status !== 'approved' || !isIsoDate(p.review.decidedAt)
    || !hasExactKeys(p.review.reviewer, ['id', 'name', 'authority']) || !isContractId(p.review.reviewer.id)
    || !isNonBlank(p.review.reviewer.name, 200) || !isNonBlank(p.review.reviewer.authority, 200)
    || !hasExactKeys(p.review.provenance, ['system', 'reviewRecordId']) || !isNonBlank(p.review.provenance.system, 200)
    || !isContractId(p.review.provenance.reviewRecordId)) return invalid('Reviewed decision binding is invalid.');

  const identityHash = await pdSha256Hex(env.PD_ISSUER_ID + '\n' + p.review.decisionId);
  if (p.id !== 'urn:alloflow:pd:credential:sha256:' + identityHash) return invalid('Credential ID is not deterministic for this issuer and decision.');

  const s = p.credentialSubject;
  if (!hasExactKeys(s, ['id', 'moduleId', 'moduleVersion', 'contentDigest', 'moduleTitle', 'topic', 'complete', 'completedAt', 'achievement'])
    || !isContractId(s.id) || !isNonBlank(s.moduleId, 128) || !PD_AUTHORING_ID_RE.test(s.moduleId) || !isContractId(s.moduleVersion)
    || !PD_DIGEST_RE.test(String(s.contentDigest || '')) || !isNonBlank(s.moduleTitle, 200)
    || (s.topic !== null && !isNonBlank(s.topic, 200)) || s.complete !== true || s.completedAt !== p.review.decidedAt
    || !hasExactKeys(s.achievement, ['name', 'activitiesPassed', 'activitiesTotal']) || s.achievement.name !== s.moduleTitle) return invalid('Credential subject or module binding is invalid.');

  const evidence = p.evidence;
  if (!hasExactKeys(evidence, ['id', 'digest', 'collectedAt', 'learnerId', 'store', 'requirementsSatisfied', 'requirementsTotal', 'activityIds'])
    || !isContractId(evidence.id) || !PD_DIGEST_RE.test(String(evidence.digest || '')) || !isIsoDate(evidence.collectedAt)
    || evidence.learnerId !== s.id || !hasExactKeys(evidence.store, ['system', 'recordId', 'recordDigest'])
    || !isNonBlank(evidence.store.system, 200) || !isContractId(evidence.store.recordId)
    || !PD_DIGEST_RE.test(String(evidence.store.recordDigest || '')) || String(evidence.store.recordDigest).toLowerCase() === String(evidence.digest).toLowerCase() || !uniqueContractIds(evidence.activityIds, 500)
    || !Number.isInteger(evidence.requirementsSatisfied) || !Number.isInteger(evidence.requirementsTotal)
    || evidence.requirementsSatisfied !== evidence.requirementsTotal || evidence.requirementsTotal !== evidence.activityIds.length
    || s.achievement.activitiesPassed !== evidence.requirementsSatisfied || s.achievement.activitiesTotal !== evidence.requirementsTotal) return invalid('Signed evidence binding is invalid.');

  const governance = p.governance;
  if (!hasExactKeys(governance, ['recordId', 'noticeVersion', 'noticeDigest', 'noticeLocale', 'grantedAt', 'scopes', 'retentionPolicyId', 'legalBasisRecordId'])
    || !isContractId(governance.recordId) || !isContractId(governance.noticeVersion)
    || !PD_DIGEST_RE.test(String(governance.noticeDigest || '')) || !PD_LOCALE_RE.test(String(governance.noticeLocale || ''))
    || !isIsoDate(governance.grantedAt) || !uniqueContractIds(governance.scopes, 20) || !governance.scopes.includes('credential-review') || governance.scopes.some((scope) => !PD_GOVERNANCE_SCOPES.has(scope))
    || !isContractId(governance.retentionPolicyId) || !isContractId(governance.legalBasisRecordId)) return invalid('Signed governance binding is invalid.');

  const a = p.accessibilityVerification;
  if (!hasExactKeys(a, ['moduleId', 'moduleVersion', 'contentDigest', 'standard', 'level', 'status', 'verifiedAt', 'validThrough', 'statusUrl', 'renderedSurface', 'environments', 'automated', 'manualReview', 'reverifyOnChange', 'note'])
    || a.moduleId !== s.moduleId || a.moduleVersion !== s.moduleVersion || a.contentDigest !== s.contentDigest
    || a.standard !== 'WCAG 2.2' || a.level !== 'AA' || a.status !== 'verified'
    || !isIsoDate(a.verifiedAt) || !isIsoDate(a.validThrough) || !isHttpsUrl(a.statusUrl) || !isNonBlank(a.note, 1000)) return invalid('Signed accessibility binding is invalid.');
  const surface = a.renderedSurface;
  if (!hasExactKeys(surface, ['runtimeBuildDigest', 'rendererDigest', 'stylesDigest', 'stateInventoryDigest', 'componentLibraryVersion', 'processScope', 'stateScope'])
    || !PD_DIGEST_RE.test(String(surface.runtimeBuildDigest || '')) || !PD_DIGEST_RE.test(String(surface.rendererDigest || ''))
    || !PD_DIGEST_RE.test(String(surface.stylesDigest || '')) || !PD_DIGEST_RE.test(String(surface.stateInventoryDigest || ''))
    || !isContractId(surface.componentLibraryVersion) || surface.processScope !== 'full-process' || surface.stateScope !== 'all-states') return invalid('Signed rendered-surface binding is invalid.');

  if (!Array.isArray(a.environments) || a.environments.length === 0 || a.environments.length > 20) return invalid('Signed accessibility environments are invalid.');
  const environments = [];
  for (let i = 0; i < a.environments.length; i++) {
    const environment = a.environments[i];
    if (!hasExactKeys(environment, ['browser', 'browserVersion', 'platform', 'platformVersion', 'assistiveTechnology', 'assistiveTechnologyVersion'])
      || Object.values(environment).some((value) => !isNonBlank(value, 100))) return invalid('Signed accessibility environment is invalid.');
    environments.push(pdCanonicalize(environment));
  }
  if (new Set(environments).size !== environments.length) return invalid('Signed accessibility environments are duplicated.');

  if (!hasExactKeys(a.automated, ['completed', 'blockingIssues', 'reportDigest', 'tools']) || a.automated.completed !== true
    || a.automated.blockingIssues !== 0 || !PD_DIGEST_RE.test(String(a.automated.reportDigest || ''))
    || !Array.isArray(a.automated.tools) || a.automated.tools.length === 0 || a.automated.tools.length > 20) return invalid('Signed automated accessibility report is invalid.');
  const tools = [];
  for (let i = 0; i < a.automated.tools.length; i++) {
    const tool = a.automated.tools[i];
    if (!hasExactKeys(tool, ['name', 'version']) || !isNonBlank(tool.name, 100) || !isNonBlank(tool.version, 100)) return invalid('Signed automated tool is invalid.');
    tools.push(tool.name + '\n' + tool.version);
  }
  if (new Set(tools).size !== tools.length) return invalid('Signed automated tools are duplicated.');

  const manual = a.manualReview;
  if (!hasExactKeys(manual, ['completed', 'result', 'reviewerId', 'checklistVersion', 'checklistDigest', 'reportDigest', 'reviewedAt'])
    || manual.completed !== true || manual.result !== 'pass' || !isContractId(manual.reviewerId)
    || !isContractId(manual.checklistVersion) || !PD_DIGEST_RE.test(String(manual.checklistDigest || ''))
    || !PD_DIGEST_RE.test(String(manual.reportDigest || '')) || !isIsoDate(manual.reviewedAt)) return invalid('Signed manual accessibility report is invalid.');
  if (!hasExactKeys(a.reverifyOnChange, ['runtimeBuild', 'moduleContent']) || a.reverifyOnChange.runtimeBuild !== true || a.reverifyOnChange.moduleContent !== true) return invalid('Signed accessibility reverification policy is invalid.');

  if (!isIsoDate(p.issuanceDate) || Date.parse(p.review.decidedAt) > Date.parse(p.issuanceDate)
    || Date.parse(p.issuanceDate) > nowMs + PD_FUTURE_SKEW_MS
    || Date.parse(evidence.collectedAt) > Date.parse(p.review.decidedAt)
    || Date.parse(governance.grantedAt) > Date.parse(evidence.collectedAt)
    || Date.parse(manual.reviewedAt) > Date.parse(a.verifiedAt)
    || Date.parse(a.verifiedAt) > Date.parse(p.review.decidedAt)) return invalid('Credential chronology is invalid.');
  const verifiedAt = Date.parse(a.verifiedAt); const validThrough = Date.parse(a.validThrough);
  if (validThrough <= verifiedAt || validThrough - verifiedAt > PD_MAX_ACCESSIBILITY_VALIDITY_MS
    || validThrough < Date.parse(p.issuanceDate)) return invalid('Credential accessibility verification window is invalid for its issuance date.');
  if (!isNonBlank(p.attestation_note, 1000)) return invalid('Credential attestation note is invalid.');
  return { ok: true, keyId: cred.key_id, publicKey, pqPublicKey, accessibilityCurrent: nowMs <= validThrough };
}


async function pdReviewedIssuanceBinding(issuerId, decision) {
  const identityHash = await pdSha256Hex(issuerId + '\n' + decision.decision_id);
  return {
    decisionDigest: 'sha256:' + await pdSha256Hex(pdCanonicalize(decision)),
    ledgerKey: 'reviewed/' + identityHash + '.json',
    credentialId: 'urn:alloflow:pd:credential:sha256:' + identityHash,
  };
}

async function pdReadIssuanceLedger(bucket, key) {
  let object, raw;
  try {
    object = await bucket.get(key);
    if (!object) return { state: 'missing' };
    if (typeof object.text !== 'function') return { state: 'corrupt' };
    raw = await object.text();
  } catch (_) { return { state: 'unavailable' }; }
  try { return { state: 'found', record: parseJsonSafe(raw) }; }
  catch (_) { return { state: 'corrupt' }; }
}

const STRICT_JSON_CONTENT_TYPE_RE = /^\s*application\/json(?:\s*;\s*charset\s*=\s*(?:utf-?8|"utf-?8"))?\s*$/i;
function parseJsonSafe(raw) {
  return JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
}

function pdIssuanceLedgerFailure(state) {
  if (state === 'unavailable') return adminJsonResponse({ ok: false, error: 'Reviewed issuance ledger is unavailable.', code: 'issuance_ledger_unavailable' }, 503);
  return adminJsonResponse({ ok: false, error: 'Reviewed issuance ledger record is corrupt.', code: 'issuance_ledger_corrupt' }, 500);
}

async function pdIssuanceLedgerRecordValid(record, expected, env, keyConfig) {
  if (!isObject(record) || record.schema_version !== PD_ISSUANCE_LEDGER_SCHEMA
    || record.issuer_id !== expected.issuerId || record.decision_id !== expected.decisionId
    || !PD_DIGEST_RE.test(String(record.decision_digest || ''))
    || record.credential_id !== expected.credentialId || !isIsoDate(record.issued_at)
    || !isObject(record.credential) || !isObject(record.credential.payload)
    || record.credential.schema_version !== record.credential.payload.schema_version
    || record.credential.payload.id !== expected.credentialId
    || !isObject(record.credential.payload.issuer)
    || record.credential.payload.issuer.id !== expected.issuerId
    || record.credential.payload.issuanceDate !== record.issued_at
    || !isObject(record.credential.payload.review)
    || record.credential.payload.review.decisionId !== expected.decisionId
    || record.credential.payload.review.decisionDigest !== record.decision_digest
    || !isNonBlank(record.credential.signature, 1000)) return false;
  let validation;
  try { validation = await validateReviewedCredential(record.credential, env, Date.now(), keyConfig); }
  catch (_) { return false; }
  if (!validation.ok) return false;
  try { return await verifyPdCredentialSignatures(record.credential, validation.publicKey, validation.pqPublicKey); }
  catch (_) { return false; }
}

async function pdExistingIssuanceResponse(read, expected, decisionDigest, env, keyConfig) {
  if (read.state === 'missing') return null;
  if (read.state !== 'found') return pdIssuanceLedgerFailure(read.state);
  if (!(await pdIssuanceLedgerRecordValid(read.record, expected, env, keyConfig))) return pdIssuanceLedgerFailure('corrupt');
  if (read.record.decision_digest !== decisionDigest) {
    return adminJsonResponse({ ok: false, error: 'decision_id was already used for a different reviewed decision.', code: 'decision_id_conflict' }, 409);
  }
  return adminJsonResponse({ ok: true, idempotent_replay: true, credential: read.record.credential }, 200);
}

async function handlePdIssue(request, env) {
  const contentType = request.headers.get('Content-Type') || '';
  if (!STRICT_JSON_CONTENT_TYPE_RE.test(contentType)) return adminJsonResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  const boundedBody = await readBugBody(request);
  if (boundedBody.status) return adminJsonResponse({ ok: false, error: boundedBody.error }, boundedBody.status);
  const rawBody = boundedBody.text;
  let p;
  try { p = parseJsonSafe(rawBody); } catch (_) { return adminJsonResponse({ ok: false, error: 'Invalid JSON.' }, 400); }

  let payload, signingPrivateKey, signingPublicKey, signingPqPrivateKey = null, signingPqPublicKey = null, keyId, reviewedIssuance = null, selfPacedIntake = null;
  if (isObject(p) && p.decision != null) {
    if (!env.PD_ISSUER_AUTH_TOKEN) return adminJsonResponse({ ok: false, error: 'Reviewed credential issuance is disabled: configure PD_ISSUER_AUTH_TOKEN.' }, 501);
    if (await checkAdminAuthRateLimit(request, env, 'pd_issuer')) return adminJsonResponse({ ok: false, error: 'Too many authentication attempts.' }, 429);
    const issueAuthHeader = request.headers.get('Authorization') || '';
    const match = issueAuthHeader.length <= 1024 ? issueAuthHeader.match(/^Bearer\s+(.+)$/i) : null;
    if (!match || !(await timingSafeTokenEq(match[1], env.PD_ISSUER_AUTH_TOKEN))) {
      await recordAdminAuthFailure(request, env, 'pd_issuer');
      return adminJsonResponse({ ok: false, error: 'Unauthorized.' }, 401);
    }
    if (!env.PD_ISSUER_PRIVATE_KEY || !env.PD_ISSUER_PUBLIC_KEY) return adminJsonResponse({ ok: false, error: 'Reviewed credential issuance requires both issuer signing keys.' }, 501);
    if (Boolean(env.PD_ISSUER_PQ_PRIVATE_KEY) !== Boolean(env.PD_ISSUER_PQ_PUBLIC_KEY)) {
      return adminJsonResponse({ ok: false, error: 'Reviewed PQ credential issuance requires both PD_ISSUER_PQ_PRIVATE_KEY and PD_ISSUER_PQ_PUBLIC_KEY.' }, 501);
    }
    if (!isNonBlank(env.PD_ISSUER_ID, 500)) return adminJsonResponse({ ok: false, error: 'Reviewed credential issuance requires PD_ISSUER_ID.' }, 501);
    if (!env.PD_ISSUANCE_LEDGER || typeof env.PD_ISSUANCE_LEDGER.get !== 'function' || typeof env.PD_ISSUANCE_LEDGER.put !== 'function') {
      return adminJsonResponse({ ok: false, error: 'Reviewed credential issuance requires the private PD_ISSUANCE_LEDGER R2 binding.', code: 'issuance_ledger_required' }, 501);
    }
    const keyConfig = pdReviewedKeyConfig(env);
    if (!keyConfig.ok) return adminJsonResponse({ ok: false, error: keyConfig.error, code: 'reviewed_key_configuration_invalid' }, 501);
    const err = validateReviewedDecision(p.decision);
    if (err) return adminJsonResponse({ ok: false, error: err.message, code: err.code, path: err.path }, err.status);

    keyId = keyConfig.currentKeyId;
    let binding;
    try { binding = await pdReviewedIssuanceBinding(env.PD_ISSUER_ID, p.decision); }
    catch (_) { return adminJsonResponse({ ok: false, error: 'Could not derive the reviewed issuance binding.', code: 'issuance_binding_failed' }, 500); }
    const expected = {
      issuerId: env.PD_ISSUER_ID, decisionId: p.decision.decision_id,
      credentialId: binding.credentialId,
    };
    const existing = await pdReadIssuanceLedger(env.PD_ISSUANCE_LEDGER, binding.ledgerKey);
    const existingResponse = await pdExistingIssuanceResponse(existing, expected, binding.decisionDigest, env, keyConfig);
    if (existingResponse) return existingResponse;

    payload = pdBuildReviewedCredentialPayload(
      p.decision, env.PD_ISSUER_NAME || 'AlloFlow PD', env.PD_ISSUER_ID,
      keyId, binding.credentialId, binding.decisionDigest, new Date().toISOString()
    );
    signingPrivateKey = env.PD_ISSUER_PRIVATE_KEY;
    signingPublicKey = env.PD_ISSUER_PUBLIC_KEY;
    if (env.PD_ISSUER_PQ_PRIVATE_KEY && env.PD_ISSUER_PQ_PUBLIC_KEY) {
      signingPqPrivateKey = env.PD_ISSUER_PQ_PRIVATE_KEY;
      signingPqPublicKey = env.PD_ISSUER_PQ_PUBLIC_KEY;
    }
    reviewedIssuance = { binding, expected, keyConfig };
  } else if (isObject(p) && p.record != null) {
    if (String(env.PD_ALLOW_SELF_PACED_ISSUANCE || '').toLowerCase() !== 'true') return jsonResponse({ ok: false, error: 'Legacy self-paced issuance is disabled.', code: 'legacy_self_paced_disabled' }, 403);
    selfPacedIntake = await protectPublicPayload(request, env, p);
    if (selfPacedIntake instanceof Response) return selfPacedIntake;
    if (!env.PD_SELF_PACED_PRIVATE_KEY || !env.PD_SELF_PACED_PUBLIC_KEY) return jsonResponse({ ok: false, error: 'Self-paced signing requires separate PD_SELF_PACED_PRIVATE_KEY and PD_SELF_PACED_PUBLIC_KEY values.' }, 501);
    if (Boolean(env.PD_SELF_PACED_PQ_PRIVATE_KEY) !== Boolean(env.PD_SELF_PACED_PQ_PUBLIC_KEY)) {
      return jsonResponse({ ok: false, error: 'Self-paced PQ signing requires both PD_SELF_PACED_PQ_PRIVATE_KEY and PD_SELF_PACED_PQ_PUBLIC_KEY.' }, 501);
    }
    const err = validateLegacySelfPacedRecord(p.record);
    if (err) return jsonResponse({ ok: false, error: err.message, code: err.code, path: err.path }, err.status);
    keyId = env.PD_SELF_PACED_KEY_ID || 'alloflow-pd-self-paced-1';
    payload = pdBuildSelfPacedCredentialPayload(p.record, env.PD_SELF_PACED_ISSUER_NAME, env.PD_SELF_PACED_ISSUER_ID, keyId, new Date().toISOString());
    signingPrivateKey = env.PD_SELF_PACED_PRIVATE_KEY;
    signingPublicKey = env.PD_SELF_PACED_PUBLIC_KEY;
    if (env.PD_SELF_PACED_PQ_PRIVATE_KEY && env.PD_SELF_PACED_PQ_PUBLIC_KEY) {
      signingPqPrivateKey = env.PD_SELF_PACED_PQ_PRIVATE_KEY;
      signingPqPublicKey = env.PD_SELF_PACED_PQ_PUBLIC_KEY;
    }
  } else return adminJsonResponse({ ok: false, error: 'decision (reviewed issuance) is required.', code: 'reviewed_decision_required' }, 400);

  const issueResp = reviewedIssuance ? adminJsonResponse : jsonResponse;
  let signature, keyPairValid, pqSignature = null, pqKeyPairValid = true;
  try {
    signature = await signPdPayload(payload, signingPrivateKey, PD_SIG_ALG_ED25519);
    keyPairValid = await verifyPdPayloadSignature(payload, signature, signingPublicKey, PD_SIG_ALG_ED25519);
    if (signingPqPrivateKey && signingPqPublicKey) {
      pqSignature = await signPdPayload(payload, signingPqPrivateKey, PD_SIG_ALG_MLDSA65);
      pqKeyPairValid = await verifyPdPayloadSignature(payload, pqSignature, signingPqPublicKey, PD_SIG_ALG_MLDSA65);
    }
  }
  catch (_) { return issueResp({ ok: false, error: 'Signing failed.' }, 500); }
  if (!keyPairValid || !pqKeyPairValid) return issueResp({ ok: false, error: 'Issuer signing/public key configuration mismatch.' }, 500);
  const credential = pqSignature ? {
    schema_version: payload.schema_version, payload, signature, alg: PD_SIG_ALG_HYBRID,
    key_id: keyId, public_key_spki_b64: signingPublicKey,
    pq_alg: PD_SIG_ALG_MLDSA65, pq_signature: pqSignature, pq_public_key_spki_b64: signingPqPublicKey,
  } : {
    schema_version: payload.schema_version, payload, signature, alg: PD_SIG_ALG_ED25519,
    key_id: keyId, public_key_spki_b64: signingPublicKey,
  };
  if (!reviewedIssuance) {
    await recordSubmitHash(env, selfPacedIntake.hash);
    return jsonResponse({ ok: true, credential }, 201);
  }
  let issuedValidation;
  try { issuedValidation = await validateReviewedCredential(credential, env, Date.now(), reviewedIssuance.keyConfig); }
  catch (_) { issuedValidation = { ok: false }; }
  if (!issuedValidation.ok) {
    return adminJsonResponse({ ok: false, error: 'The generated credential failed the reviewed credential contract.', code: 'issued_credential_invalid' }, 500);
  }

  const ledgerRecord = {
    schema_version: PD_ISSUANCE_LEDGER_SCHEMA,
    issuer_id: reviewedIssuance.expected.issuerId,
    decision_id: reviewedIssuance.expected.decisionId,
    decision_digest: reviewedIssuance.binding.decisionDigest,
    credential_id: reviewedIssuance.expected.credentialId,
    issued_at: payload.issuanceDate,
    credential,
  };
  let stored;
  try {
    stored = await env.PD_ISSUANCE_LEDGER.put(
      reviewedIssuance.binding.ledgerKey,
      JSON.stringify(ledgerRecord),
      { onlyIf: { etagDoesNotMatch: '*' } }
    );
  } catch (_) { return pdIssuanceLedgerFailure('unavailable'); }

  if (!stored) {
    const winner = await pdReadIssuanceLedger(env.PD_ISSUANCE_LEDGER, reviewedIssuance.binding.ledgerKey);
    const winnerResponse = await pdExistingIssuanceResponse(
      winner, reviewedIssuance.expected, reviewedIssuance.binding.decisionDigest, env, reviewedIssuance.keyConfig
    );
    return winnerResponse || pdIssuanceLedgerFailure('unavailable');
  }
  return adminJsonResponse({ ok: true, idempotent_replay: false, credential }, 201);
}
function handlePdIssuerKey(env) {
  if (!env.PD_ISSUER_PUBLIC_KEY) return jsonResponse({ ok: false, error: 'No issuer public key configured.' }, 501);
  if (env.PD_ISSUER_PQ_PUBLIC_KEY) {
    return jsonResponse({
      ok: true,
      alg: PD_SIG_ALG_HYBRID,
      key_id: env.PD_ISSUER_KEY_ID || 'alloflow-pd-1',
      public_key_spki_b64: env.PD_ISSUER_PUBLIC_KEY,
      pq_alg: PD_SIG_ALG_MLDSA65,
      pq_public_key_spki_b64: env.PD_ISSUER_PQ_PUBLIC_KEY,
    });
  }
  return jsonResponse({ ok: true, alg: PD_SIG_ALG_ED25519, key_id: env.PD_ISSUER_KEY_ID || 'alloflow-pd-1', public_key_spki_b64: env.PD_ISSUER_PUBLIC_KEY });
}

async function handlePdVerify(request, env) {
  const contentType = request.headers.get('Content-Type') || '';
  if (!STRICT_JSON_CONTENT_TYPE_RE.test(contentType)) return jsonResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  const boundedBody = await readBugBody(request);
  if (boundedBody.status) return jsonResponse({ ok: false, error: boundedBody.error }, boundedBody.status);
  const rawBody = boundedBody.text;
  let cred;
  const noAssurance = { reviewed: false, institutional: false };
  const invalid = (profile, reason, status = 200, error) => jsonResponse({
    ok: status < 400, valid: false, credential_profile: profile || null, assurance: noAssurance,
    ...(reason ? { reason } : {}), ...(error ? { error } : {}),
  }, status);
  try { const p = parseJsonSafe(rawBody); cred = (p && p.credential) || p; }
  catch (_) { return invalid(null, 'invalid_json', 400, 'Invalid JSON.'); }
  if (!isObject(cred) || !isObject(cred.payload) || !isNonBlank(cred.signature, 1000)) {
    return invalid(null, 'malformed_credential', 400, 'credential {payload, signature} required.');
  }

  const profile = cred.payload.credential_profile;
  if (profile === 'reviewed-evidence') {
    const keyConfig = pdReviewedKeyConfig(env);
    if (!keyConfig.ok) return invalid(profile, 'trusted_key_configuration_invalid', 501, keyConfig.error);
    let validation;
    try { validation = await validateReviewedCredential(cred, env, Date.now(), keyConfig); }
    catch (_) { validation = { ok: false }; }
    if (!validation.ok) return invalid(profile, 'credential_contract_invalid');
    let valid = false;
    try { valid = await verifyPdCredentialSignatures(cred, validation.publicKey, validation.pqPublicKey); }
    catch (_) { return invalid(profile, 'signature_verification_error'); }
    if (!valid) return invalid(profile, 'invalid_signature');
    return jsonResponse({
      ok: true, valid: true, credential_profile: profile,
      assurance: { reviewed: true, institutional: true },
      accessibility_current: validation.accessibilityCurrent,
      ...(validation.pqPublicKey ? { post_quantum_verified: true, pq_alg: PD_SIG_ALG_MLDSA65 } : {}),
    });
  }

  if (profile !== 'self-paced-non-institutional') return invalid(profile, 'unsupported_credential_profile', 400, 'Unsupported credential profile.');
  const trustedPublicKey = env.PD_SELF_PACED_PUBLIC_KEY;
  const trustedPqPublicKey = env.PD_SELF_PACED_PQ_PUBLIC_KEY || null;
  const expectedKeyId = env.PD_SELF_PACED_KEY_ID || 'alloflow-pd-self-paced-1';
  if (!trustedPublicKey) return invalid(profile, 'trusted_key_not_configured', 501, 'No trusted public key is configured for this credential profile.');
  const signedKeyId = isObject(cred.payload.issuer) ? cred.payload.issuer.keyId : null;
  const expectedAlg = trustedPqPublicKey ? PD_SIG_ALG_HYBRID : PD_SIG_ALG_ED25519;
  if (cred.alg !== expectedAlg || cred.schema_version !== cred.payload.schema_version
    || cred.key_id !== expectedKeyId || signedKeyId !== expectedKeyId || cred.key_id !== signedKeyId
    || cred.public_key_spki_b64 !== trustedPublicKey) return invalid(profile, 'credential_contract_invalid');
  if (trustedPqPublicKey && (cred.pq_alg !== PD_SIG_ALG_MLDSA65 || !isNonBlank(cred.pq_signature, PD_PQ_SIG_MAX_CHARS) || cred.pq_public_key_spki_b64 !== trustedPqPublicKey)) {
    return invalid(profile, 'credential_contract_invalid');
  }
  let valid = false;
  try {
    valid = await verifyPdCredentialSignatures(cred, trustedPublicKey, trustedPqPublicKey);
  } catch (_) {
    return invalid(profile, 'signature_verification_error');
  }
  return jsonResponse({
    ok: true, valid, credential_profile: profile, assurance: noAssurance,
    ...(trustedPqPublicKey && valid ? { post_quantum_verified: true, pq_alg: PD_SIG_ALG_MLDSA65 } : {}),
  });
}

// ─── Web search proxy (2026-07-27) ───────────────────────────────────────────
// Gemini Canvas runs AlloFlow as pasted code with no backend of its own, and
// Google's google_search grounding tool 401s there. Until now the only Canvas
// search transport was a maintainer-owned Firebase endpoint; when that was
// retired, every grounded feature (Find standards, Research with Web Search,
// source fact-checking) silently stopped working.
//
// This endpoint replaces it on infrastructure the project already owns. The
// Serper key lives in `wrangler secret put SERPER_API_KEY` and never reaches
// the browser.
//
// It is deliberately unauthenticated, because Canvas cannot mint Firebase
// Auth/App Check tokens — which is exactly why the old authenticated Cloud
// Function path could not serve it.
//
// LIMIT DESIGN. Serper's free tier is a ONE-TIME 2,500-search credit, not a
// monthly refill, so what needs protecting is TOTAL SPEND, not request rate.
// The two guards are asymmetric on purpose:
//
//   * The per-IP cap is deliberately LOOSE. Schools NAT an entire building
//     behind one address, so a tight per-IP limit throttles thirty teachers as
//     though they were one abuser. It exists only to stop a runaway client
//     loop, which looks nothing like classroom traffic.
//   * The DAILY budget is the real protection. It bounds worst-case spend per
//     day so one bad day cannot drain the whole credit, and it refuses with a
//     distinct code so the app can say "today's search budget is used up"
//     rather than "search is broken".
//
// The cache does most of the real saving: standards lookups repeat heavily
// ("3rd grade main idea CCSS"), and a cache hit costs no credit and consumes
// no budget.
//
// Every limit is overridable from wrangler.toml [vars], so moving to a paid
// plan is a config change, not a code change.
const SEARCH_DEFAULTS = {
  ratePerMinute: 60,   // per IP — a whole school shares one
  dailyBudget: 500,    // total searches/day across all users
};
const SEARCH_MAX_RESULTS = 10;
const SEARCH_MAX_QUERY_CHARS = 200;
const SEARCH_CACHE_SECONDS = 900; // 15 min — standards lookups repeat a lot

function searchLimit(env, name, fallback) {
  const n = Number.parseInt(env && env[`SEARCH_${name}`], 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

// Only http(s) survives. Upstream result links are rendered as clickable
// sources in the app, so a javascript:/data: URL reaching the client would be
// a stored-XSS vector via search results.
function searchSafeHttpUrl(value) {
  try {
    const parsed = new URL(String(value || ''));
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.toString() : '';
  } catch (_) {
    return '';
  }
}

const SOURCE_METADATA_MAX_BYTES = 65536;
const SOURCE_METADATA_MAX_REDIRECTS = 2;
const SOURCE_METADATA_CACHE_SECONDS = 3600;

function sourceMetadataSafeUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  const safe = searchSafeHttpUrl(value);
  if (!safe || safe.length > 2048) return '';
  try {
    const parsed = new URL(safe);
    const rawHost = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
    if (!rawHost) return '';
    if (parsed.username || parsed.password || (parsed.port && parsed.port !== '80' && parsed.port !== '443')) return '';
    if (
      rawHost === 'localhost' ||
      rawHost.endsWith('.localhost') ||
      rawHost.endsWith('.local') ||
      rawHost.endsWith('.localdomain') ||
      rawHost.endsWith('.internal') ||
      rawHost.endsWith('.arpa') ||
      rawHost === 'metadata.google' ||
      rawHost.endsWith('.metadata.google') ||
      rawHost === 'metadata.goog' ||
      rawHost.endsWith('.metadata.goog')
    ) return '';
    // Block IPv6 0000::/16 (::, ::1, ::/96 IPv4-compatible, ::ffff:0:0/96 IPv4-mapped), discard (100::/64), doc (2001:db8::/32, 3fff::/20), 6to4 (2002::/16), IETF special (2001::/23), SRv6 (5f00::/16), ULA (fc00::/7), link-local (fe80::/10), site-local (fec0::/10), multicast (ff00::/8), NAT64 (64:ff9b::/96).
    if (rawHost.includes(':')) {
      const firstTwo = rawHost.split(':').slice(0, 2);
      const g0 = firstTwo[0] ? parseInt(firstTwo[0], 16) : 0;
      const g1 = firstTwo[1] ? parseInt(firstTwo[1], 16) : 0;
      if (
        rawHost.startsWith('::') ||
        /^0+:/.test(rawHost) ||
        /^0*100:/.test(rawHost) ||
        (g0 === 0x2001 && Number.isFinite(g1) && g1 <= 0x01ff) ||
        /^2001:0*db8:/i.test(rawHost) ||
        /^2002:/i.test(rawHost) ||
        /^3fff:/i.test(rawHost) ||
        /^5f00:/i.test(rawHost) ||
        /^f[cd][0-9a-f]{0,2}:/i.test(rawHost) ||
        /^fe[89abcdef][0-9a-f]?:/i.test(rawHost) ||
        /^ff[0-9a-f]{0,2}:/i.test(rawHost) ||
        rawHost.startsWith('64:ff9b:')
      ) return '';
    } else if (!rawHost.includes('.')) {
      // Reject single-label internal hostnames (e.g. http://metadata/, http://intranet/).
      return '';
    }
    if (/^(127|10|0)\./.test(rawHost) || /^192\.168\./.test(rawHost) || /^169\.254\./.test(rawHost)) return '';
    if (/^(?:192\.0\.0\.|192\.0\.2\.|192\.88\.99\.|198\.51\.100\.|203\.0\.113\.)/.test(rawHost)) return '';
    const ipv4First = rawHost.match(/^(\d{1,3})\.(\d{1,3})\./);
    if (ipv4First) {
      const o1 = Number(ipv4First[1]);
      if (o1 >= 224) return '';
    }
    const rfc1918 = rawHost.match(/^172\.(\d{1,3})\./);
    if (rfc1918 && Number(rfc1918[1]) >= 16 && Number(rfc1918[1]) <= 31) return '';
    const cgnat = rawHost.match(/^100\.(\d{1,3})\./);
    if (cgnat && Number(cgnat[1]) >= 64 && Number(cgnat[1]) <= 127) return '';
    const bench = rawHost.match(/^198\.(\d{1,3})\./);
    if (bench && (Number(bench[1]) === 18 || Number(bench[1]) === 19)) return '';
    // Reject non-dotted numeric/hex/octal IPv4 encodings (e.g. 2130706433, 0x7f000001).
    if (/^(?:0x[0-9a-f]+|\d+)$/i.test(rawHost)) return '';
    return parsed.toString();
  } catch (_) {
    return '';
  }
}

function safeMetadataCodePoint(cp) {
  return Number.isInteger(cp) && cp >= 0 && cp <= 0x10FFFF && (cp < 0xD800 || cp > 0xDFFF)
    ? String.fromCodePoint(cp)
    : '\uFFFD';
}

function decodeSourceMetadata(value) {
  return String(value || '')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, code) => safeMetadataCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => safeMetadataCodePoint(parseInt(code, 16)))
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function sourceMetadataAttributes(tag) {
  const attrs = Object.create(null);
  const pattern = /([A-Za-z_:][A-Za-z0-9:._-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let match;
  while ((match = pattern.exec(tag))) attrs[match[1].toLowerCase()] = decodeSourceMetadata(match[2] ?? match[3] ?? match[4]);
  return attrs;
}

function sourceMetadataScalar(value) {
  if (Array.isArray(value)) return sourceMetadataScalar(value[0]);
  if (value && typeof value === 'object') return value.name || value.value || value['@id'] || '';
  return value == null ? '' : String(value);
}

function sourceMetadataIdentifier(value, type) {
  const raw = decodeSourceMetadata(sourceMetadataScalar(value));
  if (type === 'doi') {
    const match = raw.match(/10\.\d{4,9}\/[\-._;()/:A-Z0-9]+/i);
    return match ? match[0].replace(/[.,;)]+$/, '') : '';
  }
  const candidates = raw.match(/(?:97[89][\s-]?)?(?:\d[\s-]?){9}[\dX]/gi) || [];
  for (const candidate of candidates) {
    const compact = candidate.replace(/[^0-9X]/gi, '').toUpperCase();
    if (compact.length === 10 || compact.length === 13) return compact;
  }
  return '';
}

function sourceMetadataJsonLd(html) {
  const items = [];
  const text = String(html || '');
  const lower = text.toLowerCase();
  const len = text.length;
  let pos = 0;
  while (pos < len) {
    const start = lower.indexOf('<script', pos);
    if (start < 0) break;
    const afterName = start + 7;
    const boundary = afterName < len ? lower[afterName] : '';
    if (boundary !== '>' && boundary !== '/' && !/\s/.test(boundary)) {
      pos = afterName;
      continue;
    }
    const openEnd = text.indexOf('>', afterName);
    if (openEnd < 0) break;
    const openTag = text.slice(start, openEnd + 1);
    const closeIdx = lower.indexOf('</script', openEnd + 1);
    if (closeIdx < 0) break;
    let closeEnd = text.indexOf('>', closeIdx + 8);
    if (closeEnd < 0) break;
    pos = closeEnd + 1;
    const attrs = sourceMetadataAttributes(openTag);
    const scriptType = String(attrs.type || '').split(';', 1)[0].trim().toLowerCase();
    if (scriptType !== 'application/ld+json') continue;
    try {
      const parsed = parseJsonSafe(text.slice(openEnd + 1, closeIdx).trim());
      const values = Array.isArray(parsed) ? parsed : [parsed];
      values.forEach((value) => {
        if (value && Array.isArray(value['@graph'])) items.push(...value['@graph']);
        else if (value && typeof value === 'object') items.push(value);
      });
    } catch (_) { /* malformed JSON-LD is ignored */ }
  }
  return items;
}

function sourceMetadataTitleTag(html) {
  const text = String(html || '');
  const lower = text.toLowerCase();
  let pos = 0;
  while (pos < text.length) {
    const start = lower.indexOf('<title', pos);
    if (start < 0) return '';
    const afterName = start + 6;
    const boundary = afterName < text.length ? lower[afterName] : '';
    if (boundary !== '>' && boundary !== '/' && !/\s/.test(boundary)) {
      pos = afterName;
      continue;
    }
    const openEnd = text.indexOf('>', afterName);
    if (openEnd < 0) return '';
    const closeIdx = lower.indexOf('</title', openEnd + 1);
    if (closeIdx < 0) return '';
    return text.slice(openEnd + 1, closeIdx);
  }
  return '';
}

function sourceMetadataFromHtml(html, fallbackUrl) {
  const found = Object.create(null);
  for (const tag of String(html || '').match(/<meta\b[^>]*>/gi) || []) {
    const attrs = sourceMetadataAttributes(tag);
    const key = String(attrs.property || attrs.name || attrs.itemprop || '').toLowerCase();
    const content = attrs.content || '';
    if (key && content && !found[key]) found[key] = content;
  }
  const jsonLd = sourceMetadataJsonLd(html);
  const ldValue = (...keys) => {
    for (const item of jsonLd) {
      for (const key of keys) if (item && Object.prototype.hasOwnProperty.call(item, key) && item[key] != null) return sourceMetadataScalar(item[key]);
    }
    return '';
  };
  const rawTitle = sourceMetadataTitleTag(html);
  const title = decodeSourceMetadata(ldValue('name', 'headline') || found['og:title'] || found['citation_title'] || found['dc.title'] || rawTitle || '').slice(0, 500);
  const creator = decodeSourceMetadata(ldValue('author', 'creator', 'byline') || found['citation_author'] || found['dc.creator'] || found.author || found['article:author'] || found['og:author'] || '').slice(0, 500);
  const date = decodeSourceMetadata(ldValue('datePublished', 'dateCreated', 'dateIssued', 'copyrightYear') || found['citation_publication_date'] || found['article:published_time'] || found['dc.date'] || found.date || '').slice(0, 120);
  const description = decodeSourceMetadata(ldValue('description') || found['og:description'] || found.description || '').slice(0, 1000);
  const publisher = decodeSourceMetadata(ldValue('publisher') || found.publisher || found['dc.publisher'] || '').slice(0, 500);
  const type = decodeSourceMetadata(ldValue('@type') || found['og:type'] || '').slice(0, 120);
  let canonicalUrl = '';
  for (const tag of String(html || '').match(/<link\b[^>]*>/gi) || []) {
    const attrs = sourceMetadataAttributes(tag);
    if (String(attrs.rel || '').toLowerCase().split(/\s+/).includes('canonical')) {
      canonicalUrl = sourceMetadataSafeUrl(attrs.href);
      if (canonicalUrl) break;
    }
  }
  canonicalUrl = canonicalUrl || fallbackUrl;
  const identifierValues = [ldValue('identifier'), found['citation_doi'], found['dc.identifier'], found.doi, found['citation_isbn'], found.isbn, found['book:isbn'], canonicalUrl];
  const doi = identifierValues.map((value) => sourceMetadataIdentifier(value, 'doi')).find(Boolean) || '';
  const isbn = identifierValues.map((value) => sourceMetadataIdentifier(value, 'isbn')).find(Boolean) || '';
  return {
    title,
    creator,
    date,
    description,
    canonicalUrl,
    publisher,
    type,
    doi,
    isbn,
    signals: {
      jsonLd: jsonLd.length > 0,
      citationMeta: Boolean(found.citation_title || found.citation_author || found.citation_doi || found.citation_isbn),
      canonical: Boolean(canonicalUrl),
      doi: Boolean(doi),
      isbn: Boolean(isbn),
    },
  };
}

async function sourceMetadataText(response) {
  const declared = Number.parseInt(response.headers.get('Content-Length') || '', 10);
  if (Number.isFinite(declared) && declared > SOURCE_METADATA_MAX_BYTES) {
    try { await response.body?.cancel?.(); } catch (_) {}
    return null;
  }
  if (!response.body) return (await response.text()).slice(0, SOURCE_METADATA_MAX_BYTES);
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const item = await reader.read();
      if (item.done) break;
      total += item.value.byteLength;
      if (total > SOURCE_METADATA_MAX_BYTES) {
        try { await reader.cancel(); } catch (_) {}
        return null;
      }
      chunks.push(item.value);
    }
  } finally {
    try { reader.releaseLock(); } catch (_) {}
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder().decode(bytes);
}

async function fetchSourceMetadataResponse(target) {
  let current = target;
  const seen = new Set([current]);
  for (let attempt = 0; attempt <= SOURCE_METADATA_MAX_REDIRECTS; attempt += 1) {
    let upstream;
    try {
      upstream = await fetch(current, {
        method: 'GET',
        redirect: 'manual',
        headers: { Accept: 'text/html,application/xhtml+xml,text/plain;q=0.8', 'User-Agent': 'AlloFlow-Lumen/1.0 (educational source metadata)' },
        signal: AbortSignal.timeout(7000),
      });
    } catch (_) {
      return { error: 'metadata-upstream-unreachable' };
    }
    if (upstream.status < 300 || upstream.status >= 400) return { response: upstream, finalUrl: current };
    const location = upstream.headers.get('Location');
    try { await upstream.body?.cancel(); } catch (_) {}
    let next = '';
    try { next = sourceMetadataSafeUrl(new URL(location || '', current).toString()); } catch (_) { next = ''; }
    if (!next || seen.has(next)) return { error: 'metadata-redirect-invalid' };
    seen.add(next);
    current = next;
  }
  return { error: 'metadata-too-many-redirects' };
}

async function handleSourceMetadata(request, env, url) {
  if (env.DISABLE_SEARCH_PROXY === 'true' || env.DISABLE_SEARCH_PROXY === true) return jsonResponse({ ok: false, error: 'metadata-disabled' }, 503);
  const target = sourceMetadataSafeUrl(url.searchParams.get('url'));
  if (!target) return jsonResponse({ ok: false, error: 'invalid-source-url' }, 400);
  const cacheKey = new Request(`https://source-metadata-cache.alloflow.invalid/?url=${encodeURIComponent(target)}`, { method: 'GET' });
  const cache = caches.default;
  const cached = await cache.match(cacheKey);
  if (cached) return jsonResponse({ ...(await cached.json()), cached: true });

  const refusal = await searchBudgetRefusal(request, env, { failClosedOnError: true, scope: 'metadata' });
  if (refusal) return jsonResponse({ ok: false, error: refusal }, 429);

  const fetched = await fetchSourceMetadataResponse(target);
  if (fetched.error) return jsonResponse({ ok: false, error: fetched.error }, 502);
  const upstream = fetched.response;
  const finalUrl = fetched.finalUrl;
  if (!upstream.ok) {
    try { await upstream.body?.cancel?.(); } catch (_) {}
    return jsonResponse({ ok: false, error: 'metadata-upstream-error' }, 502);
  }
  const contentType = String(upstream.headers.get('Content-Type') || '').toLowerCase();
  if (contentType && !/(html|xhtml|text\/plain)/.test(contentType)) {
    try { await upstream.body?.cancel?.(); } catch (_) {}
    return jsonResponse({ ok: false, error: 'metadata-unsupported-content' }, 415);
  }
  let html;
  try {
    html = await sourceMetadataText(upstream);
  } catch (_) {
    return jsonResponse({ ok: false, error: 'metadata-upstream-error' }, 502);
  }
  if (html == null) return jsonResponse({ ok: false, error: 'metadata-response-too-large' }, 413);
  const payload = { ok: true, accessible: true, finalUrl, metadata: sourceMetadataFromHtml(html, finalUrl), source: 'Source metadata fetch' };
  try {
    await cache.put(cacheKey, new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${SOURCE_METADATA_CACHE_SECONDS}` } }));
  } catch (_) { /* caching is best-effort */ }
  return jsonResponse(payload);
}

async function searchClientKey(request, env, scope = 'search') {
  const hashed = await hmacDailyIp(request, env);
  const prefix = scope === 'metadata' ? 'metadatarate' : 'searchrate';
  return `${prefix}:${hashed.slice(0, 32)}`;
}

// Fixed-window counters in the SEARCH_RATE KV namespace. Approximate by
// design: KV is eventually consistent, so a burst across colos can slip
// through. That is acceptable — these are budget guards, not authorization
// controls, and Serper's own plan ceiling is the hard backstop.
//
// Returns null when the request may proceed, or a reason string to refuse with.
async function searchBudgetRefusal(request, env, options = {}) {
  if (!env.SEARCH_RATE) return options.failClosedOnError ? 'rate-limited' : null; // fail closed when caller requires budget enforcement

  const scope = options.scope === 'metadata' ? 'metadata' : 'search';
  const perMinute = scope === 'metadata'
    ? (Number(env.METADATA_RATE_PER_MINUTE) > 0 && Number.isFinite(Number(env.METADATA_RATE_PER_MINUTE))
      ? Math.floor(Number(env.METADATA_RATE_PER_MINUTE))
      : searchLimit(env, 'RATE_PER_MINUTE', SEARCH_DEFAULTS.ratePerMinute))
    : searchLimit(env, 'RATE_PER_MINUTE', SEARCH_DEFAULTS.ratePerMinute);
  const perDay = scope === 'metadata'
    ? (Number(env.METADATA_DAILY_BUDGET) > 0 && Number.isFinite(Number(env.METADATA_DAILY_BUDGET))
      ? Math.floor(Number(env.METADATA_DAILY_BUDGET))
      : searchLimit(env, 'DAILY_BUDGET', SEARCH_DEFAULTS.dailyBudget))
    : searchLimit(env, 'DAILY_BUDGET', SEARCH_DEFAULTS.dailyBudget);

  const clientKey = await searchClientKey(request, env, scope);
  const minuteKey = `${clientKey}:${Math.floor(Date.now() / 60000)}`;
  const dayPrefix = scope === 'metadata' ? 'metadataday' : 'searchday';
  const dayKey = `${dayPrefix}:${new Date().toISOString().slice(0, 10)}`;

  let minuteCount = 0;
  let dayCount = 0;
  try {
    const [m, d] = await Promise.all([
      env.SEARCH_RATE.get(minuteKey),
      env.SEARCH_RATE.get(dayKey),
    ]);
    minuteCount = Number(m) || 0;
    dayCount = Number(d) || 0;
  } catch (_) { return options.failClosedOnError ? 'rate-limited' : null; }

  // Daily budget is checked first: it is the limit that actually protects the
  // credit balance, and it deserves the more specific error.
  if (dayCount >= perDay) return 'daily-budget-exhausted';
  if (minuteCount >= perMinute) return 'rate-limited';

  try {
    await Promise.all([
      env.SEARCH_RATE.put(minuteKey, String(minuteCount + 1), { expirationTtl: 120 }),
      // 48h TTL so the day counter self-cleans with no cron.
      env.SEARCH_RATE.put(dayKey, String(dayCount + 1), { expirationTtl: 172800 }),
    ]);
  } catch (_) {
    if (options.failClosedOnError) return 'rate-limited';
  }
  return null;
}

// BEGIN PUBLIC SEARCH POLICY
/* One search-query rule for every transport: the browser, the Canvas Worker and the
 * Firebase proxy. Any subject may be searched; there is no topic list. The rule only
 * tidies the query and refuses one that looks like it carries a personal identifier
 * (an email address, a phone number, a Social Security-style number or a student ID
 * number), so a pasted student detail is not sent to Serper. Names are not detected.
 */
function publicSearchQuery(value) {
  return publicSearchQuery.reason(value) ? '' : value.trim().replace(/\s+/g, ' ');
}
publicSearchQuery.MAX_LENGTH = 500;
// '' when the query may be sent; otherwise why it may not.
publicSearchQuery.reason = function (value) {
  if (typeof value !== 'string' || !value.trim()) return 'empty';
  if (value.length > publicSearchQuery.MAX_LENGTH) return 'too-long';
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) return 'control-characters';
  const q = value.trim().replace(/\s+/g, ' ');
  if (/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/.test(q)) return 'email';
  if (/\b\d{3}-\d{2}-\d{4}\b/.test(q) || /\b(?:student|pupil|learner)\s*(?:id|#|number|no\.?)\s*[:#]?\s*\d{3,}/i.test(q)) return 'id-number';
  // Grouped like a phone number (555-123-4567, (555) 123 4567); bare long numbers are allowed.
  if (/(?:^|\D)(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}(?!\d)/.test(q)) return 'phone';
  return '';
};
// A sentence a teacher can act on, or '' when the query is fine.
publicSearchQuery.explain = function (value) {
  const reason = publicSearchQuery.reason(value);
  if (!reason) return '';
  if (reason === 'email') return 'This search looks like it contains an email address, so it was not sent. Remove it and try again.';
  if (reason === 'phone') return 'This search looks like it contains a phone number, so it was not sent. Remove it and try again.';
  if (reason === 'id-number') return 'This search looks like it contains an ID number, so it was not sent. Remove it and try again.';
  if (reason === 'too-long') return 'This search is longer than 500 characters. Shorten it and try again.';
  return 'Enter a search of 1 to 500 characters.';
};
// Every intent follows the same rule; these names stay so callers need no change.
publicSearchQuery.userTopic = function (value) { return publicSearchQuery(value); };
publicSearchQuery.forIntent = function (value) { return publicSearchQuery(value); };
// END PUBLIC SEARCH POLICY
async function handleSearch(request, env, url) {
  if (env.DISABLE_SEARCH_PROXY === 'true' || env.DISABLE_SEARCH_PROXY === true) {
    return jsonResponse({ ok: false, error: 'search-disabled' }, 503);
  }
  if (!env.SERPER_API_KEY) {
    return jsonResponse({ ok: false, error: 'search-not-configured' }, 503);
  }

  const rawQuery = url.searchParams.get('q');
  const query = publicSearchQuery(rawQuery);
  if (!query) {
    return jsonResponse({ ok: false, error: 'query-refused', reason: publicSearchQuery.reason(rawQuery) }, 400);
  }

  const requested = Number.parseInt(url.searchParams.get('num') || url.searchParams.get('limit'), 10);
  const num = Number.isFinite(requested) ? Math.max(1, Math.min(requested, SEARCH_MAX_RESULTS)) : 5;

  // Cache first, so repeated identical lookups (the common case for standards)
  // cost nothing and do not consume the rate-limit budget.
  const cacheKey = new Request(
    `https://search-cache.alloflow.invalid/?q=${encodeURIComponent(query)}&num=${num}`,
    { method: 'GET' },
  );
  const cache = caches.default;
  const cached = await cache.match(cacheKey);
  if (cached) {
    const body = await cached.json();
    return jsonResponse({ ...body, cached: true });
  }

  const refusal = await searchBudgetRefusal(request, env);
  if (refusal) {
    // Distinct codes so the client can tell "slow down" from "the shared
    // budget for today is spent" — the second is not the teacher's fault and
    // retrying will not help until tomorrow.
    return jsonResponse({ ok: false, error: refusal, retryAfterHint: refusal === 'daily-budget-exhausted' ? 'tomorrow' : '1 minute' }, 429);
  }

  let upstream;
  try {
    upstream = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'X-API-KEY': env.SERPER_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: query, num }),
      // Cloudflare Workers (workerd) rejects redirect:'error' with TypeError.
      // Use 'manual' and reject any 3xx response below without following it.
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: 'search-upstream-unreachable' }, 502);
  }
  if ((upstream.status >= 300 && upstream.status < 400) || !upstream.ok) {
    // Never forward the upstream body or redirect target - it can echo request details.
    try { await upstream.body?.cancel?.(); } catch (_) {}
    return jsonResponse({ ok: false, error: 'search-provider-error', status: upstream.status }, 502);
  }

  let data;
  try {
    const rawSearchText = await readBoundedResponseText(upstream, 512 * 1024);
    data = parseJsonSafe(rawSearchText);
  } catch (_) {
    return jsonResponse({ ok: false, error: 'search-provider-bad-json' }, 502);
  }

  // Normalize to the shape WebSearchProvider._fetchSerper already expects, so
  // the client treats this identically to the retired Firebase proxy.
  const results = (Array.isArray(data.organic) ? data.organic : [])
    .slice(0, num)
    .map((item) => ({
      url: searchSafeHttpUrl(item && item.link),
      title: String(item && item.title || 'Web source').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 300),
      snippet: String(item && item.snippet || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 1000),
      source: 'Serper',
    }))
    .filter((item) => !!item.url);

  const payload = { ok: true, query, results };
  try {
    await cache.put(cacheKey, new Response(JSON.stringify(payload), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${SEARCH_CACHE_SECONDS}` },
    }));
  } catch (_) { /* caching is best-effort */ }

  return jsonResponse(payload);
}

async function handleLessonSubmit(request, env, intake) {
  const payload = intake.payload;
  const validationError = validateSubmission(payload);
  if (validationError) return jsonResponse({ ok: false, error: validationError }, 400);
  const submissionRecord = {
    schema_version: '1.0',
    kind: 'lesson_submission',
    metadata: {
      title: payload.metadata.title.trim(), subject: payload.metadata.subject,
      grade_level: payload.metadata.grade_level.trim(),
      tags: Array.isArray(payload.metadata.tags) ? payload.metadata.tags.filter(t => typeof t === 'string').slice(0, 20) : [],
      credit: payload.metadata.credit ? payload.metadata.credit.trim() : null,
      license: payload.metadata.license || 'CC-BY-SA-4.0',
      standards: payload.metadata.standards ? payload.metadata.standards.trim() : null,
    },
    affirmations: payload.affirmations,
    pii_scan: { ran_server_side: true, findings: scanForPii(JSON.stringify(payload)) },
    submitter: { ip_country: request.cf?.country || null, user_agent: (request.headers.get('User-Agent') || '').slice(0, 200) },
    lesson_payload: payload.lesson_payload,
  };
  return stageCommunitySubmission(env, submissionRecord, { slug: slugify(payload.metadata.title) });
}

const PUBLIC_INTAKE_HANDLERS = new Map([
  ['/submit', handleLessonSubmit], ['/submitTranslation', handleTranslationSubmit],
  ['/submitItemCorrection', handleItemCorrectionSubmit], ['/submitBug', handleBugSubmit],
  ['/submitPd', handlePdSubmit], ['/submitPlugin', handlePluginSubmit],
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const ADMIN_ROUTES = new Set(['/bugs', '/bug-inbox', '/bug-review', '/packets-feedback-inbox', '/pdSubmissions', '/pluginSubmissions', '/issuePd']);
    if (request.method === 'OPTIONS') {
      const preflightSecurity = {
        ...BUG_RESPONSE_HEADERS,
        'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
        'X-Frame-Options': 'DENY',
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      };
      if (ADMIN_ROUTES.has(url.pathname)) {
        return new Response(null, { status: 204, headers: { ...preflightSecurity, 'Cross-Origin-Resource-Policy': 'same-origin' } });
      }
      if (url.pathname === '/packetsFeedback') {
        // The public page only POSTs JSON; the token-gated GET reader stays same-origin.
        return new Response(null, { status: 204, headers: { ...corsHeaders, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', ...preflightSecurity } });
      }
      return new Response(null, { status: 204, headers: { ...corsHeaders, ...preflightSecurity } });
    }

    if (request.method === 'GET' && url.pathname === '/healthz') {
      return jsonResponse({ ok: true });
    }

    if (url.pathname === '/packetsFeedback') {
      if (request.method === 'GET') return handlePacketsFeedbackList(request, env, url);
      if (request.method !== 'POST') return jsonResponse({ ok: false, error: 'Use POST for submissions.' }, 405);
      // Same intake as /submitBug (SUBMIT_RATE per-IP windows, dedupe), 4 KB cap; packets-feedback.html loads no third-party Turnstile script.
      const intake = await preparePublicIntake(request, env, PACKETS_FEEDBACK_MAX_BYTES, { skipTurnstile: true });
      if (intake instanceof Response) return intake;
      const response = await handlePacketsFeedbackSubmit(request, env, intake);
      if (response.ok) await recordSubmitHash(env, intake.hash);
      return response;
    }

    const intakePath = url.pathname.replace(/^\/v2\//, '/');
    const intakeHandler = PUBLIC_INTAKE_HANDLERS.get(intakePath);
    if (intakeHandler) {
      if (request.method !== 'POST') return jsonResponse({ ok: false, error: 'Use POST for submissions.' }, 405);
      const intake = await preparePublicIntake(request, env);
      if (intake instanceof Response) return intake;
      const response = await intakeHandler(request, env, intake);
      if (response.ok) await recordSubmitHash(env, intake.hash);
      return response;
    }

    // GET (not POST) because the Canvas client sends a simple cross-origin
    // request with no preflight — the same contract the retired proxy used,
    // so WebSearchProvider's canvas-compat-get path works unchanged.
    if (request.method === 'GET' && url.pathname === '/search') {
      return handleSearch(request, env, url);
    }

    if (request.method === 'GET' && url.pathname === '/source-metadata') {
      return handleSourceMetadata(request, env, url);
    }

    if (request.method === 'GET' && url.pathname === '/bugs') {
      return handleBugList(request, env, url);
    }

    if (request.method === 'GET' && url.pathname === '/bug-inbox') {
      return handleBugInbox();
    }

    if (request.method === 'GET' && url.pathname === '/packets-feedback-inbox') {
      return handlePacketsFeedbackInbox();
    }

    if (url.pathname === '/bug-review') {
      return handleBugReview(request, env, { respond: adminBugResponse, authorize: authorizeBugAdmin });
    }

    if (request.method === 'GET' && url.pathname === '/pdSubmissions') {
      return handlePdList(request, env, url);
    }

    if (request.method === 'GET' && url.pathname === '/pluginSubmissions') {
      return handlePluginList(request, env, url);
    }

    if (request.method === 'POST' && url.pathname === '/issuePd') {
      return handlePdIssue(request, env);
    }

    if (request.method === 'GET' && url.pathname === '/pdIssuerKey') {
      return handlePdIssuerKey(env);
    }

    if (request.method === 'POST' && url.pathname === '/verifyPd') {
      return handlePdVerify(request, env);
    }

    return jsonResponse({ ok: false, error: 'Unknown route or unsupported method.' }, 405);
  },
};
