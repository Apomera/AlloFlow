/**
 * Zero-Install Public "/demo" Fast-Lane Sandbox Guardrails (Wave 42).
 *
 * Fail-closed contract for an anonymous "Try 1 Public PDF Live" browser demo:
 *   - Disabled by default (404) unless ENABLE_PUBLIC_DEMO_SANDBOX === "1"
 *     AND TURNSTILE_SECRET_KEY is configured.
 *   - Strictly zero-retention, deterministic fast-lane (no AI model spend),
 *     5 MiB / 10-page cap, 15-minute TTL, 250/day global cap, and mandatory
 *     non-student-data attestation.
 */

export const PUBLIC_DEMO_LIMITS = Object.freeze({
  maxBytes: 5 * 1024 * 1024,
  maxPages: 10,
  ttlSeconds: 900,
  dailyGlobalCap: 250,
  fastLaneTimeoutMs: 15_000,
  zeroRetention: true,
  allowAiCalls: false,
} as const);

export interface PublicDemoEnvLike {
  ENABLE_PUBLIC_DEMO_SANDBOX?: string;
  TURNSTILE_SECRET_KEY?: string;
}

export function isPublicDemoEnabled(env: PublicDemoEnvLike): boolean {
  return (
    env.ENABLE_PUBLIC_DEMO_SANDBOX === "1" &&
    typeof env.TURNSTILE_SECRET_KEY === "string" &&
    env.TURNSTILE_SECRET_KEY.trim().length > 0
  );
}

export function buildPublicDemoSandboxHeaders(): Record<string, string> {
  return {
    "Content-Security-Policy": [
      "default-src 'none'",
      "img-src 'self' data:",
      "style-src 'self' 'unsafe-inline'",
      "media-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'none'",
      "form-action 'none'",
    ].join("; "),
    "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store, no-cache, must-revalidate",
  };
}

export interface TurnstileVerifyResult {
  ok: boolean;
  reason?: string;
}

export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp: string | null | undefined,
  secretKey: string | null | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<TurnstileVerifyResult> {
  const cleanToken = typeof token === "string" ? token.trim() : "";
  const cleanSecret = typeof secretKey === "string" ? secretKey.trim() : "";
  if (!cleanSecret) return { ok: false, reason: "turnstile_secret_missing" };
  if (!cleanToken || cleanToken.length > 4096) return { ok: false, reason: "turnstile_token_missing" };
  try {
    const body = new URLSearchParams({
      secret: cleanSecret,
      response: cleanToken,
    });
    if (remoteIp && /^[A-Fa-f0-9:.]{2,64}$/u.test(remoteIp.trim())) {
      body.set("remoteip", remoteIp.trim());
    }
    const res = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    if (!res.ok) return { ok: false, reason: "turnstile_upstream_error" };
    const json = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (json && json.success === true) return { ok: true };
    return {
      ok: false,
      reason: Array.isArray(json?.["error-codes"]) && json["error-codes"].length > 0
        ? json["error-codes"][0]
        : "turnstile_rejected",
    };
  } catch {
    return { ok: false, reason: "turnstile_network_error" };
  }
}

export interface PublicDemoValidationInput {
  contentLength: number;
  filename?: string;
  magicBytes?: Uint8Array | null;
  pageCount?: number;
  noStudentDataAttested: boolean;
  turnstileToken?: string | null;
  dailyCount: number;
}

export interface PublicDemoValidationResult {
  ok: boolean;
  status: number;
  error?: string;
  limits: typeof PUBLIC_DEMO_LIMITS;
}

function hasPdfMagicBytes(bytes: Uint8Array | null | undefined): boolean {
  if (!bytes || bytes.length < 5) return false;
  return (
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d    // -
  );
}

export function validatePublicDemoRequest(
  input: PublicDemoValidationInput,
): PublicDemoValidationResult {
  if (input.noStudentDataAttested !== true) {
    return { ok: false, status: 400, error: "student_data_attestation_required", limits: PUBLIC_DEMO_LIMITS };
  }
  if (!input.turnstileToken || !String(input.turnstileToken).trim()) {
    return { ok: false, status: 403, error: "turnstile_token_required", limits: PUBLIC_DEMO_LIMITS };
  }
  if (!Number.isFinite(input.dailyCount) || input.dailyCount < 0 || input.dailyCount >= PUBLIC_DEMO_LIMITS.dailyGlobalCap) {
    return { ok: false, status: 429, error: "daily_demo_quota_exceeded", limits: PUBLIC_DEMO_LIMITS };
  }
  if (!Number.isFinite(input.contentLength) || input.contentLength <= 0) {
    return { ok: false, status: 400, error: "empty_pdf_payload", limits: PUBLIC_DEMO_LIMITS };
  }
  if (input.contentLength > PUBLIC_DEMO_LIMITS.maxBytes) {
    return { ok: false, status: 413, error: "demo_file_too_large", limits: PUBLIC_DEMO_LIMITS };
  }
  if (input.filename !== undefined && !/\.pdf$/iu.test(String(input.filename).trim())) {
    return { ok: false, status: 400, error: "pdf_extension_required", limits: PUBLIC_DEMO_LIMITS };
  }
  if (!hasPdfMagicBytes(input.magicBytes)) {
    return { ok: false, status: 400, error: "invalid_pdf_magic_bytes", limits: PUBLIC_DEMO_LIMITS };
  }
  if (input.pageCount !== undefined && (!Number.isInteger(input.pageCount) || input.pageCount < 1 || input.pageCount > PUBLIC_DEMO_LIMITS.maxPages)) {
    return { ok: false, status: 400, error: "demo_page_limit_exceeded", limits: PUBLIC_DEMO_LIMITS };
  }
  return { ok: true, status: 200, limits: PUBLIC_DEMO_LIMITS };
}

export function normalizeDemoIpPrefix(rawIp: string | null | undefined): string {
  const s = typeof rawIp === "string" ? rawIp.trim() : "";
  if (!s || !/^[A-Fa-f0-9:.]{2,64}$/u.test(s)) return "unknown";
  if (!s.includes(":")) return s;
  const lower = s.toLowerCase();
  const halves = lower.split("::");
  if (halves.length > 2) return lower;
  const left = halves[0] ? halves[0].split(":").filter(Boolean) : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":").filter(Boolean) : [];
  const expanded: string[] = halves.length === 2
    ? [...left, ...new Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right]
    : [...left];
  if (expanded.length < 4) return lower;
  return `${expanded.slice(0, 4).map((h) => h.padStart(4, "0")).join(":")}::/64`;
}

export interface D1QuotaDatabaseLike {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
    };
    run(): Promise<unknown>;
  };
}

export async function consumePublicDemoDailyQuota(
  db: D1QuotaDatabaseLike,
  dayUtc: string = new Date().toISOString().slice(0, 10),
  dailyCap: number = PUBLIC_DEMO_LIMITS.dailyGlobalCap,
): Promise<{ allowed: boolean; count: number | null }> {
  await db
    .prepare("CREATE TABLE IF NOT EXISTS public_demo_quota (day_utc TEXT PRIMARY KEY, count INTEGER NOT NULL)")
    .run();
  const row = await db
    .prepare(
      "INSERT INTO public_demo_quota (day_utc, count) VALUES (?1, 1) " +
      "ON CONFLICT(day_utc) DO UPDATE SET count = count + 1 WHERE count < ?2 " +
      "RETURNING count",
    )
    .bind(dayUtc, dailyCap)
    .first<{ count: number }>();
  if (!row || typeof row.count !== "number") {
    return { allowed: false, count: null };
  }
  return { allowed: true, count: row.count };
}

export async function readBoundedStreamBytes(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
  wrapStream: (
    src: ReadableStream<Uint8Array>,
    limit: number,
    err: Error,
  ) => { readable: ReadableStream<Uint8Array>; done: Promise<void> },
): Promise<Uint8Array> {
  const tooLargeErr = new Error("demo_file_too_large");
  const { readable } = wrapStream(body, maxBytes, tooLargeErr);
  const reader = readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) throw tooLargeErr;
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    merged.set(c, off);
    off += c.byteLength;
  }
  return merged;
}
