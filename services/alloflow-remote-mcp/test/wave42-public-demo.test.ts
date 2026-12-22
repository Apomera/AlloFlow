import { describe, expect, it, vi } from "vitest";

vi.mock("@cloudflare/containers", () => ({
  Container: class {},
}));

import {
  PUBLIC_DEMO_LIMITS,
  buildPublicDemoSandboxHeaders,
  consumePublicDemoDailyQuota,
  isPublicDemoEnabled,
  normalizeDemoIpPrefix,
  readBoundedStreamBytes,
  validatePublicDemoRequest,
  verifyTurnstileToken,
} from "../src/public-demo-sandbox";
import { boundedPassThroughStream } from "../src/remediation-container";

const PDF_MAGIC = new TextEncoder().encode("%PDF-1.7\n");

describe("Wave 42 public /demo sandbox guardrails", () => {
  it("stays disabled by default unless both flag and Turnstile secret are set", () => {
    expect(isPublicDemoEnabled({})).toBe(false);
    expect(isPublicDemoEnabled({ ENABLE_PUBLIC_DEMO_SANDBOX: "1" })).toBe(false);
    expect(isPublicDemoEnabled({ TURNSTILE_SECRET_KEY: "secret" })).toBe(false);
    expect(isPublicDemoEnabled({ ENABLE_PUBLIC_DEMO_SANDBOX: "1", TURNSTILE_SECRET_KEY: "   " })).toBe(false);
    expect(isPublicDemoEnabled({ ENABLE_PUBLIC_DEMO_SANDBOX: "1", TURNSTILE_SECRET_KEY: "test-secret" })).toBe(true);
  });

  it("enforces zero-retention, zero-AI, 5 MiB, 10-page, and 250/day sandbox limits", () => {
    expect(PUBLIC_DEMO_LIMITS).toEqual({
      maxBytes: 5 * 1024 * 1024,
      maxPages: 10,
      ttlSeconds: 900,
      dailyGlobalCap: 250,
      fastLaneTimeoutMs: 15_000,
      zeroRetention: true,
      allowAiCalls: false,
    });
    const headers = buildPublicDemoSandboxHeaders();
    expect(headers["X-Robots-Tag"]).toBe("noindex, nofollow");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Cache-Control"]).toContain("no-store");
    expect(headers["Content-Security-Policy"]).toContain("default-src 'none'");
    expect(headers["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
  });

  it("fails closed on missing attestation, Turnstile token, quota, size, magic bytes, and page count", () => {
    const base = {
      contentLength: 1024,
      filename: "public-budget.pdf",
      magicBytes: PDF_MAGIC,
      pageCount: 3,
      noStudentDataAttested: true,
      turnstileToken: "tok_123",
      dailyCount: 10,
    };
    expect(validatePublicDemoRequest(base).ok).toBe(true);
    expect(validatePublicDemoRequest({ ...base, noStudentDataAttested: false }).status).toBe(400);
    expect(validatePublicDemoRequest({ ...base, turnstileToken: "" }).status).toBe(403);
    expect(validatePublicDemoRequest({ ...base, dailyCount: 250 }).status).toBe(429);
    expect(validatePublicDemoRequest({ ...base, contentLength: 0 }).status).toBe(400);
    expect(validatePublicDemoRequest({ ...base, contentLength: 5 * 1024 * 1024 + 1 }).status).toBe(413);
    expect(validatePublicDemoRequest({ ...base, filename: "evil.html" }).status).toBe(400);
    expect(validatePublicDemoRequest({ ...base, magicBytes: new TextEncoder().encode("<html>") }).status).toBe(400);
    expect(validatePublicDemoRequest({ ...base, pageCount: 11 }).status).toBe(400);
  });

  it("verifies Turnstile tokens fail-closed on missing, rejected, HTTP error, and network failure", async () => {
    expect((await verifyTurnstileToken("", "1.2.3.4", "sec")).ok).toBe(false);
    expect((await verifyTurnstileToken("tok", "1.2.3.4", "")).ok).toBe(false);

    const okFetch = vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
    expect((await verifyTurnstileToken("tok", "203.0.113.5", "sec", okFetch as unknown as typeof fetch)).ok).toBe(true);
    expect(okFetch).toHaveBeenCalledTimes(1);

    const rejFetch = vi.fn(async () => new Response(JSON.stringify({ success: false, "error-codes": ["timeout-or-duplicate"] }), { status: 200 }));
    expect(await verifyTurnstileToken("tok", null, "sec", rejFetch as unknown as typeof fetch)).toEqual({
      ok: false,
      reason: "timeout-or-duplicate",
    });

    const errFetch = vi.fn(async () => new Response("bad gateway", { status: 502 }));
    expect((await verifyTurnstileToken("tok", null, "sec", errFetch as unknown as typeof fetch)).ok).toBe(false);

    const throwFetch = vi.fn(async () => { throw new Error("network down"); });
    expect((await verifyTurnstileToken("tok", null, "sec", throwFetch as unknown as typeof fetch)).ok).toBe(false);
  });

  it("enforces atomic D1 daily quota, IPv6 /64 normalization, and streaming byte cap against forged Content-Length", async () => {
    expect(normalizeDemoIpPrefix("203.0.113.9")).toBe("203.0.113.9");
    expect(normalizeDemoIpPrefix("2001:db8:abcd:1::1234")).toBe("2001:0db8:abcd:0001::/64");
    expect(normalizeDemoIpPrefix("bad-ip")).toBe("unknown");

    // Simulated atomic D1 table supporting INSERT ... ON CONFLICT ... WHERE count < cap RETURNING count
    const counts = new Map<string, number>();
    const fakeDb = {
      prepare(sql: string) {
        return {
          async run() { return {}; },
          bind(...vals: unknown[]) {
            return {
              async first<T>() {
                if (sql.includes("INSERT INTO public_demo_quota")) {
                  const day = String(vals[0]);
                  const cap = Number(vals[1]);
                  const cur = counts.get(day) ?? 0;
                  if (cur >= cap) return null;
                  const next = cur + 1;
                  counts.set(day, next);
                  return { count: next } as T;
                }
                return null;
              },
            };
          },
        };
      },
    };
    const r1 = await consumePublicDemoDailyQuota(fakeDb, "2026-12-21", 2);
    const r2 = await consumePublicDemoDailyQuota(fakeDb, "2026-12-21", 2);
    const r3 = await consumePublicDemoDailyQuota(fakeDb, "2026-12-21", 2);
    expect(r1).toEqual({ allowed: true, count: 1 });
    expect(r2).toEqual({ allowed: true, count: 2 });
    expect(r3).toEqual({ allowed: false, count: null });

    // Streaming body-byte cap aborts before buffering oversized payload
    const makeStream = (chunks: Uint8Array[]) =>
      new ReadableStream<Uint8Array>({
        start(ctrl) {
          for (const c of chunks) ctrl.enqueue(c);
          ctrl.close();
        },
      });
    const okBytes = await readBoundedStreamBytes(
      makeStream([new Uint8Array(64), new Uint8Array(64)]),
      256,
      boundedPassThroughStream,
    );
    expect(okBytes.byteLength).toBe(128);

    await expect(
      readBoundedStreamBytes(
        makeStream([new Uint8Array(200), new Uint8Array(200)]),
        256,
        boundedPassThroughStream,
      ),
    ).rejects.toThrow("demo_file_too_large");
  });
});
